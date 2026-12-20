from fastapi.testclient import TestClient

from app.core.config import Settings, get_settings
from app.main import app

client = TestClient(app)


def test_analyze():
    response = client.post(
        "/api/analyze",
        files={"file": ("image1.jpg", b"fake image bytes", "image/jpeg")},
    )
    assert response.status_code == 200
    assert response.json() == {
        "filename": "image1.jpg",
        "width": None,
        "height": None,
        "detections": [
            {
                "label": "car",
                "confidence": 0.92,
                "bbox": {"x": 120.0, "y": 80.0, "width": 200.0, "height": 140.0},
            },
            {
                "label": "traffic_sign",
                "confidence": 0.81,
                "bbox": {"x": 420.0, "y": 40.0, "width": 48.0, "height": 48.0},
            },
        ],
        "model": "mock-v0",
        "mock": True,
    }


def test_analyze_bad_content_type():
    response = client.post(
        "/api/analyze",
        files={"file": ("image1.jpg", b"fake image bytes", "image/jpeeg")},
    )
    assert response.status_code == 415
    assert response.json() == {"detail": "Unsupported media type: image/jpeeg"}


def test_analyze_wrong_length():
    app.dependency_overrides[get_settings] = lambda: Settings(max_upload_mb=1)
    try:
        too_large = b"x" * (1024 * 1024 + 1)  # 1 MB + 1 bajt
        response = client.post(
            "/api/analyze",
            files={"file": ("image1.jpg", too_large, "image/jpeg")},
        )
        assert response.status_code == 413
        assert response.json() == {"detail": "The file is larger than 1 MB"}
    finally:
        app.dependency_overrides.clear()
