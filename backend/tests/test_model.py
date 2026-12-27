from fastapi.testclient import TestClient

from app.core.config import Settings, get_settings
from app.main import app
from app.services.inference import get_inference_service

client = TestClient(app)


class FakeModelInfoService:
    """Test double: get_model() only reads these attributes, never calls analyze()."""

    model_name = "test_model"
    model_version = "99"
    classes = ["class_a", "class_b"]


def test_get_model():
    app.dependency_overrides[get_inference_service] = lambda: FakeModelInfoService()
    app.dependency_overrides[get_settings] = lambda: Settings(task="classification")
    try:
        response = client.get("/api/model")

        assert response.status_code == 200
        assert response.json() == {
            "name": "test_model",
            "version": "99",
            "task": "classification",
            "classes": ["class_a", "class_b"],
        }
    finally:
        app.dependency_overrides.clear()
