"""Application settings loaded from environment variables."""

from __future__ import annotations

import os
from functools import lru_cache
from typing import List

from dotenv import load_dotenv

load_dotenv()


class Settings:
    host: str
    port: int
    environment: str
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
        raw_origins = os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173",
        )
        self.cors_origins = [
            origin.strip().rstrip("/")
            for origin in raw_origins.split(",")
            if origin.strip()
        ]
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
