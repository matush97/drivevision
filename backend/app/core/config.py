from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """Konfiguracia aplikacie. Hodnoty sa daju prepisat cez env premenne
    s prefixom DRIVEVISION_ alebo v subore backend/.env."""

    model_config = SettingsConfigDict(
        env_prefix="DRIVEVISION_",
        # absolutna cesta k backend/.env - nezavisi od priecinka, odkial sa app spusta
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
