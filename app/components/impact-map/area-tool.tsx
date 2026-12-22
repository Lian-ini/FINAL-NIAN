"use client";

import { useEffect, useMemo, useState, type RefObject } from "react";
import type { Map as MapLibreMap, MapMouseEvent } from "maplibre-gl";
import { area } from "@turf/turf";
import type { Feature, Polygon } from "geojson";
import { SOURCE, setSourceData } from "./map-layers";

type Point = [number, number];

function toPolygon(points: Point[]): Feature<Polygon> | null {
  if (points.length < 3) return null;
  return { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [[...points, points[0]]] } };
}

/** Alat gambar poligon untuk memperkirakan luas area kerja (hektar). */
export function AreaTool({ mapRef, ready, onDrawingChange }: { mapRef: RefObject<MapLibreMap | null>; ready: boolean; onDrawingChange: (drawing: boolean) => void }) {
  const [drawing, setDrawing] = useState(false);
  const [points, setPoints] = useState<Point[]>([]);
  const polygon = useMemo(() => toPolygon(points), [points]);
  const hectares = polygon ? Math.round((area(polygon) / 10_000) * 100) / 100 : null;

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !drawing) return;
    const addPoint = (event: MapMouseEvent) => setPoints((current) => [...current, [event.lngLat.lng, event.lngLat.lat]]);
    map.on("click", addPoint);
    map.getCanvas().style.cursor = "crosshair";
    return () => {
      map.off("click", addPoint);
      map.getCanvas().style.cursor = "";
    };
  }, [mapRef, ready, drawing]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    setSourceData(map, SOURCE.draft, { type: "FeatureCollection", features: polygon ? [polygon] : [] });
  }, [mapRef, ready, polygon]);

  const toggle = () => {
    const next = !drawing;
    setDrawing(next);
    onDrawingChange(next);
    setPoints([]);
  };

  return (
    <div className="absolute bottom-3 left-3 z-10 max-w-[220px] rounded-xl bg-surface/95 p-2.5 shadow-lg">
      <button type="button" onClick={toggle} className="rounded-lg bg-neon px-3 py-2 text-xs font-bold text-on-accent">
        {drawing ? "Selesai menggambar" : "Ukur luas area"}
      </button>
      {drawing && hectares === null && <p className="mt-2 text-[11px] text-muted">Klik minimal tiga titik di peta.</p>}
      {hectares !== null && <p className="mt-2 text-xs font-bold text-ink">Luas estimasi: {hectares.toLocaleString("id-ID")} ha</p>}
    </div>
  );
}
