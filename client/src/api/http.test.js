import { afterEach, describe, expect, it, vi } from "vitest";
import { http, setUnauthorizedHandler } from "./http";

describe("central Axios client", () => {
  afterEach(() => {
    setUnauthorizedHandler(undefined);
  });

  it("sends credentials for the HTTP-only auth cookie", () => {
    expect(http.defaults.withCredentials).toBe(true);
    expect(http.defaults.baseURL).toMatch(/\/api$/);
  });

  it("notifies session handler for protected 401 responses but not failed login", async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);

    const originalAdapter = http.defaults.adapter;
    http.defaults.adapter = async (config) => {
      throw {
        config,
        response: { status: 401, data: { success: false } },
      };
    };

    await expect(http.get("/tasks")).rejects.toBeDefined();
    expect(handler).toHaveBeenCalledOnce();

    await expect(http.post("/auth/login", {})).rejects.toBeDefined();
    expect(handler).toHaveBeenCalledOnce();
    http.defaults.adapter = originalAdapter;
  });
});
