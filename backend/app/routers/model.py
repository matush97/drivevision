from fastapi import APIRouter, Depends

from app.core.config import Settings, get_settings
from app.schemas.model import ModelInfo
from app.services import inference

router = APIRouter(prefix="/api", tags=["model"])


@router.get("/model")
def get_model(
    settings: Settings = Depends(get_settings),
    service: inference.InferenceService = Depends(inference.get_inference_service),
) -> ModelInfo:

    return ModelInfo(
        name=service.model_name,
        version=service.model_version,
        task=settings.task,
        classes=service.classes,
    )
