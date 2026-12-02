"""Environment configuration for the AI service.

No secrets are hardcoded. Real providers activate only when their keys
are present; otherwise endpoints return clearly-labeled demo output.
"""

import os


class Settings:
    def __init__(self) -> None:
        self.node_env = os.environ.get("NODE_ENV", os.environ.get("ENV", "development"))
        # OpenAI-compatible provider (works with OpenAI, Azure-compatible
        # gateways, local LLM servers, etc.)
        self.ai_api_key = os.environ.get("AI_API_KEY") or os.environ.get("OPENAI_API_KEY") or ""
        self.ai_base_url = (
            os.environ.get("AI_BASE_URL") or "https://api.openai.com/v1"
        ).rstrip("/")
        self.ai_model = os.environ.get("AI_MODEL", "gpt-4o-mini")
        self.provider_timeout_s = float(os.environ.get("AI_PROVIDER_TIMEOUT_S", "25"))
        self.port = int(os.environ.get("PORT", "8000"))

    @property
    def vision_enabled(self) -> bool:
        return bool(self.ai_api_key)

    @property
    def stt_enabled(self) -> bool:
        return bool(self.ai_api_key)


settings = Settings()

DEMO_BANNER = (
    "Demo output — no AI provider key configured. "
    "Set AI_API_KEY (and optionally AI_BASE_URL/AI_MODEL) for real results."
)
