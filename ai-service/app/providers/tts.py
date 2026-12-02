"""
Server-side text-to-speech (optional foundation).

The product's TTS runs in the browser (speechSynthesis) — this endpoint
exists for contexts where server-side speech is required (e.g. sending
audio to a device without a speech stack).

If no TTS backend is available the endpoint returns a structured 503 —
it never fabricates audio.
"""

from ..config import settings
from .base import ProviderError


def synthesize(text: str, voice: str = "default") -> tuple[bytes, str]:
    """Return (audio_bytes, mime_type) or raise ProviderError(503)."""
    # Optional gTTS backend — imported lazily so the dependency is not
    # required to run the core service.
    try:
        from gtts import gTTS  # type: ignore[import-not-found]
        import io

        if not text.strip():
            raise ProviderError("validation_error", "text must not be empty", status=400)
        buffer = io.BytesIO()
        tts = gTTS(text=text, lang="en")
        tts.write_to_fp(buffer)
        return buffer.getvalue(), "audio/mpeg"
    except ImportError as exc:
        raise ProviderError(
            "tts_unavailable",
            "No server-side TTS backend is installed (pip install gtts). "
            "Browser speech is used by default.",
            status=503,
        ) from exc
    except ProviderError:
        raise
    except Exception as exc:  # network or backend failure
        raise ProviderError(
            "tts_unavailable",
            "TTS backend failed to produce audio",
            status=503,
        ) from exc


def tts_enabled() -> bool:
    try:
        import gtts  # noqa: F401

        return True
    except ImportError:
        return False


# settings imported for parity with other providers (env-driven behavior)
_ = settings
