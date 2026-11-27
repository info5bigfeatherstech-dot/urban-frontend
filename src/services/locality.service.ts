import apiClient from "@/lib/axios";
import { Locality } from "@/types/locality";

export const localityService = {
  async getTrendingLocalities(citySlug?: string): Promise<Locality[]> {
    const response = await apiClient.get<Locality[]>("/localities/trending", {
      params: { city: citySlug },
    });
    return response.data;
  },

  async getAllLocalities(citySlug?: string): Promise<Locality[]> {
    const response = await apiClient.get<Locality[]>("/localities", {
      params: citySlug && citySlug !== "all" ? { city: citySlug } : undefined,
    });
    return response.data;
  },
};
