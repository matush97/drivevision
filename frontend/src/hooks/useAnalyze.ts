import { useMutation } from "@tanstack/react-query";
import { analyzeService } from "../services/analyze.service";

// useMutation (not useQuery): the request runs only when the user calls mutate(file).
export const useAnalyze = () =>
  useMutation({ mutationFn: analyzeService.analyze });
