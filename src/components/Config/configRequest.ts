import { request } from "@/CubeFetcher";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  AdditionalServices,
  AnimalAge,
  Color,
  Country,
  State,
} from "./types";

interface ConfigParams {
  animal_type?: "horse" | "camel";
  additional_services?: boolean;
  colors?: boolean;
  ages?: boolean;
  countries?: boolean;
  states?: boolean;
  country_id?: string;
}

export function useConfig({
  animal_type,
  additional_services = false,
  colors = false,
  ages = false,
  countries = false,
  states = false,
  country_id,
}: ConfigParams) {
  const url = `/admin/config/reference-data?animal_type=${
    animal_type || ""
  }&additional_services=${Number(additional_services)}&colors=${Number(
    colors,
  )}&ages=${Number(ages)}&countries=${Number(countries)}${
    country_id ? `&states=${Number(states)}&country_id=${country_id}` : ""
  }`;

  return useQuery({
    queryKey: [
      "config",
      {
        animal_type,
        additional_services,
        colors,
        ages,
        countries,
        states,
        country_id,
      },
    ],
    queryFn: () =>
      request<{
        countries: Country[];
        states: State[];
        colors: Color[];
        ages: AnimalAge[];
        additional_services: AdditionalServices[];
      }>(url),
    placeholderData: keepPreviousData,
  });
}
