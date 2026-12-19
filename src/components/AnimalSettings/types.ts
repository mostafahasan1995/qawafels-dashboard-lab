export interface AnimalColorType {
  id: string;
  name: string;
  type: "camel" | "horse";
}

/** Camel-only age categories (admin CRUD: `/admin/animal-ages`). */
export interface AnimalAgeType {
  id: string;
  name: string;
  type?: "camel";
  sort_order?: number | null;
}
