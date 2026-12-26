"""Wrapper nad ML modelmi.

Model a triedy sa nacitaju RAZ pri vytvoreni sluzby (__init__).
analyze() obrazok predspracuje; predikcia je zatial TODO (krok 3d).
"""

import io
import json
from functools import lru_cache
from pathlib import Path
import time

import numpy as np
from PIL import Image
from tf_keras.applications.mobilenet_v2 import preprocess_input
from tf_keras.models import load_model

from app.core.config import get_settings
from app.schemas.analysis import AnalysisResult, Probability


class InferenceService:
    def __init__(self) -> None:
        settings = get_settings()
        self.model_name = settings.model_name
        self.model_version = settings.model_version

        # File Naming Convention: {nazov}_{verzia}.keras a {nazov}_{verzia}_classes.json
        file_stem = f"{self.model_name}_{self.model_version}"
        model_path = settings.models_dir / f"{file_stem}.keras"
        classes_path = settings.models_dir / f"{file_stem}_classes.json"

        self.model = self._load_model(model_path)
        self.classes = self._load_classes(classes_path)

        # Fail fast: The number of classes in the JSON must match the number of model
        # outputs
        num_outputs = self.model.output_shape[-1]
        if num_outputs != len(self.classes):
            raise ValueError(
                f"Model has {num_outputs} outputs, but {classes_path.name} "
                f"contains {len(self.classes)} classes.",
            )

    @staticmethod
    def _load_model(path: Path):
        if not path.exists():
            raise FileNotFoundError(f"Model not found: {path}")
        # compile=False: na inferenciu netreba optimizer ani loss
        return load_model(path, compile=False)

    @staticmethod
    def _load_classes(path: Path) -> list[str]:
        if not path.exists():
            raise FileNotFoundError(f"File with classes not found: {path}")
        with path.open(encoding="utf-8") as f:
            # {"0": ["not_hold"], "1": ["one_hand_hold"], ...}
            class_index = json.load(f)

        # Sort keys by their numeric value (not alphabetically: "10" would come
        # before "2").
        return [class_index[key][0] for key in sorted(class_index, key=int)]

    @staticmethod
    def _preprocess(image_bytes: bytes) -> np.ndarray:
        image = Image.open(io.BytesIO(image_bytes))
        image = image.convert("RGB")
        image = image.resize((224, 224), resample=Image.Resampling.NEAREST)

        array = np.asarray(image, dtype=np.float32)
        array = preprocess_input(array)
        return np.expand_dims(array, axis=0)

    def _to_probabilities(self, prediction: list[float]) -> list[Probability]:
        if len(prediction) != len(self.classes):
            raise ValueError(
                f"Number of predictions ({len(prediction)}) does not match the number "
                f"of classes ("f"{len(self.classes)})",
            )

        return [
            Probability(label=self.classes[i], confidence=float(confidence))
            for i, confidence in enumerate(prediction)
        ]

    def analyze(self, image_bytes: bytes, filename: str) -> AnalysisResult:
        image_batch = self._preprocess(image_bytes)

        start = time.perf_counter()
        prediction = self.model(image_batch, training=False)
        prediction_array = prediction.numpy()
        duration_ms = (time.perf_counter() - start) * 1000

        max_index = np.argmax(prediction_array)
        class_name = self.classes[max_index]
        confidence = prediction_array[0][max_index]
        probabilities = self._to_probabilities(prediction_array[0])

        return AnalysisResult(
            label=class_name,
            confidence=confidence,
            model=self.model_name,
            model_version=self.model_version,
            detections=[],
            inference_ms=duration_ms,
            probabilities=probabilities,
        )


@lru_cache
def get_inference_service() -> InferenceService:
    return InferenceService()
