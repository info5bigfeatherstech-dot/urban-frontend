import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { propertyTypeService } from "@/services/propertyType.service";
import { queryKeys } from "@/constants/queryKeys";

export function usePropertyTypes() {
  return useQuery({
    queryKey: queryKeys.propertyTypes.all,
    queryFn: () => propertyTypeService.getAll(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreatePropertyType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => propertyTypeService.create(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.propertyTypes.all });
    },
  });
}

export function useDeletePropertyType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => propertyTypeService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.propertyTypes.all });
    },
  });
}
