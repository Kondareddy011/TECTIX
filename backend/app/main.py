"""FastAPI entrypoint for TACTIX AI-Powered Football Intelligence Platform."""

from __future__ import annotations

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import analytics, auth, coach, formations, scenarios, simulations
from app.config import get_settings
from app.database.mongodb import mongo_manager
from app.database.turso import db_manager


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Connect both MongoDB Atlas and fallback storage
    await mongo_manager.connect()
    await db_manager.connect()
    yield
    await mongo_manager.disconnect()
    await db_manager.close()


settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="TACTIX — Web-based AI-Powered Football Education & 3D Simulation Platform API",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(formations.router)
app.include_router(scenarios.router)
app.include_router(simulations.router)
app.include_router(coach.router)
app.include_router(analytics.router)


@app.get("/health")
@app.get("/api/health")
async def health_check():
    mongo_health = await mongo_manager.get_health()
    return {
        "status": "ok",
        "service": settings.app_name,
        "version": "1.0.0",
        "environment": settings.environment,
        "mongodb": mongo_health,
        "storage_mode": db_manager.mode,
    }
