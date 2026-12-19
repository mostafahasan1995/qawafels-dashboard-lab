import { Navigate, useParams } from "react-router-dom";
import {
  BANNER_SECTION_QUERY_PARAM,
  DEFAULT_BANNER_SECTION,
  isBannerCategory,
} from "@/lib/banners";

/**
 * Old path `/banners/:section` → `/banners?section=...` (single banners hub).
 */
export default function LegacyBannersSectionPathRedirect() {
  const { section } = useParams<{ section: string }>();
  const next =
    section && isBannerCategory(section) ? section : DEFAULT_BANNER_SECTION;
  const qs = new URLSearchParams({ [BANNER_SECTION_QUERY_PARAM]: next });
  return <Navigate to={`/banners?${qs.toString()}`} replace />;
}
