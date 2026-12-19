import { useTranslation } from "react-i18next";
import { FALLBACK_GOOGLE_MAPS_API_KEY } from "@/lib/googleMaps/ensureGoogleMapsLoaded";

function parseCoord(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : parseFloat(String(value));
  return Number.isFinite(n) ? n : null;
}

export function getOfferCoordinates(offer: {
  latitude?: string | number | null;
  longitude?: string | number | null;
  lat?: string | number | null;
  lng?: string | number | null;
}): { lat: number; lng: number } | null {
  const lat =
    parseCoord(offer.latitude) ?? parseCoord(offer.lat);
  const lng =
    parseCoord(offer.longitude) ?? parseCoord(offer.lng);
  if (lat === null || lng === null) return null;
  return { lat, lng };
}

function googleMapsEmbedKey(): string {
  return (
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
    import.meta.env.NEXT_PUBLIC_GOOGLE_MAP_API_KEY ||
    FALLBACK_GOOGLE_MAPS_API_KEY
  ).trim();
}

type OfferLocationMapProps = {
  lat: number;
  lng: number;
  className?: string;
};

/**
 * Google Maps Embed (place mode with lat,lng as `q`) — shows a marker.
 * `view` mode only centers the map and does not drop a pin. Requires Maps Embed API.
 */
export default function OfferLocationMap({
  lat,
  lng,
  className = "",
}: OfferLocationMapProps) {
  const { t } = useTranslation();
  const apiKey = googleMapsEmbedKey();
  const mapsLink = `https://www.google.com/maps?q=${lat},${lng}`;
  const placeQ = `${lat},${lng}`;

  return (
    <div className={`space-y-2 ${className}`}>
      <p className="text-sm text-muted-foreground">
        <span className="me-1">{t("offers.coordinates")}:</span>
        <span dir="ltr" className="inline-block font-mono tabular-nums">
          {lat.toFixed(6)}, {lng.toFixed(6)}
        </span>
      </p>
      {apiKey ? (
        <div className="relative w-full overflow-hidden rounded-xl border border-border bg-muted aspect-video min-h-[220px]">
          <iframe
            title={t("offers.locationMap")}
            className="absolute inset-0 h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(placeQ)}&zoom=15`}
            allowFullScreen
          />
        </div>
      ) : (
        <p className="text-sm text-amber-700 dark:text-amber-400">
          {t("offers.mapMissingApiKey")}
        </p>
      )}
      <a
        href={mapsLink}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex text-sm font-medium text-brand-600 hover:underline"
      >
        {t("offers.openInGoogleMaps")}
      </a>
    </div>
  );
}
