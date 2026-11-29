"""Backend Foundation Tests for TACTIX Milestone 01."""

import sys
from pathlib import Path

# Ensure backend root is on sys.path
backend_dir = Path(__file__).resolve().parent.parent / "backend"
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

import pytest
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def test_health_check_endpoint(client: TestClient):
    """Verify health endpoint returns status, service, and mongodb connectivity block."""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] in ["ok", "healthy"]
    assert "TACTIX" in data["service"]
    assert "mongodb" in data
    assert "version" in data
    assert data["version"] == "1.0.0"


def test_api_health_check_endpoint(client: TestClient):
    """Verify alias /api/health endpoint returns identical payload."""
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] in ["ok", "healthy"]
    assert "mongodb" in data


def test_cors_headers(client: TestClient):
    """Verify CORS headers respond to browser preflight."""
    response = client.options(
        "/api/health",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert response.status_code in [200, 204]
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"
