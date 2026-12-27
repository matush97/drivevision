from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """Application settings. Values can be overridden with environment variables
    prefixed with DRIVEVISION_ or in the backend/.env file."""

    model_config = SettingsConfigDict(
        env_prefix="DRIVEVISION_",
        # absolute path to backend/.env - independent of the folder the app is started from
        env_file=BASE_DIR.parent / ".env",
        extra="ignore",
    )

    app_name: str = "DriveVision API"
    cors_origins: list[str] = ["http://localhost:5173"]
    models_dir: Path = BASE_DIR / "ml"
    model_name: str = "steering_wheel"
    model_version: str = "01"
    task: str = "classification"
    max_upload_mb: int = 10


@lru_cache
def get_settings() -> Settings:
    return Settings()
