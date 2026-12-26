from fastapi.testclient import TestClient

from app.core.config import Settings, get_settings
from app.main import app
from app.schemas.analysis import AnalysisResult, Probability
from app.services.inference import get_inference_service

client = TestClient(app)


class FakeInferenceService:
    """Test double: same interface as InferenceService, but without the real model.

    It records the received bytes so the test can check that the router
    passed the uploaded file to the service unchanged.
    """

    def __init__(self) -> None:
        self.received_bytes: bytes | None = None

    def analyze(self, image_bytes: bytes) -> AnalysisResult:
        self.received_bytes = image_bytes
        return AnalysisResult(
            label="one_hand_hold",
            confidence=0.9,
            model="steering_wheel",
            model_version="01",
            inference_ms=12.5,
            probabilities=[
                Probability(label="one_hand_hold", confidence=0.9),
                Probability(label="two_hand_hold", confidence=0.07),
                Probability(label="not_hold", confidence=0.03),
            ],
        )


def test_analyze():
    fake_service = FakeInferenceService()
    app.dependency_overrides[get_inference_service] = lambda: fake_service
    try:
        response = client.post(
            "/api/analyze",
            files={"file": ("image1.jpg", b"fake image bytes", "image/jpeg")},
        )
        assert response.status_code == 200
        assert response.json() == {
            "label": "one_hand_hold",
            "confidence": 0.9,
            "model": "steering_wheel",
            "model_version": "01",
            "detections": [],
            "inference_ms": 12.5,
            "probabilities": [
                {"label": "one_hand_hold", "confidence": 0.9},
                {"label": "two_hand_hold", "confidence": 0.07},
                {"label": "not_hold", "confidence": 0.03},
            ],
        }
        # the router passed the uploaded bytes to the service unchanged
        assert fake_service.received_bytes == b"fake image bytes"
    finally:
        app.dependency_overrides.clear()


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
