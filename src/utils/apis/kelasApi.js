import api from "../axios";

export const getKelas = async () => (await api.get("/kelas")).data;
export const createKelas = async (data) => (await api.post("/kelas", data)).data;
export const updateKelas = async ({ id, data }) => (await api.put(`/kelas/${id}`, data)).data;
export const deleteKelas = async (id) => (await api.delete(`/kelas/${id}`)).data;