import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { propertyService, PropertyQueryFilters } from "@/services/property.service";
import { queryKeys } from "@/constants/queryKeys";
import { Property } from "@/types/property";

export function useReadyProperties(city?: string) {
  return useQuery({
    queryKey: queryKeys.properties.readyToMove(city),
    queryFn: () => propertyService.getReadyToMoveProperties(city),
  });
}

export function useProperties(filters?: PropertyQueryFilters) {
  return useQuery({
    queryKey: queryKeys.properties.filtered((filters || {}) as Record<string, unknown>),
    queryFn: () => propertyService.getProperties(filters),
  });
}

export function usePropertyById(id: string) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: queryKeys.properties.detail(id),
    queryFn: () => propertyService.getPropertyById(id),
    enabled: Boolean(id),
    initialData: () => {
      const cachedLists = queryClient.getQueriesData<Property[]>({
        queryKey: queryKeys.properties.all,
      });
      for (const [, list] of cachedLists) {
        if (Array.isArray(list)) {
          const match = list.find((p) => p.id === id);
          if (match) return match;
        }
      }
      return undefined;
    },
  });
}

export function useCreateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Property>) => propertyService.createProperty(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.localities.all });
    },
  });
}

export function useUpdateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Property> }) =>
      propertyService.updateProperty(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.localities.all });
    },
  });
}

export function useDeleteProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => propertyService.deleteProperty(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.localities.all });
    },
  });
}
