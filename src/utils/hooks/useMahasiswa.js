import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMahasiswa,
  createMahasiswa,
  updateMahasiswa,
  deleteMahasiswa,
} from "../apis/mahasiswaApi";

export function useMahasiswa() {
  return useQuery({
    queryKey: ["mahasiswa"],
    queryFn: getMahasiswa,
  });
}

export function useCreateMahasiswa() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createMahasiswa,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mahasiswa"] });
    },
  });
}

export function useUpdateMahasiswa() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateMahasiswa,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mahasiswa"] });
    },
  });
}

export function useDeleteMahasiswa() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMahasiswa,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mahasiswa"] });
    },
  });
}