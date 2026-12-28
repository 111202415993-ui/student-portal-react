import api from "../axios";

export const getDosen = async () => (await api.get("/dosen")).data;
export const createDosen = async (data) => (await api.post("/dosen", data)).data;
export const updateDosen = async ({ id, data }) => (await api.put(`/dosen/${id}`, data)).data;
export const deleteDosen = async (id) => (await api.delete(`/dosen/${id}`)).data;