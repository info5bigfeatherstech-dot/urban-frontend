import apiClient from "@/lib/axios";
import { Project } from "@/types/project";

export const projectService = {
  async getNewLaunchProjects(city?: string): Promise<Project[]> {
    try {
      const response = await apiClient.get<Project[]>("/projects/new-launches", {
        params: { city },
      });
      return response.data;
    } catch {
      return [];
    }
  },

  async getProjectById(id: string): Promise<Project | null> {
    try {
      const response = await apiClient.get<Project>(`/projects/${id}`);
      return response.data;
    } catch {
      return null;
    }
  },
};
