/// <reference types="google.maps" />

// Staging fallback so maps work even when the deploy env file lacks the key.
// Keep this key restricted to the dashboard origin in Google Cloud Console.
export const FALLBACK_GOOGLE_MAPS_API_KEY =
  "AIzaSyBmUBKuEtOb82IFN-XpmZTz7C4aBRKprKM";

let loadPromise: Promise<void> | null = null;

export function ensureGoogleMapsLoaded(apiKey: string): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps is only available in the browser"));
  }
  if (window.google?.maps) {
    return Promise.resolve();
  }
  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loadPromise = null;
      reject(new Error("Google Maps script failed to load"));
    };
    document.head.appendChild(script);
  });

  return loadPromise;
}

export function getGoogleMapsApiKey(): string {
  return (
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
    import.meta.env.NEXT_PUBLIC_GOOGLE_MAP_API_KEY ||
    FALLBACK_GOOGLE_MAPS_API_KEY
  );
}

export function parseMapCoordinate(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : null;
}
