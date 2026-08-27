import os
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # NASA FIRMS
    NASA_FIRMS_MAP_KEY: str = Field(default="", description="NASA FIRMS API Map Key")
    FIRE_DATA_MODE: str = Field(default="auto", description="Data mode: auto, live, demo")
    FIRE_DATA_REFRESH_MINUTES: int = Field(default=10, description="Auto-refresh frequency in minutes")
    FIRE_REGION: str = Field(default="india", description="Geographic region identifier")
    FIRE_BBOX: str = Field(default="68.1,6.7,97.4,35.5", description="Bounding box min_lon,min_lat,max_lon,max_lat")
    FIRE_LOOKBACK_HOURS: int = Field(default=3, description="Priority window for recent satellite detections")

    # Database
    DATABASE_URL: str = Field(default="sqlite:///./firelens.db", description="Database connection URL")

    # Redis
    REDIS_URL: str = Field(default="redis://localhost:6379/0", description="Redis cache and queue URL")

    # Security and Auth
    JWT_SECRET: str = Field(default="firelens-super-secret-jwt-key-2026-wildfire-intelligence", description="JWT Secret Key")
    JWT_ALGORITHM: str = Field(default="HS256", description="JWT Algorithm")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=1440, description="Token expiration time in minutes (24 hours)")

    # Weather (Open-Meteo)
    OPEN_METEO_ENABLED: bool = Field(default=True, description="Enable Open-Meteo weather integration")

    # AI and LLM
    LLM_ENABLED: bool = Field(default=False, description="Enable LLM for dynamic explanations")
    LLM_API_KEY: str = Field(default="", description="API key for LLM provider")

    # Notifications
    NOTIFICATION_MODE: str = Field(default="demo", description="Notification delivery mode: demo, mock, live")

    # Incident Clustering
    INCIDENT_CLUSTER_DISTANCE_KM: float = Field(default=2.0, description="Cluster distance in km")
    INCIDENT_CLUSTER_TIME_HOURS: float = Field(default=6.0, description="Cluster time threshold in hours")

    # CORS
    CORS_ORIGINS: str = Field(
        default="http://localhost:3000,http://localhost:5173,http://127.0.0.1:3000,http://127.0.0.1:5173",
        description="Allowed CORS origins separated by comma"
    )

    # Storage
    UPLOAD_DIR: str = Field(default="uploads", description="Directory for field report photo uploads")

    # Server Info
    ENVIRONMENT: str = Field(default="development", description="Server environment")
    PROJECT_NAME: str = Field(default="FireLens Wildfire Intelligence Platform", description="App name")
    API_V1_PREFIX: str = Field(default="/api", description="Base API prefix")

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

settings = Settings()
