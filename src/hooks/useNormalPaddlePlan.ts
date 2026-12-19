import { request } from "@/CubeFetcher";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export interface NormalPaddlePlan {
  id: string;
  animal_type: "camel" | "horse";
  price: string;
  updated_at: string | null;
}

export function useNormalPaddlePlan(animalType: "camel" | "horse") {
  return useQuery({
    queryKey: ["normal-paddle-plan", animalType],
    queryFn: () =>
      request<NormalPaddlePlan>(
        `/admin/normal-paddle-plan?animal_type=${animalType}`,
      ).then((res) => res.data),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useUpdateNormalPaddlePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      animalType,
      price,
    }: {
      animalType: "camel" | "horse";
      price: string;
    }) =>
      request<NormalPaddlePlan>(`/admin/normal-paddle-plan`, {
        method: "PUT",
        body: {
          animal_type: animalType,
          price,
        },
      }).then((res) => res.data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["normal-paddle-plan", variables.animalType],
      });
    },
  });
}
