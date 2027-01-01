import { useQuery } from "@tanstack/react-query";
import { modelService } from "../services/model.service";

export const useModel = () =>
  useQuery({ queryKey: ["model"], queryFn: () => modelService.get() });
