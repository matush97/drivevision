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

export interface AnalysisResult {
  filename: string;
  width: number | null;
  height: number | null;
  detections: Detection[];
  model: string;
  mock: boolean;
}

export async function analyzeImage(file: File): Promise<AnalysisResult> {
  const body = new FormData();
  body.append("file", file);

  const res = await fetch("/api/analyze", { method: "POST", body });
  if (!res.ok) {
    let detail = `${res.status} ${res.statusText}`;
    try {
      const data = await res.json();
      if (typeof data.detail === "string") detail = data.detail;
    } catch {
      /* odpoved nie je JSON */
    }
    throw new Error(detail);
  }
  return res.json();
}
