"use client";

import { useEffect, useRef, useState } from "react";
import type { LngLatBoundsLike, Map as MlMap, Marker } from "maplibre-gl";
import { MapPinOff } from "lucide-react";
import { SkeletonMap } from "./states";

export type MapPoint = { id: string; lat: number; lng: number; label: string; tone?: "ok" | "warn" | "bad" | "info" | "draft" };

const TONE_COLOR = { ok: "#16A34A", warn: "#F59E0B", bad: "#DC2626", info: "#0EA5E9", draft: "#94A3B8" };
const LIGHT_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
const INDONESIA: LngLatBoundsLike = [[94.5, -11.5], [141.5, 6.5]];

/** Batas tampilan yang memuat semua titik (+ rute). Satu titik → null (pakai center + zoom). */
function boundsOf(points: MapPoint[], route?: Array<[number, number]>, me?: [number, number] | null): LngLatBoundsLike | null {
  const coords = [...points.map((p): [number, number] => [p.lng, p.lat]), ...[...(route ?? []), ...(me ? [me] : [])].map(([la, ln]): [number, number] => [ln, la])];
  if (coords.length < 2) return null;
  const lngs = coords.map((c) => c[0]);
  const lats = coords.map((c) => c[1]);
  return [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]];
}

/**
 * Peta ringan bersama (MapLibre, dimuat lazy). Pin HTML yang bisa difokus keyboard,
 * opsional rute (verifikator) dan lingkaran radius (check-in).
 */
export function DemoMap({
  points, selectedId, onSelect, className = "h-[420px]", route, radius, me, interactive = true, initialZoom, cooperative = true,
}: {
  points: MapPoint[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  className?: string;
  route?: Array<[number, number]>; // [lat, lng]
  radius?: { lat: number; lng: number; meters: number };
  me?: [number, number] | null; // [lat, lng]
  interactive?: boolean;
  initialZoom?: number;
  /** true: geser dengan dua jari / Ctrl+scroll (peta di tengah halaman). false: peta utama layar, satu jari langsung menggeser. */
  cooperative?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MlMap | null>(null);
  const markers = useRef<Map<string, { marker: Marker; el: HTMLButtonElement }>>(new Map());
  const meMarker = useRef<Marker | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const onSelectRef = useRef(onSelect);
  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);
  // Kunci stabil supaya effect tidak jalan ulang tiap render saat prop dibuat inline.
  const pointsKey = points.map((p) => p.id).join("|");
  const routeKey = route?.map((c) => c.join(",")).join("|") ?? "";
  const radiusKey = radius ? `${radius.lat},${radius.lng},${radius.meters}` : "";
  const meKey = me ? me.join(",") : "";
  const view = useRef({ points, route, me, selectedId });
  useEffect(() => { view.current = { points, route, me, selectedId }; });

  /** Arahkan kamera ke semua titik. Dilewati selama kontainer belum punya ukuran (mis. tab tersembunyi). */
  const fitView = (m: MlMap, animate: boolean) => {
    const el = m.getContainer();
    if (!el.clientWidth || !el.clientHeight) return false;
    const { points: pts, route: rt, me: here } = view.current;
    const b = boundsOf(pts, rt, here);
    if (b) m.fitBounds(b, { padding: 56, maxZoom: 11, animate });
    else if (pts[0]) m.jumpTo({ center: [pts[0].lng, pts[0].lat], zoom: initialZoom ?? 12 });
    return true;
  };

  // Inisialisasi sekali
  useEffect(() => {
    let cancelled = false;
    let instance: MlMap | null = null;
    let observer: ResizeObserver | null = null;
    const pins = markers.current;
    (async () => {
      // Cek WebGL2 lebih dulu: MapLibre melempar galat async yang tidak bisa ditangkap try/catch.
      const gl = document.createElement("canvas").getContext("webgl2");
      if (!gl) { if (!cancelled) setFailed(true); return; }
      const ml = await import("maplibre-gl");
      if (cancelled || !box.current) return;
      ml.setWorkerUrl("/maplibre-gl-worker.js");
      const first = points[0];
      try {
      instance = new ml.Map({
        container: box.current,
        style: LIGHT_STYLE,
        ...(first && points.length === 1 ? { center: [first.lng, first.lat] as [number, number], zoom: initialZoom ?? 12 } : { bounds: INDONESIA }),
        attributionControl: { compact: true },
        interactive,
        cooperativeGestures: cooperative,
      });
      } catch {
        // Perangkat tanpa WebGL2: tampilkan daftar lokasi sebagai pengganti peta.
        setFailed(true);
        return;
      }
      map.current = instance;
      if (interactive) instance.addControl(new ml.NavigationControl({ showCompass: false }), "bottom-right");
      // Kontainer bisa berubah ukuran (tab peta/daftar, sidebar dilipat, grid responsif):
      // ukur ulang kanvas, dan arahkan kamera bila sebelumnya belum sempat (ukuran 0).
      let fitted = false;
      observer = new ResizeObserver(() => {
        if (!instance) return;
        instance.resize();
        if (!fitted && instance.loaded()) fitted = fitView(instance, false);
      });
      observer.observe(box.current);
      instance.on("load", () => {
        if (cancelled || !instance) return;
        fitted = fitView(instance, false);
        setReady(true);
      });
    })();
    return () => {
      cancelled = true;
      observer?.disconnect();
      pins.clear();
      instance?.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- peta dibuat sekali; data disinkronkan di effect lain
  }, []);

  // Sinkronkan pin
  useEffect(() => {
    if (!ready || !map.current) return;
    let alive = true;
    (async () => {
      const ml = await import("maplibre-gl");
      if (!alive || !map.current) return;
      const keep = new Set(points.map((p) => p.id));
      for (const [id, m] of markers.current) if (!keep.has(id)) { m.marker.remove(); markers.current.delete(id); }
      points.forEach((p, i) => {
        if (markers.current.has(p.id)) return;
        const el = document.createElement("button");
        el.type = "button";
        el.className = "eg-pin";
        el.style.setProperty("--pin", TONE_COLOR[p.tone ?? "ok"]);
        el.style.setProperty("--delay", `${i * 60}ms`);
        el.setAttribute("aria-label", p.label);
        el.setAttribute("data-active", String(p.id === view.current.selectedId));
        el.innerHTML = '<svg viewBox="0 0 32 40" width="30" height="38" aria-hidden="true"><path d="M16 39s13-12.4 13-23A13 13 0 0 0 3 16c0 10.6 13 23 13 23Z" fill="var(--pin)" stroke="#fff" stroke-width="2.5"/><circle cx="16" cy="16" r="5" fill="#fff"/></svg>';
        el.addEventListener("click", (e) => { e.stopPropagation(); onSelectRef.current?.(p.id); });
        const marker = new ml.Marker({ element: el, anchor: "bottom" }).setLngLat([p.lng, p.lat]).addTo(map.current!);
        markers.current.set(p.id, { marker, el });
      });
    })();
    return () => { alive = false; };
  }, [points, ready]);

  // Filter berubah → kamera mengikuti titik yang tersisa
  const fittedKey = useRef<string | null>(null);
  useEffect(() => {
    if (!ready || !map.current) return;
    const key = `${pointsKey}#${meKey}`;
    if (fittedKey.current === null) { fittedKey.current = key; return; } // sudah diarahkan saat load
    if (fittedKey.current === key) return;
    fittedKey.current = key;
    fitView(map.current, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fitView membaca titik terbaru lewat ref
  }, [pointsKey, meKey, ready]);

  // Pin terpilih: tandai, dan geser kamera hanya saat pilihan BERUBAH (bukan saat render ulang
  // atau pilihan awal), supaya peta tidak menarik balik ketika pengguna sedang menggeser.
  const shownSelection = useRef(selectedId);
  useEffect(() => {
    for (const [id, m] of markers.current) m.el.setAttribute("data-active", String(id === selectedId));
    if (!ready || !map.current || shownSelection.current === selectedId) return;
    shownSelection.current = selectedId;
    const p = view.current.points.find((x) => x.id === selectedId);
    if (p) map.current.easeTo({ center: [p.lng, p.lat], zoom: Math.max(map.current.getZoom(), 9), duration: 600 });
  }, [selectedId, ready, pointsKey]);

  // Rute & radius
  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    const set = (id: string, data: GeoJSON.Feature | GeoJSON.FeatureCollection, layer: Parameters<MlMap["addLayer"]>[0]) => {
      const src = m.getSource(id) as { setData?: (d: unknown) => void } | undefined;
      if (src?.setData) src.setData(data);
      else { m.addSource(id, { type: "geojson", data }); m.addLayer(layer); }
    };
    if (!route?.length && m.getLayer("eg-route")) { m.removeLayer("eg-route"); m.removeSource("eg-route"); }
    if (route?.length) {
      set("eg-route", { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: route.map(([la, ln]) => [ln, la]) } },
        { id: "eg-route", type: "line", source: "eg-route", paint: { "line-color": "#16A34A", "line-width": 4, "line-dasharray": [1.5, 1.5], "line-opacity": 0.85 }, layout: { "line-cap": "round" } });
    }
    if (radius) {
      const ring: number[][] = [];
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const dLat = (radius.meters / 111_320) * Math.sin(a);
        const dLng = (radius.meters / (111_320 * Math.cos((radius.lat * Math.PI) / 180))) * Math.cos(a);
        ring.push([radius.lng + dLng, radius.lat + dLat]);
      }
      const poly: GeoJSON.Feature = { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [ring] } };
      set("eg-radius", poly, { id: "eg-radius", type: "fill", source: "eg-radius", paint: { "fill-color": "#16A34A", "fill-opacity": 0.12 } });
      if (!m.getLayer("eg-radius-line")) m.addLayer({ id: "eg-radius-line", type: "line", source: "eg-radius", paint: { "line-color": "#16A34A", "line-width": 2, "line-dasharray": [2, 2] } });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dibandingkan lewat kunci nilai, bukan identitas objek
  }, [routeKey, radiusKey, ready]);

  // Posisi saya (titik biru)
  useEffect(() => {
    if (!ready || !map.current) return;
    let alive = true;
    (async () => {
      const ml = await import("maplibre-gl");
      if (!alive || !map.current) return;
      meMarker.current?.remove();
      if (!me) return;
      const el = document.createElement("div");
      el.className = "eg-me";
      el.setAttribute("aria-label", "Posisi Anda");
      meMarker.current = new ml.Marker({ element: el }).setLngLat([me[1], me[0]]).addTo(map.current);
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dibandingkan lewat kunci nilai
  }, [meKey, ready]);

  return (
    <div className={`relative overflow-hidden rounded-[20px] border border-edge bg-tint ${className}`}>
      {/* MapLibre menimpa `position` kontainer jadi relative (CSS-nya di luar layer Tailwind),
          jadi ukuran diberikan lewat width/height eksplisit, bukan inset. */}
      <div ref={box} className="absolute inset-0 h-full w-full" />
      {!ready && !failed && <div className="absolute inset-0"><SkeletonMap className="size-full rounded-none border-0" /></div>}
      {failed && (
        <div className="absolute inset-0 overflow-y-auto p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-deep"><MapPinOff className="size-4 text-mute" aria-hidden /> Peta tidak bisa ditampilkan di perangkat ini</p>
          <ul className="mt-3 grid gap-2">
            {points.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => onSelect?.(p.id)} className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm ${p.id === selectedId ? "border-leaf bg-mint" : "border-edge bg-white"}`}>
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: TONE_COLOR[p.tone ?? "ok"] }} />
                  <span className="min-w-0 flex-1 truncate text-deep">{p.label}</span>
                  <span className="num shrink-0 font-mono text-xs text-mute">{p.lat.toFixed(2)}, {p.lng.toFixed(2)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
