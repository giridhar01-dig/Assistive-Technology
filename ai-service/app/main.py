"""
AccessBridge AI service (FastAPI).

Endpoints (all under /v1, plus /health):
  POST /v1/vision/describe     image → description
  POST /v1/vision/ocr          image → extracted text
  POST /v1/vision/read         document page → text
  POST /v1/speech/transcribe   audio → transcript
  POST /v1/text/simplify       text → plainer text (real local algorithm)
  POST /v1/text/summarize      text → extractive summary (real local algorithm)
  POST /v1/text/tts            text → audio (optional backend; 503 if absent)
  GET  /health                 liveness + provider status

Response envelope matches the Express client:
  success → {"data": {...}}
  failure → {"error": {"code", "message"}}

Provider rules:
  - simplify/summarize always run REAL local algorithms (mode="local"),
    unless mode="mock" (explicit demo) or simulate_failure is set.
  - vision/OCR/transcription use a real provider only when AI_API_KEY is
    configured; otherwise they return clearly-labeled demo output.
  - provider failures/timeouts/invalid responses → structured errors.
"""

import logging

from fastapi import FastAPI, File, Form, Request, UploadFile
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse, Response

from .config import settings
from .providers.base import ProviderError
from .providers import text as text_algos
from .providers import tts as tts_provider
from .providers.vision import run_file_task, run_transcription
from .schemas import TextRequest, TTSRequest

logger = logging.getLogger("accessbridge.ai")
logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")

app = FastAPI(
    title="AccessBridge AI Service",
    version="1.0.0",
    description="Vision, speech and text assistance endpoints for AccessBridge AI.",
    docs_url="/docs",
    redoc_url=None,
)

MAX_UPLOAD_BYTES = 25 * 1024 * 1024


def ok(data: dict, status: int = 200) -> JSONResponse:
    return JSONResponse(status_code=status, content={"data": data})


def fail(status: int, code: str, message: str) -> JSONResponse:
    return JSONResponse(status_code=status, content={"error": {"code": code, "message": message}})


@app.exception_handler(ProviderError)
async def provider_error_handler(_request: Request, exc: ProviderError) -> JSONResponse:
    return fail(exc.status, exc.code, exc.message)


@app.exception_handler(RequestValidationError)
async def validation_error_handler(_request: Request, exc: RequestValidationError) -> JSONResponse:
    # First field error only — no raw traceback or library internals.
    field = "body"
    message = "Invalid request"
    if exc.errors():
        err = exc.errors()[0]
        loc = [str(p) for p in err.get("loc", []) if p != "body"]
        if loc:
            field = ".".join(loc)
        message = str(err.get("msg", "Invalid request"))
    return JSONResponse(
        status_code=400,
        content={"error": {"code": "validation_error", "message": f"{field}: {message}"}},
    )


@app.exception_handler(Exception)
async def unhandled_error_handler(_request: Request, exc: Exception) -> JSONResponse:
    # Log internally; never expose tracebacks to clients.
    logger.exception("unhandled error")
    return fail(500, "internal_error", "An unexpected internal error occurred")


async def _read_upload(file: UploadFile) -> bytes:
    data = await file.read()
    if len(data) == 0:
        raise ProviderError("invalid_file", "Uploaded file is empty", status=400)
    if len(data) > MAX_UPLOAD_BYTES:
        raise ProviderError("payload_too_large", "File exceeds the 25 MB limit", status=413)
    return data


@app.get("/health")
async def health() -> JSONResponse:
    return ok(
        {
            "status": "ok",
            "service": "accessbridge-ai",
            "vision_provider": "openai-compatible" if settings.vision_enabled else "demo (no key)",
            "stt_provider": "whisper" if settings.stt_enabled else "demo (no key)",
            "text_provider": "local-extractive-v1",
            "tts_available": tts_provider.tts_enabled(),
        }
    )


# ---------------------------------------------------------------- vision


@app.post("/v1/vision/describe")
async def vision_describe(file: UploadFile = File(...), simulate_failure: str = Form("false")) -> JSONResponse:
    if simulate_failure.lower() == "true":
        raise ProviderError("ai_provider_error", "Simulated provider failure", status=502)
    data = await _read_upload(file)
    result = await _run_file("describe", data, file.filename or "upload", file.content_type or "application/octet-stream")
    return ok(result)


@app.post("/v1/vision/ocr")
async def vision_ocr(file: UploadFile = File(...), simulate_failure: str = Form("false")) -> JSONResponse:
    if simulate_failure.lower() == "true":
        raise ProviderError("ai_provider_error", "Simulated provider failure", status=502)
    data = await _read_upload(file)
    result = await _run_file("ocr", data, file.filename or "upload", file.content_type or "application/octet-stream")
    return ok(result)


@app.post("/v1/vision/read")
async def vision_read(file: UploadFile = File(...), simulate_failure: str = Form("false")) -> JSONResponse:
    if simulate_failure.lower() == "true":
        raise ProviderError("ai_provider_error", "Simulated provider failure", status=502)
    data = await _read_upload(file)
    result = await _run_file("read", data, file.filename or "upload", file.content_type or "application/octet-stream")
    return ok(result)


@app.post("/v1/speech/transcribe")
async def speech_transcribe(file: UploadFile = File(...), simulate_failure: str = Form("false")) -> JSONResponse:
    if simulate_failure.lower() == "true":
        raise ProviderError("ai_provider_error", "Simulated provider failure", status=502)
    data = await _read_upload(file)
    result = await _run_transcribe(data, file.filename or "upload", file.content_type or "application/octet-stream")
    return ok(result)


async def _run_file(task: str, data: bytes, filename: str, mime: str) -> dict:
    # Provider code is synchronous (httpx sync client) — run in a thread
    # pool so the event loop stays responsive during provider calls.
    import anyio
    from dataclasses import asdict

    result = await anyio.to_thread.run_sync(run_file_task, task, data, filename, mime)
    return asdict(result)


async def _run_transcribe(data: bytes, filename: str, mime: str) -> dict:
    import anyio
    from dataclasses import asdict

    result = await anyio.to_thread.run_sync(run_transcription, data, filename, mime)
    return asdict(result)


# ----------------------------------------------------------------- text


def _demo_text(task: str, requested: int) -> dict:
    from .config import DEMO_BANNER

    return {
        "text": (
            f"{DEMO_BANNER}\n\n"
            f"({task} demo output — pass mode='local' for the real on-device algorithm.)"
        ),
        "provider": "mock",
        "meta": {"requested": requested},
    }


@app.post("/v1/text/simplify")
async def text_simplify(req: TextRequest) -> JSONResponse:
    if req.simulate_failure:
        raise ProviderError("ai_provider_error", "Simulated provider failure", status=502)
    if req.mode == "mock":
        return ok(_demo_text("simplify", 1))
    import anyio

    def run() -> dict:
        output, stats = text_algos.simplify(req.text, level=req.level)
        return {
            "text": output,
            "provider": "local-extractive-v1",
            "meta": {
                "algorithm": "vocabulary-simplification",
                "level": req.level,
                "input_sentences": stats.input_sentences,
                "output_sentences": stats.output_sentences,
                "input_words": stats.input_words,
                "output_words": stats.output_words,
            },
        }

    return ok(await anyio.to_thread.run_sync(run))


@app.post("/v1/text/summarize")
async def text_summarize(req: TextRequest) -> JSONResponse:
    if req.simulate_failure:
        raise ProviderError("ai_provider_error", "Simulated provider failure", status=502)
    if req.mode == "mock":
        return ok(_demo_text("summarize", req.sentence_count or 3))
    import anyio

    def run() -> dict:
        output, stats = text_algos.summarize(req.text, req.sentence_count or 3)
        return {
            "text": output,
            "provider": "local-extractive-v1",
            "meta": {
                "algorithm": "extractive-word-frequency",
                "requested_sentences": req.sentence_count or 3,
                "input_sentences": stats.input_sentences,
                "output_sentences": stats.output_sentences,
                "input_words": stats.input_words,
                "output_words": stats.output_words,
            },
        }

    return ok(await anyio.to_thread.run_sync(run))


# ------------------------------------------------------------------ tts


@app.post("/v1/text/tts")
async def text_tts(req: TTSRequest) -> Response:
    audio, mime = tts_provider.synthesize(req.text, req.voice)
    return Response(content=audio, media_type=mime)
