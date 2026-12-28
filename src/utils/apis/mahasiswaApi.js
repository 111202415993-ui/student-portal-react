import api from "../axios";

export const getMahasiswa = async () => (await api.get("/mahasiswa")).data;
export const createMahasiswa = async (data) => (await api.post("/mahasiswa", data)).data;
export const updateMahasiswa = async ({ id, data }) => (await api.put(`/mahasiswa/${id}`, data)).data;
export const deleteMahasiswa = async (id) => (await api.delete(`/mahasiswa/${id}`)).data;