from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    project_name: str = "CareerIQ"
    api_v1_prefix: str = "/api/v1"
    database_url: str = "sqlite:///./careeriq.db"
    secret_key: str = "change-this-secret"
    access_token_expire_minutes: int = 1440
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    dataset_path: str = r"C:\Users\sonuk\OneDrive\Documents\Desktop\CareerIQ_100K_Synthetic_Dataset"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
