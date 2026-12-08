from fastapi.testclient import TestClient

from app.main import app


def test_health_check_returns_healthy_status() -> None:
    client = TestClient(app)

    response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}
    assert response.headers["content-type"] == "application/json"


def test_health_check_rejects_post_requests() -> None:
    client = TestClient(app)

    response = client.post("/api/v1/health")

    assert response.status_code == 405
