import { http } from "./http";

export const authApi = {
  async register(payload) {
    const { data } = await http.post("/auth/register", payload);
    return data.data.user;
  },
  async login(payload) {
    const { data } = await http.post("/auth/login", payload);
    return data.data.user;
  },
  async getCurrentUser() {
    const { data } = await http.get("/auth/me");
    return data.data.user;
  },
  async logout() {
    const { data } = await http.post("/auth/logout");
    return data.data;
  },
};
