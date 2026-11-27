import apiClient from "@/lib/axios";

export interface PropertyTypeItem {
  _id: string;
  name: string;
  slug: string;
  isDefault?: boolean;
}

export const propertyTypeService = {
  async getAll(): Promise<PropertyTypeItem[]> {
    const response = await apiClient.get<PropertyTypeItem[]>("/property-types");
    return response.data;
  },

  async create(name: string): Promise<PropertyTypeItem> {
    const response = await apiClient.post<PropertyTypeItem>("/admin/property-types", {
      name,
    });
    return response.data;
  },

  async remove(id: string): Promise<{ message: string; id: string }> {
    const response = await apiClient.delete<{ message: string; id: string }>(
      `/admin/property-types/${id}`
    );
    return response.data;
  },
};
