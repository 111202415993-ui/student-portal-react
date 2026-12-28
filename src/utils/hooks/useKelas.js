import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getKelas, createKelas, updateKelas, deleteKelas } from "../apis/kelasApi";

export function useKelas() {
  return useQuery({
    queryKey: ["kelas"],
    queryFn: getKelas,
  });
}

export function useCreateKelas() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createKelas,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kelas"] });
    },
  });
}

export function useUpdateKelas() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateKelas,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kelas"] });
    },
  });
}

export function useDeleteKelas() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteKelas,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kelas"] });
    },
  });
}