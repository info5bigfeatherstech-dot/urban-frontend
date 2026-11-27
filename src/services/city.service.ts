import apiClient from "@/lib/axios";
import { City } from "@/types/city";

export const cityService = {
  async getPopularCities(): Promise<City[]> {
    const response = await apiClient.get<City[]>("/cities/popular");
    return response.data;
  },

  async getAllCities(): Promise<City[]> {
    const response = await apiClient.get<City[]>("/cities");
    return response.data;
  },
};
