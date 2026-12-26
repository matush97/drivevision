"""Inferencna sluzba: z bajtov obrazka urobi klasifikaciu (AnalysisResult).

Zodpovednost (servisna vrstva - router o ML nic nevie):
  1. __init__   - RAZ nacita model (.keras) a zoznam tried (_classes.json)
                  podla nazvu a verzie z configu; overi, ze k sebe sedia.
  2. _preprocess - bajty -> RGB 224x224 (NEAREST) -> [-1, 1] -> davka (1, 224, 224, 3).
                  Musi byt IDENTICKE s predspracovanim pri treningu.
  3. analyze    - predikcia modelu, meranie inference_ms, vyber vitaznej triedy
                  a zostavenie odpovede vratane pravdepodobnosti vsetkych tried.

get_inference_service() vracia jednu zdielanu instanciu (lru_cache),
takze model sa nenacitava pri kazdom requeste.
"""

import io
import json
import time
from functools import lru_cache
from pathlib import Path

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

    def _to_probabilities(self, probs: np.ndarray) -> list[Probability]:
        return [
            Probability(label=label, confidence=float(confidence))
            for label, confidence in zip(self.classes, probs)
        ]

    def analyze(self, image_bytes: bytes, filename: str) -> AnalysisResult:
        image_batch = self._preprocess(image_bytes)

        start = time.perf_counter()
        prediction = self.model(image_batch, training=False)
        duration_ms = (time.perf_counter() - start) * 1000

        probs = prediction.numpy()[0]
        max_index = int(np.argmax(probs))
        class_name = self.classes[max_index]
        confidence = float(probs[max_index])
        probabilities = self._to_probabilities(probs)
        sorted_probabilities = sorted(probabilities, key=lambda p: p.confidence, reverse=True)

        return AnalysisResult(
            label=class_name,
            confidence=confidence,
            model=self.model_name,
            model_version=self.model_version,
            detections=[],
            inference_ms=duration_ms,
            probabilities=sorted_probabilities,
        )


@lru_cache
def get_inference_service() -> InferenceService:
    return InferenceService()
