from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

from app.core.config import Settings, get_settings
from app.schemas.analysis import AnalysisResult
from app.services.inference import InferenceService, get_inference_service

router = APIRouter(prefix="/api", tags=["analyze"])

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/bmp"}


@router.post("/analyze", response_model=AnalysisResult)
async def analyze_image(
    file: UploadFile = File(...),
    settings: Settings = Depends(get_settings),
    service: InferenceService = Depends(get_inference_service),
) -> AnalysisResult:
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Nepodporovany typ suboru: {file.content_type}",
        )

    data = await file.read()
    if len(data) > settings.max_upload_mb * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Subor je vacsi ako {settings.max_upload_mb} MB",
        )

    return service.anaBasilyze(data, file.filename or "upload")
