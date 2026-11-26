import apiClient from "@/lib/axios";
import { AdminUser } from "@/store/useAdminStore";

export interface AdminLoginResponse {
  authenticated: boolean;
  admin: AdminUser;
}

export interface MediaUploadResult {
  url: string;
  originalSize?: number;
  compressedSize?: number;
  savedPercent?: number;
  duration?: number;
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

  async uploadImage(file: File): Promise<MediaUploadResult> {
    const formData = new FormData();
    formData.append("image", file);
    const response = await apiClient.post<MediaUploadResult>("/admin/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  async uploadVideo(file: File): Promise<MediaUploadResult> {
    const formData = new FormData();
    formData.append("video", file);
    const response = await apiClient.post<MediaUploadResult>(
      "/admin/upload-video",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 180000,
      }
    );
    return response.data;
  },
};
