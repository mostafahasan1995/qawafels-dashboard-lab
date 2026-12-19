import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import type { AnimalAge } from "@/components/Config/types";
import {
  ANIMAL_AGES_CAMEL_QUERY_KEY,
  parseAnimalAgesListFromApiResponse,
  sortAnimalAgesByServerOrder,
} from "./index";

/** Camel age options for selects — prefers admin list (has sort_order) over config fallback. */
export function useCamelAgeSelectOptions(configAges?: AnimalAge[]) {
  const { data } = useQuery({
    queryKey: ANIMAL_AGES_CAMEL_QUERY_KEY,
    queryFn: () => request(`/admin/animal-ages?type=camel`),
  });

  return useMemo(() => {
    const adminAges = parseAnimalAgesListFromApiResponse(data);
    const source = adminAges.length > 0 ? adminAges : (configAges ?? []);
    return sortAnimalAgesByServerOrder(source);
  }, [data, configAges]);
}
