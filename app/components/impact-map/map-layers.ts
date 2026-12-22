import * as maplibregl from "maplibre-gl";
import type { ExpressionSpecification, FilterSpecification, GeoJSONSource, Map as MapLibreMap } from "maplibre-gl";
import { centroid } from "@turf/turf";
import type { Feature, FeatureCollection, Point, Polygon } from "geojson";
import { STAGE_COLOR_EXPRESSION, STAGE_META, type ProjectStage } from "@/lib/map/project-stage";
import type { ProjectFeature } from "@/lib/map/types";

// Turbopack tidak bisa menyajikan worker MapLibre dari chunk graph saat dev, jadi worker
// disalin ke public/maplibre-gl-worker.js (samakan dengan versi maplibre-gl terpasang).
maplibregl.setWorkerUrl("/maplibre-gl-worker.js");

// Basemap gelap gratis tanpa API key (CARTO Dark Matter).
export const BASE_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
export const INDONESIA_VIEW = { center: [117.5, -2.5] as [number, number], zoom: 3.8 };

export const SOURCE = { projects: "projects", pins: "project-pins", draft: "draft-area", risk: "risk-overlay" } as const;
export const LAYER = {
  fill: "project-fill",
  line: "project-line",
  glow: "project-glow",
  pins: "project-pins",
  labels: "project-labels",
  riskFill: "risk-fill",
  riskLine: "risk-line",
  draftFill: "draft-fill",
  draftLine: "draft-line",
} as const;

/** Layer yang ikut difilter (tahap & kategori) dan bisa diklik. */
export const PROJECT_LAYERS = [LAYER.fill, LAYER.glow, LAYER.line, LAYER.pins, LAYER.labels] as const;
export const CLICKABLE_LAYERS = [LAYER.fill, LAYER.pins, LAYER.labels] as const;

// Overlay demo: zona rawan abrasi / banjir rob di pesisir Sumatera Selatan.
const RISK_OVERLAY: FeatureCollection<Polygon> = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", properties: { name: "Zona rawan banjir rob — Pesisir Banyuasin" }, geometry: { type: "Polygon", coordinates: [[[104.7, -2.55], [104.95, -2.55], [104.95, -2.38], [104.7, -2.38], [104.7, -2.55]]] } },
    { type: "Feature", properties: { name: "Zona rawan banjir rob — Muara Palembang" }, geometry: { type: "Polygon", coordinates: [[[104.68, -2.52], [104.82, -2.52], [104.82, -2.44], [104.68, -2.44], [104.68, -2.52]]] } },
  ],
};

const EMPTY_COLLECTION: FeatureCollection = { type: "FeatureCollection", features: [] };

type PinProperties = { id: string; title: string; stage: ProjectStage; stageLabel: string };

/** Titik pusat tiap poligon agar proyek tetap terlihat (dan berlabel) saat zoom out. */
export function toPins(features: ProjectFeature[]): FeatureCollection<Point, PinProperties> {
  return {
    type: "FeatureCollection",
    features: features.map((feature) => ({
      type: "Feature",
      geometry: centroid(feature).geometry,
      properties: {
        id: feature.properties.id,
        title: feature.properties.title,
        stage: feature.properties.stage,
        stageLabel: STAGE_META[feature.properties.stage].label,
      },
    })),
  };
}

export function boundsOf(features: Feature<Polygon>[]): maplibregl.LngLatBounds | null {
  const bounds = new maplibregl.LngLatBounds();
  for (const feature of features) {
    for (const ring of feature.geometry.coordinates) {
      for (const [lng, lat] of ring) bounds.extend([lng, lat]);
    }
  }
  return bounds.isEmpty() ? null : bounds;
}

export function addMapLayers(map: MapLibreMap): void {
  map.addSource(SOURCE.projects, { type: "geojson", data: EMPTY_COLLECTION });
  map.addSource(SOURCE.pins, { type: "geojson", data: EMPTY_COLLECTION });
  map.addSource(SOURCE.draft, { type: "geojson", data: EMPTY_COLLECTION });
  map.addSource(SOURCE.risk, { type: "geojson", data: RISK_OVERLAY });

  const color = STAGE_COLOR_EXPRESSION as never;
  const hidden = { visibility: "none" as const };

  map.addLayer({ id: LAYER.riskFill, type: "fill", source: SOURCE.risk, layout: hidden, paint: { "fill-color": "#d9534f", "fill-opacity": 0.16 } });
  map.addLayer({ id: LAYER.riskLine, type: "line", source: SOURCE.risk, layout: hidden, paint: { "line-color": "#d9534f", "line-width": 1.5, "line-dasharray": [2, 1] } });
  map.addLayer({ id: LAYER.fill, type: "fill", source: SOURCE.projects, paint: { "fill-color": color, "fill-opacity": 0.28 } });
  map.addLayer({ id: LAYER.glow, type: "line", source: SOURCE.projects, paint: { "line-color": color, "line-width": 8, "line-blur": 6, "line-opacity": 0.45 } });
  map.addLayer({ id: LAYER.line, type: "line", source: SOURCE.projects, paint: { "line-color": color, "line-width": 2 } });
  map.addLayer({ id: LAYER.pins, type: "circle", source: SOURCE.pins, paint: { "circle-color": color, "circle-radius": 7, "circle-stroke-width": 2, "circle-stroke-color": "#060b09", "circle-blur": 0.1 } });
  map.addLayer({
    id: LAYER.labels,
    type: "symbol",
    source: SOURCE.pins,
    layout: {
      // Nama proyek + label tahap berwarna, mis. "Mangrove Banyuasin / BUTUH DANA".
      "text-field": ["format", ["get", "title"], {}, "\n", {}, ["upcase", ["get", "stageLabel"]], { "font-scale": 0.8, "text-color": color }],
      "text-font": ["Open Sans Bold"],
      "text-size": ["interpolate", ["linear"], ["zoom"], 4, 10, 10, 13],
      "text-anchor": "top",
      "text-offset": [0, 0.9],
      "text-max-width": 11,
      "text-optional": true,
    },
    paint: { "text-color": "#e9f3ed", "text-halo-color": "#060b09", "text-halo-width": 1.8 },
  });
  map.addLayer({ id: LAYER.draftFill, type: "fill", source: SOURCE.draft, paint: { "fill-color": "#c6f35c", "fill-opacity": 0.18 } });
  map.addLayer({ id: LAYER.draftLine, type: "line", source: SOURCE.draft, paint: { "line-color": "#c6f35c", "line-width": 3, "line-dasharray": [2, 1] } });
}

export function setSourceData(map: MapLibreMap, sourceId: string, data: FeatureCollection): void {
  (map.getSource(sourceId) as GeoJSONSource | undefined)?.setData(data);
}

export function setProjects(map: MapLibreMap, features: ProjectFeature[]): void {
  setSourceData(map, SOURCE.projects, { type: "FeatureCollection", features });
  setSourceData(map, SOURCE.pins, toPins(features));
}

export function buildProjectFilter(stages: ProjectStage[], category: string): FilterSpecification {
  const byStage = ["in", ["get", "stage"], ["literal", stages]];
  const byCategory = category === "ALL" ? true : ["==", ["get", "climateCategory"], category];
  return ["all", byStage, byCategory] as unknown as FilterSpecification;
}

export function highlightProject(map: MapLibreMap, id: string | null): void {
  const isSelected: ExpressionSpecification = ["==", ["get", "id"], id ?? ""];
  map.setPaintProperty(LAYER.line, "line-width", ["case", isSelected, 4, 2]);
  map.setPaintProperty(LAYER.fill, "fill-opacity", ["case", isSelected, 0.5, 0.3]);
  map.setPaintProperty(LAYER.pins, "circle-radius", ["case", isSelected, 10, 7]);
}

export function setRiskVisible(map: MapLibreMap, visible: boolean): void {
  for (const layer of [LAYER.riskFill, LAYER.riskLine]) {
    map.setLayoutProperty(layer, "visibility", visible ? "visible" : "none");
  }
}
