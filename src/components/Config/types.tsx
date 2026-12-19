export interface Country {
  id: string;
  name: string;
}
export interface State {
  id: string;
  name: string;
  country: Country;
}
export interface AdditionalServices {
  id: string;
  name: string;
}
export interface Color {
  id: string;
  name: string;
}

/** Camel age categories from reference-data `?ages=true`. */
export interface AnimalAge {
  id: string;
  name: string;
  sort_order?: number | null;
}
