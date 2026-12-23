"""Application settings loaded from environment variables."""

from __future__ import annotations

import os
from functools import lru_cache
from typing import List

from dotenv import load_dotenv

load_dotenv()


DEFAULT_ALLOWED_ORIGINS: List[str] = [
    "https://getrolefit.netlify.app",
    "http://localhost:5173",
]


def _parse_origins(*raw_values: str) -> List[str]:
    origins: List[str] = list(DEFAULT_ALLOWED_ORIGINS)
    for raw in raw_values:
        for item in raw.split(","):
            cleaned = item.strip().rstrip("/")
            if not cleaned or cleaned == "*":
                continue
            if cleaned not in origins:
                origins.append(cleaned)
    return origins


class Settings:
    host: str
    port: int
    environment: str
    allowed_origins: List[str]
    cors_origins: List[str]
    max_upload_mb: int
    ai_provider: str
    gemini_api_key: str
    gemini_model: str
    openai_api_key: str
    openai_model: str

    def __init__(self) -> None:
        self.host = os.getenv("HOST", "0.0.0.0")
        self.port = int(os.getenv("PORT", "8000"))
        self.environment = os.getenv("ENVIRONMENT", "development").lower()
        self.allowed_origins = _parse_origins(
            os.getenv("ALLOWED_ORIGINS", ""),
            os.getenv("CORS_ORIGINS", ""),
            "http://127.0.0.1:5173",
        )
        self.cors_origins = self.allowed_origins
        self.max_upload_mb = int(os.getenv("MAX_UPLOAD_MB", "10"))
        self.ai_provider = os.getenv("AI_PROVIDER", "none").strip().lower()
        self.gemini_api_key = os.getenv("GEMINI_API_KEY", "").strip()
        self.gemini_model = os.getenv("GEMINI_MODEL", "gemini-2.0-flash").strip()
        self.openai_api_key = os.getenv("OPENAI_API_KEY", "").strip()
        self.openai_model = os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip()

    @property
    def ai_configured(self) -> bool:
        if self.ai_provider == "gemini" and self.gemini_api_key:
            return True
        if self.ai_provider == "openai" and self.openai_api_key:
            return True
        return False


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
