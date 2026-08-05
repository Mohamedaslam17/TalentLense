from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    ALLOWED_ORIGINS: str = "*"
    API_PREFIX: str = "/api"

    class Config:
        env_file = ".env"

@lru_cache()
def get_settings():
    return Settings()
