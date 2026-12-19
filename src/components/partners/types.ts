import { Logo } from "../transportations/types";

export interface Partner {
  id: string;
  url: string;
  status: boolean;
  media_files: {
    logo: Logo;
  };
}
