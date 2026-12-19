export interface FaqCategory {
  id: string;
  name_ar: string;
  name_en: string;
}

export interface FaqCategoryIndex {
  name: string;
  id: string;
}
export interface Faq {
  id: string;
  faq_category_id: string;
  title: string;
  body: string;
}

export interface FaqsDetails {
  id: string;
  title_ar: string;
  title_en: string;
  body_ar: string;
  body_en: string;
  faq_category: FaqCategory;
}
