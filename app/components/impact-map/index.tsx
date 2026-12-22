"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import type { MapLayerMouseEvent } from "maplibre-gl";
import { PROJECT_STAGES, type ProjectStage } from "@/lib/map/project-stage";
import type { ProjectCollection, ProjectFeature } from "@/lib/map/types";
import { AreaTool } from "./area-tool";
import { BASE_STYLE, CLICKABLE_LAYERS, INDONESIA_VIEW, PROJECT_LAYERS, addMapLayers, boundsOf, buildProjectFilter, highlightProject, setProjects, setRiskVisible } from "./map-layers";
import { MapToolbar } from "./map-toolbar";
import { ProjectDetail } from "./project-detail";
import { ProjectList } from "./project-list";
import { RadiusSearch } from "./radius-search";

export type { ProjectCollection, ProjectFeature, ProjectProperties } from "@/lib/map/types";

type Props = {
  initialData: ProjectCollection;
  /** Sembunyikan alat interaktif (ukur luas). Dipakai widget embed. */
  readOnly?: boolean;
  allowRadiusFilter?: boolean;
};

function fitToFeatures(map: maplibregl.Map, features: ProjectFeature[], animate = true): void {
  const bounds = boundsOf(features);
  if (bounds) map.fitBounds(bounds, { padding: 60, maxZoom: 11, animate });
}

export function ImpactMap({ initialData, readOnly = false, allowRadiusFilter = false }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const drawingRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [features, setFeatures] = useState<ProjectFeature[]>(initialData.features);
  const [activeStages, setActiveStages] = useState<ProjectStage[]>([...PROJECT_STAGES]);
  const [category, setCategory] = useState("ALL");
  const [showRisk, setShowRisk] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const visibleProjects = useMemo(
    () => features.map((feature) => feature.properties).filter((project) => activeStages.includes(project.stage) && (category === "ALL" || project.climateCategory === category)),
    [features, activeStages, category],
  );

  const stageCounts = useMemo(() => {
    const counts = Object.fromEntries(PROJECT_STAGES.map((stage) => [stage, 0])) as Record<ProjectStage, number>;
    for (const feature of features) counts[feature.properties.stage] += 1;
    return counts;
  }, [features]);

  const selected = features.find((feature) => feature.properties.id === selectedId)?.properties ?? null;

  // Inisialisasi peta sekali saja; data & filter disinkronkan lewat effect di bawah.
  useEffect(() => {
    if (!containerRef.current) return;
    const map = new maplibregl.Map({ container: containerRef.current, style: BASE_STYLE, ...INDONESIA_VIEW, attributionControl: { compact: true } });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");

    // Properti bersarang (array) diserialisasi MapLibre saat diklik, jadi cukup ambil `id`
    // lalu cari data lengkapnya di state.
    const select = (event: MapLayerMouseEvent) => {
      if (drawingRef.current) return;
      const id = event.features?.[0]?.properties?.id;
      if (typeof id === "string") setSelectedId(id);
    };
    const pointer = () => { map.getCanvas().style.cursor = drawingRef.current ? "crosshair" : "pointer"; };
    const reset = () => { map.getCanvas().style.cursor = drawingRef.current ? "crosshair" : ""; };

    map.on("load", () => {
      addMapLayers(map);
      for (const layer of CLICKABLE_LAYERS) {
        map.on("click", layer, select);
        map.on("mouseenter", layer, pointer);
        map.on("mouseleave", layer, reset);
      }
      setReady(true);
    });

    return () => {
      setReady(false);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    setProjects(map, features);
    fitToFeatures(map, features);
  }, [ready, features]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const filter = buildProjectFilter(activeStages, category);
    for (const layer of PROJECT_LAYERS) map.setFilter(layer, filter);
  }, [ready, activeStages, category]);

  useEffect(() => {
    if (ready && mapRef.current) highlightProject(mapRef.current, selectedId);
  }, [ready, selectedId]);

  useEffect(() => {
    if (ready && mapRef.current) setRiskVisible(mapRef.current, showRisk);
  }, [ready, showRisk]);

  const focusProject = useCallback((id: string) => {
    setSelectedId(id);
    const feature = features.find((item) => item.properties.id === id);
    if (feature && mapRef.current) fitToFeatures(mapRef.current, [feature]);
    containerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [features]);

  const toggleStage = (stage: ProjectStage) =>
    setActiveStages((current) => (current.includes(stage) ? current.filter((item) => item !== stage) : [...current, stage]));

  return (
    <div className="grid gap-4 lg:h-[calc(100vh-11rem)] lg:min-h-[620px] lg:grid-cols-[minmax(0,1fr)_340px]">
      <section className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
        <MapToolbar
          stageCounts={stageCounts}
          activeStages={activeStages}
          onToggleStage={toggleStage}
          category={category}
          onCategoryChange={setCategory}
          showRisk={showRisk}
          onToggleRisk={() => setShowRisk((value) => !value)}
        />
        <div className="relative h-[60vh] min-h-[360px] lg:h-auto lg:flex-1">
          <div ref={containerRef} className="h-full w-full" />
          {!readOnly && <AreaTool mapRef={mapRef} ready={ready} onDrawingChange={(drawing) => { drawingRef.current = drawing; }} />}
          {selected && <ProjectDetail project={selected} onClose={() => setSelectedId(null)} />}
        </div>
      </section>

      <div className="flex min-h-0 min-w-0 flex-col gap-4">
        {allowRadiusFilter && <RadiusSearch onResults={setFeatures} onReset={() => setFeatures(initialData.features)} />}
        <ProjectList projects={visibleProjects} selectedId={selectedId} onSelect={focusProject} />
      </div>
    </div>
  );
}
