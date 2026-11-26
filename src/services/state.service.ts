import apiClient from "@/lib/axios";
import { INDIAN_STATES, IndianStateItem } from "@/constants/indianStates";
import { isMockEnabled, delayMock } from "./mockHelper";

export const stateService = {
  async getAllStates(): Promise<IndianStateItem[]> {
    if (isMockEnabled()) {
      return delayMock(INDIAN_STATES);
    }
    const response = await apiClient.get<IndianStateItem[]>("/states");
    return response.data;
  },
};
