export interface BoundingBox {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface Detection {
    label: string;
    confidence: number;
    bbox: BoundingBox;
}

export interface Probability {
    label: string;
    confidence: number;
}

export interface AnalysisResult {
    label: string;
    confidence: number;
    model: string;
    model_version: string;
    detections: Detection[];
    inference_ms: number;
    probabilities: Array<Probability>;
}