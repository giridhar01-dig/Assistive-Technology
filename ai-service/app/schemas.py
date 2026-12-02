"""Pydantic request/response models (structured API contract)."""

from typing import Any, Literal, Optional

from pydantic import BaseModel, Field


class TextRequest(BaseModel):
    text: str = Field(min_length=1, max_length=100_000)
    level: Literal["simple", "medium", "detailed"] = "medium"
    sentence_count: Optional[int] = Field(default=None, ge=1, le=20)
    mode: Literal["local", "mock"] = "local"
    simulate_failure: bool = False


class TaskResponse(BaseModel):
    text: str
    provider: str
    meta: dict[str, Any] = Field(default_factory=dict)


class ErrorBody(BaseModel):
    code: str
    message: str


class ErrorResponse(BaseModel):
    error: ErrorBody


class HealthResponse(BaseModel):
    data: dict[str, Any]


class TTSRequest(BaseModel):
    text: str = Field(min_length=1, max_length=5_000)
    voice: str = "default"
