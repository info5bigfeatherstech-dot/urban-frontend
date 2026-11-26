import { useQuery } from "@tanstack/react-query";
import { stateService } from "@/services/state.service";
import { queryKeys } from "@/constants/queryKeys";
import { INDIAN_STATES } from "@/constants/indianStates";

export function useStates() {
  return useQuery({
    queryKey: queryKeys.states.all,
    queryFn: () => stateService.getAllStates(),
    placeholderData: INDIAN_STATES,
    staleTime: 10 * 60 * 1000,
  });
}
