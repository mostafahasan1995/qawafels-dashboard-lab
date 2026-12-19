export interface TransportService {
  id: string;
  company_name: string;
  description?: string | null;
  category: "horse" | "camel";
  transport_type: "internal" | "external" | "internal_external";
  phone_number: string;
  whatsapp_number: string;
  state: string;
  country: string;
  lat?: number | string | null;
  lng?: number | string | null;
  media_files: {
    logo: Logo;
  };
}
export interface Logo {
  id: string | null;
  url: string;
}

export interface Country {
  id: string;
  name: string;
}
export interface State {
  id: string;
  name: string;
  country: Country;
}
