"""Wrapper nad ML modelmi.

Zatial vracia mock vysledok. Neskor sa sem doplni nacitanie vah z
`settings.models_dir` (app/ml/) a skutocna inferencia.
"""

from functools import lru_cache

from app.core.config import get_settings
from app.schemas.analysis import AnalysisResult, BoundingBox, Detection


class InferenceService:
    model_name = "mock-v0"

    def __init__(self) -> None:
        self.models_dir = get_settings().models_dir
        # TODO: nacitat vahy modelu z self.models_dir

    def analyze(self, image_bytes: bytes, filename: str) -> AnalysisResult:
        detections = [
            Detection(
                label="car",
                confidence=0.92,
                bbox=BoundingBox(x=120, y=80, width=200, height=140),
            ),
            Detection(
                label="traffic_sign",
                confidence=0.81,
                bbox=BoundingBox(x=420, y=40, width=48, height=48),
            ),
        ]
        return AnalysisResult(
            filename=filename,
            detections=detections,
            model=self.model_name,
            mock=True,
        )


@lru_cache
def get_inference_service() -> InferenceService:
    return InferenceService()
