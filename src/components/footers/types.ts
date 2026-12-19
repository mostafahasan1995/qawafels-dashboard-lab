export interface ImageValue extends FooterBase {
  type: "image";
  is_translatable: false;
  value: { id: string | number | null; url: string };
}
export interface TranslatableValue extends FooterBase {
  type: "text";
  is_translatable: true;
  value: { ar: string; en: string };
}
export interface TextValue extends FooterBase {
  type: "url";
  is_translatable: false;
  value: string;
}
export interface EmailValue extends FooterBase {
  type: "email";
  is_translatable: false;
  value: string;
}
export interface SocialValue extends FooterBase {
  type: "social";
  is_translatable: false;
  value: {
    value: string;
    image: {
      id: string | number | null;
      url: string;
    };
  };
}
interface FooterBase {
  id: string | number;
  key: string;
}
export type FooterGroup =
  | ImageValue
  | TranslatableValue
  | TextValue
  | EmailValue
  | SocialValue;
export interface LinkIndex {
  name_ar: string;
  name_en: string;
  url: string;
  id: string;
}
