import { getProductImageDisplayUrl } from "@/lib/mediaResolution";

export interface ProductMediaFile {
  id: string | null;
  url: string;
}

export interface Product {
  id: string;
  provider_name?: string;
  name: string;
  description: string;
  category: "horse" | "camel";
  product_type: ProductType;
  phone_number: string;
  whatsapp_number: string;
  media_files: {
    images?: ProductMediaFile[];
    logo?: ProductMediaFile;
  };
  /** API returns formatted string */
  price: string;
  lat?: number | string | null;
  lng?: number | string | null;
}

export interface ProductType {
  id: string;
  name: string;
}

export function getProductImageUrl(p: Product): string | undefined {
  return getProductImageDisplayUrl(p);
}

/** Strip formatting for controlled number input */
export function productPriceForInput(price: string | number | undefined): string {
  if (price === undefined || price === null) return "";
  return String(price).replace(/[^\d.-]/g, "").replace(/,/g, "");
}

export function parseProductPriceToNumber(raw: string): number {
  const n = parseFloat(String(raw).replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}
