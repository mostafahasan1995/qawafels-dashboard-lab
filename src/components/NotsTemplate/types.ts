export interface NotsTemplate {
  id: string;
  key: string;
  title: {
    ar: string;
    en: string;
  };
  body: {
    ar: string;
    en: string;
  };
  title_must_contains: string | null;
  body_must_contains: string | null;
}
