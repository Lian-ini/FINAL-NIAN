"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Map as MapLibreMap, NavigationControl, type GeoJSONSource, type MapMouseEvent } from "maplibre-gl";
import { area, booleanPointInPolygon, point } from "@turf/turf";
import type { Feature, FeatureCollection, Polygon } from "geojson";
import { getProposalsInViewport, searchProposalsByRadius, type ActionResult } from "@/actions/platform";

type ProposalFeature = Feature<Polygon, { id: string; title: string; climateCategory: string; totalBudget: string | number; estimatedCo2Ton: number; status: string; fieldUpdates?: { mediaUrl: string; caption: string; capturedAt: string }[]; funders?: string[] }>;
const initial: FeatureCollection<Polygon, ProposalFeature["properties"]> = { type: "FeatureCollection", features: [] };

export function ImpactMap({ initialData = initial, readOnly = false, showBudget = true, allowRadiusFilter = false }: { initialData?: FeatureCollection<Polygon, ProposalFeature["properties"]>; readOnly?: boolean; showBudget?: boolean; allowRadiusFilter?: boolean }) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibreMap | null>(null);
  const [mode, setMode] = useState<"DISCOVERY" | "LIVE_IMPACT">("DISCOVERY");
  const [drawing, setDrawing] = useState(false);
  const [drawnPoints, setDrawnPoints] = useState<[number, number][]>([]);
  const [selected, setSelected] = useState<ProposalFeature["properties"] | null>(null);
  const [hectares, setHectares] = useState<number | null>(null);
  const [radius, setRadius] = useState({ lat: -2.98, lng: 104.78, km: 50 });
  const [radiusMessage, setRadiusMessage] = useState("");

  async function filterRadius(): Promise<void> {
    const result = await searchProposalsByRadius({ lat: radius.lat, lng: radius.lng, radiusKm: radius.km, mode });
    if (!result.success) { setRadiusMessage(result.error); return; }
    const rows = result.data as Array<{ id: string; title: string; climateCategory: string; totalBudget: string | number; estimatedCo2Ton: number; status: string; polygonGeoJson: Polygon; fieldUpdates?: ProposalFeature["properties"]["fieldUpdates"]; funders?: string[] }>;
    const features: ProposalFeature[] = rows.map(({ polygonGeoJson, ...properties }) => ({ type: "Feature", geometry: polygonGeoJson, properties }));
    (map.current?.getSource("projects") as GeoJSONSource | undefined)?.setData({ type: "FeatureCollection", features });
    setRadiusMessage(`${features.length} proyek dalam radius ${radius.km} km.`);
  }

  useEffect(() => {
    if (!container.current || map.current) return;
    const instance = new MapLibreMap({ container: container.current, style: "https://demotiles.maplibre.org/style.json", center: [106.8, -2.2], zoom: 5 });
    map.current = instance;
    instance.addControl(new NavigationControl(), "top-right");
    instance.on("load", () => {
      instance.addSource("projects", { type: "geojson", data: initialData });
      instance.addSource("draft-area", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      instance.addLayer({ id: "project-fill", type: "fill", source: "projects", paint: { "fill-color": mode === "DISCOVERY" ? "#21845a" : "#76a740", "fill-opacity": 0.28 } });
      instance.addLayer({ id: "project-line", type: "line", source: "projects", paint: { "line-color": "#123d32", "line-width": 2 } });
      instance.addLayer({ id: "draft-fill", type: "fill", source: "draft-area", paint: { "fill-color": "#f0a63b", "fill-opacity": 0.22 } });
      instance.addLayer({ id: "draft-outline", type: "line", source: "draft-area", paint: { "line-color": "#b36b09", "line-width": 3, "line-dasharray": [2, 1] } });
      instance.on("click", "project-fill", (event) => {
        const feature = event.features?.[0];
        if (feature) setSelected(feature.properties as ProposalFeature["properties"]);
      });
      instance.on("mouseenter", "project-fill", () => { instance.getCanvas().style.cursor = "pointer"; });
      instance.on("mouseleave", "project-fill", () => { instance.getCanvas().style.cursor = ""; });
      const refresh = async (): Promise<void> => {
        const bounds = instance.getBounds();
        const result: ActionResult<unknown> = await getProposalsInViewport({ west: bounds.getWest(), south: bounds.getSouth(), east: bounds.getEast(), north: bounds.getNorth(), mode });
        if (!result.success) return;
        const rows = result.data as Array<{ id: string; title: string; climateCategory: string; totalBudget: string | number; estimatedCo2Ton: number; status: string; polygonGeoJson: Polygon; fieldUpdates?: ProposalFeature["properties"]["fieldUpdates"]; funders?: string[] }>;
        const features: ProposalFeature[] = rows.map(({ polygonGeoJson, ...properties }) => ({ type: "Feature", geometry: polygonGeoJson, properties }));
        const source = instance.getSource("projects") as GeoJSONSource | undefined;
        source?.setData({ type: "FeatureCollection", features });
      };
      if (!readOnly) {
        instance.on("moveend", () => { void refresh(); });
        void refresh();
      }
    });
    return () => { instance.remove(); map.current = null; };
  }, [initialData, mode, readOnly]);

  useEffect(() => {
    if (!map.current || !map.current.isStyleLoaded() || !drawing) return;
    const onClick = (event: MapMouseEvent) => {
      const current = [...drawnPoints, [event.lngLat.lng, event.lngLat.lat] as [number, number]];
      setDrawnPoints(current);
      if (current.length >= 3) {
        const ring = [...current, current[0]];
        const polygon: Feature<Polygon> = { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [ring] } };
        setHectares(Math.round(area(polygon) / 10000 * 100) / 100);
        const draftSource = map.current?.getSource("draft-area") as GeoJSONSource | undefined;
        draftSource?.setData({ type: "FeatureCollection", features: [polygon] });
      }
    };
    map.current.on("click", onClick);
    return () => { map.current?.off("click", onClick); };
  }, [drawing, drawnPoints]);

  const closeToPolygon = (coordinates: [number, number]): boolean => {
    if (drawnPoints.length < 3) return false;
    const ring = [...drawnPoints, drawnPoints[0]];
    const polygon: Feature<Polygon> = { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [ring] } };
    return booleanPointInPolygon(point(coordinates), polygon);
  };

  return <div className="relative overflow-hidden rounded-3xl border border-[#123d32]/15 bg-white shadow-sm"><div ref={container} className="h-[68vh] min-h-[480px] w-full" />
    <div className="absolute left-4 top-4 z-10 flex gap-1 rounded-2xl border border-white/70 bg-white/95 p-1 shadow-lg"><button onClick={() => setMode("DISCOVERY")} className={`rounded-xl px-3 py-2 text-xs font-bold ${mode === "DISCOVERY" ? "bg-[#123d32] text-white" : "text-[#53645a]"}`}>Discovery</button><button onClick={() => setMode("LIVE_IMPACT")} className={`rounded-xl px-3 py-2 text-xs font-bold ${mode === "LIVE_IMPACT" ? "bg-[#123d32] text-white" : "text-[#53645a]"}`}>Live Impact</button></div>
    <div className="absolute bottom-4 left-4 z-10 rounded-xl bg-white/95 p-3 shadow-lg"><button onClick={() => { const nextDrawing = !drawing; setDrawing(nextDrawing); setDrawnPoints([]); setHectares(null); if (!nextDrawing) (map.current?.getSource("draft-area") as GeoJSONSource | undefined)?.setData({ type: "FeatureCollection", features: [] }); }} className="rounded-lg bg-[#21845a] px-3 py-2 text-xs font-bold text-white">{drawing ? "Selesai menggambar" : "Gambar poligon"}</button>{drawing&&<p className="mt-2 text-[10px] text-[#718077]">Klik minimal tiga titik di peta.</p>}{hectares !== null && <p className="mt-2 text-xs font-bold text-[#123d32]">Luas estimasi: {hectares} ha</p>}</div>
    {drawnPoints.length > 0 && <span className="sr-only">{closeToPolygon(drawnPoints[0]) ? "Poligon valid" : "Tambah setidaknya tiga titik"}</span>}
    {allowRadiusFilter&&<aside className="absolute right-4 top-4 z-10 w-52 rounded-xl bg-white/95 p-3 shadow-lg"><p className="text-xs font-bold text-[#123d32]">Cari dekat site</p><div className="mt-2 grid grid-cols-2 gap-2"><input aria-label="Latitude" type="number" step="any" value={radius.lat} onChange={(event)=>setRadius({...radius,lat:Number(event.target.value)})} className="min-w-0 rounded-lg border p-2 text-[10px]"/><input aria-label="Longitude" type="number" step="any" value={radius.lng} onChange={(event)=>setRadius({...radius,lng:Number(event.target.value)})} className="min-w-0 rounded-lg border p-2 text-[10px]"/></div><label className="mt-2 grid gap-1 text-[10px] font-semibold">Radius km<input type="number" min="1" max="500" value={radius.km} onChange={(event)=>setRadius({...radius,km:Number(event.target.value)})} className="rounded-lg border p-2"/></label><button onClick={()=>void filterRadius()} className="mt-2 w-full rounded-lg bg-[#123d32] p-2 text-[10px] font-bold text-white">Cari radius</button>{radiusMessage&&<p className="mt-2 text-[9px] text-[#718077]">{radiusMessage}</p>}</aside>}
    {selected && <aside className="absolute right-4 top-16 z-10 max-h-[80%] w-[min(340px,calc(100%-2rem))] overflow-y-auto rounded-2xl border border-[#123d32]/10 bg-white p-5 shadow-xl"><button onClick={() => setSelected(null)} className="float-right text-sm text-[#718077]" aria-label="Tutup detail">✕</button><p className="text-[10px] font-extrabold uppercase tracking-widest text-[#21845a]">{selected.climateCategory.replaceAll("_", " ")}</p><h2 className="mt-2 text-lg font-bold text-[#123d32]">{selected.title}</h2>{showBudget&&<><p className="mt-4 text-xs text-[#718077]">Dana dibutuhkan</p><p className="font-bold">Rp {Number(selected.totalBudget).toLocaleString("id-ID")}</p></>}<p className="mt-3 text-xs text-[#718077]">Estimasi serapan</p><p className="font-bold">{selected.estimatedCo2Ton} ton CO₂e</p><p className="mt-4 rounded-lg bg-[#edf3e7] p-3 text-xs text-[#53645a]">Status proyek: {selected.status}</p>{selected.funders&&selected.funders.length>0&&<div className="mt-4"><p className="text-xs font-bold text-[#123d32]">Didanai oleh</p><div className="mt-2 flex flex-wrap gap-1">{selected.funders.map((funder)=><span key={funder} className="rounded-full bg-[#edf3e7] px-2 py-1 text-[10px]">{funder}</span>)}</div></div>}{selected.fieldUpdates&&selected.fieldUpdates.length>0&&<div className="mt-4"><p className="text-xs font-bold text-[#123d32]">Bukti lapangan</p><div className="mt-2 grid grid-cols-2 gap-2">{selected.fieldUpdates.map((update)=><a key={`${update.mediaUrl}-${update.capturedAt}`} href={update.mediaUrl} target="_blank" rel="noreferrer" className="overflow-hidden rounded-xl bg-[#f4f6f0]"><Image src={update.mediaUrl} alt={update.caption} width={160} height={80} className="h-20 w-full object-cover"/><span className="block p-2 text-[9px] leading-4">{update.caption}<br/>{new Date(update.capturedAt).toLocaleDateString("id-ID")}</span></a>)}</div></div>}</aside>}
  </div>;
}
