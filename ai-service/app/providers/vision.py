"""
Vision & speech providers.

When AI_API_KEY is configured → real OpenAI-compatible multimodal API
calls (describe/ocr/read) and whisper transcription.
Otherwise → clearly-labeled demo output (provider "mock") so the UI
flows stay usable without fabricating results as real.

Provider failures, timeouts and malformed responses raise ProviderError
with stable codes mapped by the API layer.
"""

import base64
import mimetypes
from typing import Any

import httpx

from ..config import DEMO_BANNER, settings
from .base import ProviderError, ProviderResult

_OPENAI_TIMEOUT = settings.provider_timeout_s


def _data_url(file_bytes: bytes, mime: str) -> str:
    encoded = base64.b64encode(file_bytes).decode("ascii")
    return f"data:{mime};base64,{encoded}"


def _demo(task: str, filename: str) -> ProviderResult:
    if task == "ocr":
        text = (
            f"{DEMO_BANNER}\n\nExtracted text from \"{filename}\" would appear here. "
            "Expected layout: a heading line, three lines of body text and a footer "
            "with a reference number."
        )
        return ProviderResult(text=text, provider="mock", meta={"blocks": 5, "language": "en"})
    if task == "read":
        text = (
            f"{DEMO_BANNER}\n\nPDF page text would appear here, ready to be read aloud. "
            f"The document \"{filename}\" was accepted and queued for reading."
        )
        return ProviderResult(text=text, provider="mock", meta={"pages": "unknown"})
    if task == "transcribe":
        text = (
            f"{DEMO_BANNER}\n\nA transcript of \"{filename}\" would appear here, "
            "with speaker turns and timestamps."
        )
        return ProviderResult(text=text, provider="mock", meta={"language": "unknown"})
    text = (
        f"{DEMO_BANNER}\n\nA descriptive summary of \"{filename}\" would appear here: "
        "main subjects, layout, colours and any visible text, written for listeners "
        "who cannot see the image."
    )
    return ProviderResult(text=text, provider="mock", meta={"language": "en"})


def _chat_completion(messages: list[dict[str, Any]], *, image: bool) -> dict[str, Any]:
    """Single round-trip to an OpenAI-compatible /chat/completions."""
    url = f"{settings.ai_base_url}/chat/completions"
    headers = {
        "Authorization": f"Bearer {settings.ai_api_key}",
        "Content-Type": "application/json",
    }
    payload: dict[str, Any] = {
        "model": settings.ai_model,
        "messages": messages,
        "max_tokens": 800,
        "temperature": 0.2,
    }
    try:
        with httpx.Client(timeout=_OPENAI_TIMEOUT) as client:
            response = client.post(url, json=payload, headers=headers)
    except httpx.TimeoutException as exc:
        raise ProviderError(
            "ai_timeout",
            f"AI provider did not respond within {_OPENAI_TIMEOUT:.0f}s",
            status=504,
        ) from exc
    except httpx.HTTPError as exc:
        raise ProviderError(
            "ai_provider_error",
            "AI provider is unreachable",
            status=503,
        ) from exc

    if response.status_code >= 500:
        raise ProviderError("ai_provider_error", "AI provider server error", status=502)
    if response.status_code == 401:
        raise ProviderError("ai_provider_error", "AI provider rejected the API key", status=502)
    if response.status_code >= 400:
        raise ProviderError(
            "ai_provider_error",
            f"AI provider rejected the request ({response.status_code})",
            status=502,
        )

    try:
        data = response.json()
        content = data["choices"][0]["message"]["content"]
    except (ValueError, KeyError, IndexError, TypeError) as exc:
        raise ProviderError(
            "invalid_ai_response",
            "AI provider returned an unexpected payload",
            status=502,
        ) from exc
    if not isinstance(content, str) or not content.strip():
        raise ProviderError(
            "invalid_ai_response",
            "AI provider returned an empty result",
            status=502,
        )
    return {"content": content, "raw": data}


_TASK_PROMPTS = {
    "describe": (
        "You describe images for people who cannot see them. "
        "Describe the image factually and concretely: main subjects, layout, "
        "colours, mood and any visible text. 3-6 sentences."
    ),
    "ocr": (
        "Extract ALL visible text from this image, preserving reading order. "
        "Output only the extracted text, no commentary."
    ),
    "read": (
        "Extract the text content of this document image/page in reading order. "
        "Output only the document text, no commentary."
    ),
}


def run_file_task(
    task: str, file_bytes: bytes, filename: str, mime: str
) -> ProviderResult:
    """describe | ocr | read — real call when configured, demo otherwise."""
    if not settings.vision_enabled:
        return _demo(task, filename)

    content: list[dict[str, Any]] = [
        {"type": "text", "text": _TASK_PROMPTS.get(task, _TASK_PROMPTS["describe"])},
        {
            "type": "image_url",
            "image_url": {"url": _data_url(file_bytes, mime)},
        },
    ]
    result = _chat_completion(
        [{"role": "user", "content": content}], image=True
    )
    return ProviderResult(
        text=result["content"],
        provider=settings.ai_model,
        meta={"model": settings.ai_model},
    )


def run_transcription(file_bytes: bytes, filename: str, mime: str) -> ProviderResult:
    """Speech-to-text — real whisper call when configured, demo otherwise."""
    if not settings.stt_enabled:
        return _demo("transcribe", filename)

    url = f"{settings.ai_base_url}/audio/transcriptions"
    headers = {"Authorization": f"Bearer {settings.ai_api_key}"}
    guess_mime = mime or mimetypes.guess_type(filename)[0] or "application/octet-stream"
    files = {"file": (filename, file_bytes, guess_mime)}
    data = {"model": "whisper-1"}
    try:
        with httpx.Client(timeout=_OPENAI_TIMEOUT) as client:
            response = client.post(url, headers=headers, files=files, data=data)
    except httpx.TimeoutException as exc:
        raise ProviderError(
            "ai_timeout",
            f"AI provider did not respond within {_OPENAI_TIMEOUT:.0f}s",
            status=504,
        ) from exc
    except httpx.HTTPError as exc:
        raise ProviderError("ai_provider_error", "AI provider is unreachable", status=503) from exc

    if response.status_code >= 400:
        raise ProviderError(
            "ai_provider_error",
            f"Transcription provider rejected the request ({response.status_code})",
            status=502,
        )
    try:
        data = response.json()
        text = data["text"]
    except (ValueError, KeyError, TypeError) as exc:
        raise ProviderError(
            "invalid_ai_response",
            "Transcription provider returned an unexpected payload",
            status=502,
        ) from exc
    if not isinstance(text, str) or not text.strip():
        raise ProviderError(
            "invalid_ai_response",
            "Transcription provider returned an empty transcript",
            status=502,
        )
    return ProviderResult(text=text, provider="whisper-1", meta={"model": "whisper-1"})
