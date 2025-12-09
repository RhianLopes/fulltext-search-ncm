from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    ES_URL: str = "http://localhost:9200"
    INDEX_NAME: str = "ncm"
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
