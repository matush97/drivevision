from pydantic import BaseModel, Field


class BoundingBox(BaseModel):
    x: float = Field(..., description="Lavy horny roh, X (px)")
    y: float = Field(..., description="Lavy horny roh, Y (px)")
    width: float
    height: float


class Detection(BaseModel):
    label: str
    confidence: float = Field(..., ge=0.0, le=1.0)
    bbox: BoundingBox


class AnalysisResult(BaseModel):
    filename: str
    width: int | None = None
    height: int | None = None
    detections: list[Detection]
    model: str
    mock: bool = True


class HealthResponse(BaseModel):
    status: str
