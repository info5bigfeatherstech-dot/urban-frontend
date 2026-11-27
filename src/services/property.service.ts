import apiClient from "@/lib/axios";
import { Property } from "@/types/property";

export interface PropertyQueryFilters {
  listingType?: string;
  tab?: string;
  state?: string;
  city?: string;
  bhk?: string;
  type?: string;
  minBudget?: string | number;
  maxBudget?: string | number;
  featured?: boolean;
  status?: string;
  q?: string;
  localities?: string;
  filters?: string;
}

export const propertyService = {
  async getReadyToMoveProperties(city?: string): Promise<Property[]> {
    const response = await apiClient.get<Property[]>("/properties/ready-to-move", {
      params: { city },
    });
    return response.data;
  },

  async getProperties(filters?: PropertyQueryFilters): Promise<Property[]> {
    const response = await apiClient.get<Property[]>("/properties", {
      params: filters,
    });
    return response.data;
  },

  async getPropertyById(id: string): Promise<Property | null> {
    const response = await apiClient.get<Property>(`/properties/${id}`);
    return response.data;
  },

  async createProperty(payload: Partial<Property>): Promise<Property> {
    const response = await apiClient.post<Property>("/admin/properties", payload);
    return response.data;
  },

  async updateProperty(id: string, payload: Partial<Property>): Promise<Property> {
    const response = await apiClient.patch<Property>(`/admin/properties/${id}`, payload);
    return response.data;
  },

  async deleteProperty(id: string): Promise<{ message: string; id: string }> {
    const response = await apiClient.delete<{ message: string; id: string }>(
      `/admin/properties/${id}`
    );
    return response.data;
  },
};
