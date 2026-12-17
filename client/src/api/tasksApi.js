import { http } from "./http";

export const tasksApi = {
  async list(params) {
    const { data } = await http.get("/tasks", { params });
    return data.data;
  },
  async get(id) {
    const { data } = await http.get(`/tasks/${id}`);
    return data.data.task;
  },
  async create(payload) {
    const { data } = await http.post("/tasks", payload);
    return data.data.task;
  },
  async update(id, payload) {
    const { data } = await http.put(`/tasks/${id}`, payload);
    return data.data.task;
  },
  async updateStatus(id, status) {
    const { data } = await http.patch(`/tasks/${id}/status`, { status });
    return data.data.task;
  },
  async remove(id) {
    const { data } = await http.delete(`/tasks/${id}`);
    return data.data;
  },
};
