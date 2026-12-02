"""Provider abstractions.

Providers raise ProviderError with a stable code so the API layer can
map failures onto consistent HTTP responses:
    timeout         → 504 ai_timeout
    unavailable     → 503 ai_provider_error (service unreachable)
    provider_error  → 502 ai_provider_error
    invalid_response→ 502 invalid_ai_response
"""

from dataclasses import dataclass, field
from typing import Any, Protocol


class ProviderError(Exception):
    def __init__(self, code: str, message: str, status: int = 502) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status = status


@dataclass
class ProviderResult:
    text: str
    provider: str
    meta: dict[str, Any] = field(default_factory=dict)


class FileTaskProvider(Protocol):
    """Vision (describe/ocr/read) or speech-to-text provider."""

    def run(self, task: str, file_bytes: bytes, filename: str, mime: str) -> ProviderResult:
        ...


class TextTaskProvider(Protocol):
    """Optional model-backed text provider (used when a key is configured)."""

    def run(self, task: str, text: str, **opts: Any) -> ProviderResult:
        ...
