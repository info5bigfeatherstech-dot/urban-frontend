import apiClient from "@/lib/axios";
import { isMockEnabled, delayMock } from "./mockHelper";

export interface PropertyTypeItem {
  _id: string;
  name: string;
  slug: string;
  isDefault?: boolean;
}

const DEFAULT_PROPERTY_TYPES: PropertyTypeItem[] = [
  { _id: "pt-1", name: "Apartment / Flat", slug: "apartment-flat" },
  { _id: "pt-2", name: "Independent House / Villa", slug: "independent-house-villa" },
  { _id: "pt-3", name: "Builder Floor", slug: "builder-floor" },
  { _id: "pt-4", name: "Villa", slug: "villa" },
  { _id: "pt-5", name: "House", slug: "house" },
  { _id: "pt-6", name: "Penthouse", slug: "penthouse" },
  { _id: "pt-7", name: "Studio Apartment", slug: "studio-apartment" },
  { _id: "pt-8", name: "Serviced Apartment", slug: "serviced-apartment" },
  { _id: "pt-9", name: "Plot / Land", slug: "plot-land" },
];

export const propertyTypeService = {
  async getAll(): Promise<PropertyTypeItem[]> {
    if (isMockEnabled()) {
      return delayMock(DEFAULT_PROPERTY_TYPES);
    }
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
