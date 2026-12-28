import api from "../axios";

export const getMataKuliah = async () => (await api.get("/matakuliah")).data;
export const createMataKuliah = async (data) => (await api.post("/matakuliah", data)).data;
export const updateMataKuliah = async ({ id, data }) => (await api.put(`/matakuliah/${id}`, data)).data;
export const deleteMataKuliah = async (id) => (await api.delete(`/matakuliah/${id}`)).data;