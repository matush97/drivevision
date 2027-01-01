import { api } from "./client";
import type { ModelInfo } from "../types/model";

export const modelService = {
  get: () => {
    return api.get<ModelInfo>("/api/model");
  },
};
