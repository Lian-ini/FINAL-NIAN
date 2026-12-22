"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Map as MapLibreMap, Marker } from "maplibre-gl";
import { Crosshair, MapPin, MapPinOff } from "lucide-react";
import { polygonAround } from "@/lib/geo";

const LIGHT_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
export type PickedLocation = { lat: number; lng: number; areaHectares: number };

type Props = {
  value: PickedLocation | null;
  defaultCenter?: [number, number] | null;
  onChange: (next: { lat: number; lng: number }) => void;
  className?: string;
};

/** Peta pemilih lokasi proposal: klik untuk menandai titik, poligon area tergambar otomatis. */
export function LocationPicker({ value, defaultCenter, onChange, className = "" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

  const polygon = useMemo(() => (value ? polygonAround(value.lat, value.lng, value.areaHectares) : null), [value]);

  useEffect(() => {
    let cancelled = false;
    let map: MapLibreMap | null = null;
    let observer: ResizeObserver | null = null;
    (async () => {
      const gl = document.createElement("canvas").getContext("webgl2");
      if (!gl) { if (!cancelled) setFailed(true); return; }
      const ml = await import("maplibre-gl");
      if (cancelled || !box.current) return;
      ml.setWorkerUrl("/maplibre-gl-worker.js");
      const center: [number, number] = value ? [value.lng, value.lat] : defaultCenter ? [defaultCenter[1], defaultCenter[0]] : [118, -2.5];
      try {
        map = new ml.Map({
          container: box.current,
          style: LIGHT_STYLE,
          center,
          zoom: value || defaultCenter ? 11 : 4.2,
          attributionControl: { compact: true },
        });
      } catch {
        setFailed(true);
        return;
      }
      mapRef.current = map;
      map.addControl(new ml.NavigationControl({ showCompass: false }), "bottom-right");
      map.on("error", () => { /* galat tile eksternal tidak perlu memutus alur formulir */ });
      map.on("click", (event) => {
        onChangeRef.current({ lat: Math.round(event.lngLat.lat * 1e6) / 1e6, lng: Math.round(event.lngLat.lng * 1e6) / 1e6 });
      });
      observer = new ResizeObserver(() => map?.resize());
      observer.observe(box.current);
      map.on("load", () => { if (!cancelled) setReady(true); });
    })();
    return () => {
      cancelled = true;
      observer?.disconnect();
      markerRef.current?.remove();
      markerRef.current = null;
      map?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- inisialisasi peta sekali
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    let alive = true;
    (async () => {
      const ml = await import("maplibre-gl");
      if (!alive || !map) return;
      if (!value) {
        markerRef.current?.remove();
        markerRef.current = null;
      } else {
        if (!markerRef.current) {
          const el = document.createElement("div");
          el.className = "eg-location-pin";
          el.innerHTML = '<svg viewBox="0 0 32 40" width="32" height="40" aria-hidden="true"><path d="M16 39s13-12.4 13-23A13 13 0 0 0 3 16c0 10.6 13 23 13 23Z" fill="#16A34A" stroke="#fff" stroke-width="2.5"/><circle cx="16" cy="16" r="5" fill="#fff"/></svg>';
          markerRef.current = new ml.Marker({ element: el, anchor: "bottom" }).setLngLat([value.lng, value.lat]).addTo(map);
        } else {
          markerRef.current.setLngLat([value.lng, value.lat]);
        }
      }
      const data = polygon
        ? { type: "Feature" as const, properties: {}, geometry: polygon }
        : { type: "FeatureCollection" as const, features: [] };
      const src = map.getSource("pick-area") as { setData?: (d: unknown) => void } | undefined;
      if (src?.setData) src.setData(data);
      else {
        map.addSource("pick-area", { type: "geojson", data });
        map.addLayer({ id: "pick-area-fill", type: "fill", source: "pick-area", paint: { "fill-color": "#16A34A", "fill-opacity": 0.18 } });
        map.addLayer({ id: "pick-area-line", type: "line", source: "pick-area", paint: { "line-color": "#16A34A", "line-width": 2 } });
      }
    })();
    return () => { alive = false; };
  }, [value, polygon, ready]);

  return (
    <div className={`relative overflow-hidden rounded-[20px] border border-edge bg-mint/40 ${className || "h-64"}`}>
      <div ref={box} className="absolute inset-0 h-full w-full" />
      {!ready && !failed && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center bg-mint/40 text-sm text-deep-2">
          <span className="inline-flex items-center gap-2"><MapPin className="size-4 text-leaf" aria-hidden /> Memuat peta…</span>
        </div>
      )}
      {failed && (
        <div className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-deep-2">
          <span className="inline-flex max-w-xs flex-col items-center gap-2"><MapPinOff className="size-6 text-mute" aria-hidden /> Peta tidak dapat ditampilkan di perangkat ini. Isi koordinat secara manual di bawah.</span>
        </div>
      )}
      {ready && !value && (
        <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-deep shadow-card">
          <span className="inline-flex items-center gap-1.5"><Crosshair className="size-3.5 text-leaf" aria-hidden /> Klik peta untuk memilih titik lokasi</span>
        </div>
      )}
    </div>
  );
}
