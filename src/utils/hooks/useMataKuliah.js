import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMataKuliah,
  createMataKuliah,
  updateMataKuliah,
  deleteMataKuliah,
} from "../apis/mataKuliahApi";

export function useMataKuliah() {
  return useQuery({
    queryKey: ["matakuliah"],
    queryFn: getMataKuliah,
  });
}

export function useCreateMataKuliah() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createMataKuliah,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["matakuliah"] });
    },
  });
}

export function useUpdateMataKuliah() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateMataKuliah,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["matakuliah"] });
    },
  });
}

export function useDeleteMataKuliah() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMataKuliah,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["matakuliah"] });
    },
  });
}