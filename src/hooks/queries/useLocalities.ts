import { useQuery } from "@tanstack/react-query";
import { localityService } from "@/services/locality.service";
import { queryKeys } from "@/constants/queryKeys";

export function useTrendingLocalities(citySlug?: string) {
  return useQuery({
    queryKey: queryKeys.localities.byCity(citySlug || "all"),
    queryFn: () => localityService.getTrendingLocalities(citySlug),
  });
}

export function useAllLocalities(citySlug?: string) {
  return useQuery({
    queryKey: [...queryKeys.localities.all, citySlug || "all"],
    queryFn: () => localityService.getAllLocalities(citySlug),
    staleTime: 2 * 60 * 1000,
  });
}
