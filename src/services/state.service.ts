import apiClient from "@/lib/axios";
import { IndianStateItem } from "@/constants/indianStates";

export const stateService = {
  async getAllStates(): Promise<IndianStateItem[]> {
    const response = await apiClient.get<IndianStateItem[]>("/states");
    return response.data;
  },
};
