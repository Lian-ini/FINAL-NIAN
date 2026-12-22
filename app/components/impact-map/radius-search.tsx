"use client";

import { useState, useTransition } from "react";
import { searchProposalsByRadius } from "@/actions/platform";
import { toProjectFeature, type ProjectRow } from "@/lib/map/build-features";
import type { ProjectFeature } from "@/lib/map/types";

type Props = {
  onResults: (features: ProjectFeature[]) => void;
  onReset: () => void;
};

/** Pencarian proyek di sekitar lokasi operasional perusahaan (khusus COMPANY_PIC). */
export function RadiusSearch({ onResults, onReset }: Props) {
  const [query, setQuery] = useState({ lat: -2.98, lng: 104.78, km: 50 });
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const search = () =>
    startTransition(async () => {
      const result = await searchProposalsByRadius({ lat: query.lat, lng: query.lng, radiusKm: query.km });
      if (!result.success) {
        setMessage(result.error);
        return;
      }
      const features = (result.data as ProjectRow[]).flatMap((row) => toProjectFeature(row) ?? []);
      onResults(features);
      setMessage(`${features.length} proyek dalam radius ${query.km} km.`);
    });

  const reset = () => {
    setMessage("");
    onReset();
  };

  const field = "min-w-0 rounded-lg border border-line p-2 text-xs";

  return (
    <details className="group rounded-3xl border border-line bg-surface p-4 shadow-sm">
      <summary className="cursor-pointer list-none text-sm font-bold text-ink">
        Cari dekat site operasional <span className="text-muted group-open:hidden">+</span>
      </summary>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <label className="grid gap-1 text-[10px] font-semibold text-ink-2">Lat<input type="number" step="any" value={query.lat} onChange={(event) => setQuery({ ...query, lat: Number(event.target.value) })} className={field} /></label>
        <label className="grid gap-1 text-[10px] font-semibold text-ink-2">Lng<input type="number" step="any" value={query.lng} onChange={(event) => setQuery({ ...query, lng: Number(event.target.value) })} className={field} /></label>
        <label className="grid gap-1 text-[10px] font-semibold text-ink-2">Km<input type="number" min={1} max={500} value={query.km} onChange={(event) => setQuery({ ...query, km: Number(event.target.value) })} className={field} /></label>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={search} disabled={pending} className="rounded-lg border border-neon/30 bg-neon/10 hover:bg-neon/20 transition p-2 text-xs font-bold text-neon disabled:opacity-60">{pending ? "Mencari…" : "Cari radius"}</button>
        <button type="button" onClick={reset} className="rounded-lg border border-line p-2 text-xs font-bold text-ink">Tampilkan semua</button>
      </div>
      {message && <p className="mt-2 text-[11px] text-muted">{message}</p>}
    </details>
  );
}
