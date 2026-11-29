"""MongoDB Atlas database connection manager using motor (asyncio)."""

import logging
from typing import Any, Dict, Optional
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.config import get_settings

logger = logging.getLogger(__name__)


class MongoDBManager:
    _client: Optional[AsyncIOMotorClient] = None
    _db: Optional[AsyncIOMotorDatabase] = None

    @classmethod
    async def connect(cls) -> bool:
        settings = get_settings()
        uri = settings.mongodb_uri
        if not uri:
            logger.info("MongoDB URI not provided. Running in local fallback mode.")
            return False

        try:
            cls._client = AsyncIOMotorClient(
                uri,
                serverSelectionTimeoutMS=settings.mongodb_timeout_ms,
            )
            # Test ping
            await cls._client.admin.command("ping")
            cls._db = cls._client[settings.mongodb_db_name]
            logger.info("Successfully connected to MongoDB Atlas database: %s", settings.mongodb_db_name)
            return True
        except Exception as e:
            logger.warning("Could not connect to MongoDB Atlas (%s). Proceeding with local fallback.", e)
            cls._client = None
            cls._db = None
            return False

    @classmethod
    async def disconnect(cls) -> None:
        if cls._client:
            cls._client.close()
            cls._client = None
            cls._db = None
            logger.info("MongoDB client disconnected.")

    @classmethod
    def get_database(cls) -> Optional[AsyncIOMotorDatabase]:
        return cls._db

    @classmethod
    async def get_health(cls) -> Dict[str, Any]:
        settings = get_settings()
        if not settings.mongodb_uri:
            return {
                "status": "configured_offline",
                "connected": False,
                "message": "MONGODB_URI not provided, running in local dev fallback mode",
            }
        if cls._client is None or cls._db is None:
            return {
                "status": "disconnected",
                "connected": False,
                "message": "MongoDB client is not connected",
            }
        try:
            res = await cls._client.admin.command("ping")
            return {
                "status": "connected",
                "connected": True,
                "database": settings.mongodb_db_name,
                "ping": res,
            }
        except Exception as err:
            return {
                "status": "unhealthy",
                "connected": False,
                "error": str(err),
            }


mongo_manager = MongoDBManager()
