import { http } from "./http";

export const dashboardApi = {
  async getStats() {
    const { data } = await http.get("/dashboard/stats");
    return data.data;
  },
};
