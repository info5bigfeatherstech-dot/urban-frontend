import apiClient from "@/lib/axios";
import { AdminUser } from "@/store/useAdminStore";

export interface AdminLoginResponse {
  authenticated: boolean;
  admin: AdminUser;
}

export const adminService = {
  async login(email: string, password: string): Promise<AdminLoginResponse> {
    const response = await apiClient.post<AdminLoginResponse>("/admin/login", {
      email,
      password,
    });
    return response.data;
  },

  async refresh(): Promise<AdminLoginResponse> {
    const response = await apiClient.post<AdminLoginResponse>("/admin/refresh");
    return response.data;
  },

  async logout(): Promise<void> {
    await apiClient.post("/admin/logout");
  },

  async uploadImage(file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append("image", file);
    const response = await apiClient.post<{ url: string }>("/admin/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
};
