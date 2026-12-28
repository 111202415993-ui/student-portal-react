import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getDosen, createDosen, updateDosen, deleteDosen } from "../apis/dosenApi";

export function useDosen() {
  return useQuery({
    queryKey: ["dosen"],
    queryFn: getDosen,
  });
}

export function useCreateDosen() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createDosen,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dosen"] });
    },
  });
}

export function useUpdateDosen() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateDosen,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dosen"] });
    },
  });
}

export function useDeleteDosen() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteDosen,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dosen"] });
    },
  });
}