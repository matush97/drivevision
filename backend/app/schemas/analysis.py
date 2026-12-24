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


class Probability(BaseModel):
    label: str
    confidence: float = Field(..., ge=0.0, le=1.0)


class AnalysisResult(BaseModel):
    label: str  # for example "one_hand_hold"
    confidence: float = Field(..., ge=0.0, le=1.0)
    model: str  # for example "steering_wheel"
    model_version: str
    detections: list[Detection] = Field(default_factory=list)  # empty in classification
    inference_ms: float = Field(
        ...,
        ge=0.0,
        description="Model prediction time in milliseconds",
    )
    probabilities: list[Probability] = Field(default_factory=list)


class HealthResponse(BaseModel):
    status: str
