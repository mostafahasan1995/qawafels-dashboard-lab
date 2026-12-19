/// <reference types="google.maps" />

import { useEffect, useRef, useState } from "react";
import {
  ensureGoogleMapsLoaded,
  getGoogleMapsApiKey,
  parseMapCoordinate,
} from "@/lib/googleMaps/ensureGoogleMapsLoaded";
import { useTranslation } from "react-i18next";

const DEFAULT_CENTER = { lat: 24.7136, lng: 46.6753 };

type Props = {
  latitude: number | string | null | undefined;
  longitude: number | string | null | undefined;
  interactive: boolean;
  onPositionChange?: (lat: number, lng: number) => void;
  className?: string;
};

export function GroupAuctionMapView({
  latitude,
  longitude,
  interactive,
  onPositionChange,
  className = "",
}: Props) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const onPositionChangeRef = useRef(onPositionChange);
  onPositionChangeRef.current = onPositionChange;

  const lat = parseMapCoordinate(latitude);
  const lng = parseMapCoordinate(longitude);

  const apiKey = getGoogleMapsApiKey();

  useEffect(() => {
    if (!apiKey || !containerRef.current) return;

    let cancelled = false;

    void (async () => {
      try {
        await ensureGoogleMapsLoaded(apiKey);
        if (cancelled || !containerRef.current) return;

        const map = new google.maps.Map(containerRef.current, {
          center: DEFAULT_CENTER,
          zoom: 6,
          streetViewControl: false,
          mapTypeControl: false,
        });
        mapRef.current = map;

        if (interactive) {
          map.addListener("click", (e: google.maps.MapMouseEvent) => {
            if (!e.latLng || !mapRef.current) return;
            const p = e.latLng.toJSON();
            const m = markerRef.current;
            if (!m) {
              const marker = new google.maps.Marker({
                position: p,
                map: mapRef.current,
                draggable: true,
              });
              markerRef.current = marker;
              marker.addListener("dragend", () => {
                const pos = marker.getPosition();
                if (pos) {
                  onPositionChangeRef.current?.(pos.lat(), pos.lng());
                }
              });
            } else {
              m.setPosition(p);
            }
            mapRef.current.panTo(p);
            mapRef.current.setZoom(14);
            onPositionChangeRef.current?.(p.lat, p.lng);
          });
        }

        if (!cancelled) setMapReady(true);
      } catch {
        if (!cancelled) setLoadError(true);
      }
    })();

    return () => {
      cancelled = true;
      setMapReady(false);
      markerRef.current = null;
      mapRef.current = null;
    };
  }, [apiKey, interactive]);

  useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
    if (!map) return;

    if (lat === null || lng === null) {
      if (markerRef.current) {
        markerRef.current.setMap(null);
        markerRef.current = null;
      }
      return;
    }

    const pos = { lat, lng };
    const m = markerRef.current;
    if (!m) {
      const marker = new google.maps.Marker({
        position: pos,
        map,
        draggable: interactive,
      });
      markerRef.current = marker;
      marker.addListener("dragend", () => {
        const p = marker.getPosition();
        if (p) onPositionChangeRef.current?.(p.lat(), p.lng());
      });
    } else {
      m.setPosition(pos);
      m.setMap(map);
      m.setDraggable(interactive);
    }
    map.panTo(pos);
    map.setZoom(14);
  }, [lat, lng, interactive, mapReady]);

  if (!apiKey) {
    return (
      <div
        className={`rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-100 ${className}`}
      >
        {t("groupAuction.mapsApiMissing")}
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        className={`rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 ${className}`}
      >
        {t("groupAuction.mapsLoadFailed")}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`min-h-64 w-full rounded-lg border border-gray-200 dark:border-white/15 ${className}`}
      role="region"
      aria-label={t("groupAuction.mapLocation")}
    />
  );
}
