import apiClient from "@/lib/axios";
import { Property } from "@/types/property";
import mockProperties from "@/mocks/properties.json";
import { isMockEnabled, delayMock } from "./mockHelper";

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

function filterMockProperties(filters?: PropertyQueryFilters): Property[] {
  let list = [...(mockProperties as Property[])];
  if (!filters) return list;

  const effectiveListing =
    filters.listingType ||
    (filters.tab === "rent" ? "rent" : filters.tab === "buy" ? "buy" : undefined);
  if (effectiveListing && effectiveListing !== "all") {
    list = list.filter((p) => p.listingType === effectiveListing);
  }
  if (filters.featured) {
    list = list.filter((p) => p.isFeatured);
  }
  if (filters.status === "ready") {
    list = list.filter((p) => p.possessionStatus.toLowerCase().includes("ready"));
  }
  const loc = filters.state || (filters.city && filters.city !== "all" ? filters.city : "");
  if (loc) {
    const normalized = loc.replace(/-/g, " ").toLowerCase();
    list = list.filter(
      (p) =>
        p.state.toLowerCase().includes(normalized) ||
        p.city.toLowerCase().includes(normalized)
    );
  }
  if (filters.type && filters.type !== "All Residential" && filters.type !== "All Commercial") {
    list = list.filter((p) =>
      p.propertyType.toLowerCase().includes(filters.type!.toLowerCase())
    );
  }
  if (filters.bhk && filters.bhk !== "all") {
    const bhkList = filters.bhk.split(",");
    list = list.filter((p) =>
      bhkList.some((b) => (b.includes("5+") ? p.bhk >= 5 : b.includes(String(p.bhk))))
    );
  }
  if (filters.minBudget) {
    list = list.filter((p) => p.price >= Number(filters.minBudget));
  }
  if (filters.maxBudget) {
    list = list.filter((p) => p.price <= Number(filters.maxBudget));
  }
  if (filters.q) {
    const q = filters.q.toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.locality.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q)
    );
  }
  return list;
}

export const propertyService = {
  async getReadyToMoveProperties(city?: string): Promise<Property[]> {
    if (isMockEnabled()) {
      const list = filterMockProperties({ city, status: "ready" });
      return delayMock(list.length > 0 ? list : (mockProperties as Property[]));
    }
    const response = await apiClient.get<Property[]>("/properties/ready-to-move", {
      params: { city },
    });
    return response.data;
  },

  async getProperties(filters?: PropertyQueryFilters): Promise<Property[]> {
    if (isMockEnabled()) {
      return delayMock(filterMockProperties(filters));
    }
    const response = await apiClient.get<Property[]>("/properties", {
      params: filters,
    });
    return response.data;
  },

  async getPropertyById(id: string): Promise<Property | null> {
    if (isMockEnabled()) {
      const found = (mockProperties as Property[]).find((p) => p.id === id) || null;
      return delayMock(found);
    }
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
