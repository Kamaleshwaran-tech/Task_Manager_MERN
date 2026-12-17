import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");
const baseURL = configuredApiUrl
  ? `${configuredApiUrl}/api`
  : "/api";

export const http = axios.create({
  baseURL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

let unauthorizedHandler;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.endsWith("/auth/login");
    const isRegisterRequest = error.config?.url?.endsWith("/auth/register");

    if (error.response?.status === 401 && !isLoginRequest && !isRegisterRequest) {
      unauthorizedHandler?.();
    }

    return Promise.reject(error);
  },
);

export function getApiErrorMessage(error, fallback = "The request failed. Please try again.") {
  return error.response?.data?.error?.message || fallback;
}
