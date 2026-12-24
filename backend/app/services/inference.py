"""Wrapper nad ML modelmi.

Zatial vracia mock vysledok. Neskor sa sem doplni nacitanie vah z
`settings.models_dir` (app/ml/) a skutocna inferencia.
"""

from functools import lru_cache

from app.core.config import get_settings
from app.schemas.analysis import AnalysisResult, BoundingBox, Detection


class InferenceService:

    def __init__(self) -> None:
        self.models_dir = get_settings().models_dir
        self.model_name = get_settings().model_name
        self.model_version = get_settings().model_version
        # TODO: nacitat vahy modelu z self.models_dir

    def analyze(self, image_bytes: bytes, filename: str) -> AnalysisResult:
        # TODO: load model

        return AnalysisResult(
            label="",
            confidence=0.0,
            model=self.model_name,
            model_version=self.model_version,
            detections=[],
            inference_ms=0.0,
            probabilities=[],
        )


@lru_cache
def get_inference_service() -> InferenceService:
    return InferenceService()
