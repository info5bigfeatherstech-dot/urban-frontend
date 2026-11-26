import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { useAdminStore } from "@/store/useAdminStore";

const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.urbannestrealty.in/v1";

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<void> | null = null;

// Response interceptor: automatic 401 access-token refresh & error normalization
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || "";

    const isAuthEndpoint =
      requestUrl.includes("/admin/login") ||
      requestUrl.includes("/admin/refresh") ||
      requestUrl.includes("/admin/logout");

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = apiClient
            .post("/admin/refresh")
            .then(() => undefined)
            .finally(() => {
              refreshPromise = null;
            });
        }
        await refreshPromise;
        return apiClient(originalRequest);
      } catch (refreshError) {
        useAdminStore.getState().logout();
        return Promise.reject(refreshError);
      }
    }

    if (error.response) {
      console.warn(`[API Error] ${error.response.status}: ${error.response.statusText}`, error.response.data);
    } else if (error.request) {
      console.error("[API Network Error] No response received from server");
    } else {
      console.error("[API Setup Error]", error.message);
    }
    return Promise.reject(error);
  }
);

export default apiClient;

