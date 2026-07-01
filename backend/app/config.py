"""
PrimeTrade Backend - Configuration Module
Loads environment variables using pydantic-settings for type safety and validation.
"""

from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    DATABASE_URL: str = "sqlite:///./primetrade.db"
    JWT_SECRET_KEY: str = "change-this-to-a-random-secret-key"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # App metadata
    APP_NAME: str = "PrimeTrade Task Manager API"
    APP_VERSION: str = "1.0.0"
    APP_DESCRIPTION: str = "A scalable REST API with authentication, role-based access control, and task management."

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    """Cached settings instance to avoid repeated .env reads."""
    return Settings()
