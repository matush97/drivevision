import { api } from "./client";
import type { AnalysisResult } from "../types/analyze";

export const analyzeService = {
  // A file cannot be sent as JSON -> multipart/form-data.
  // The field name "file" must match the FastAPI parameter `file: UploadFile`.
  analyze: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.postForm<AnalysisResult>("/api/analyze", form);
  },
};
