"use client";

import Link from "next/link";
import { useState } from "react";
import { Navigation, Route } from "lucide-react";
import type { LatLng, TaskView, VerifierProfile } from "@/lib/domain/types";
import { DemoMap } from "../ui/demo-map";

/** Peta lokasi tugas + rute yang disarankan (urut dari yang terdekat). */
export function RouteMap({ tasks, verifier }: { tasks: TaskView[]; verifier: VerifierProfile }) {
  const order = [...tasks].filter((t) => t.status !== "selesai").sort((a, b) => a.distanceKm - b.distanceKm);
  // Satu titik per lokasi program (dua tugas Bedono jadi satu pemberhentian).
  const stops = order.filter((t, i) => order.findIndex((x) => x.programId === t.programId) === i);
  const [sel, setSel] = useState<string | null>(stops[0]?.programId ?? null);
  const total = stops.reduce((a, t) => a + t.distanceKm, 0);
  const route: LatLng[] = [verifier.location, ...stops.map((t): LatLng => [t.program.lat, t.program.lng])];
  const gmaps = `https://www.google.com/maps/dir/${route.map(([a, b]) => `${a},${b}`).join("/")}`;

  return (
    <div className="grid gap-4">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-[-.03em] text-deep">Peta</h1>
        <p className="mt-1 flex items-center gap-1.5 text-deep-2"><Route className="size-5 text-leaf" aria-hidden /> Rute disarankan: {stops.length} lokasi · ±<span className="num">{Math.round(total)}</span> km</p>
      </div>
      <DemoMap
        points={stops.map((t) => ({ id: t.programId, lat: t.program.lat, lng: t.program.lng, label: t.program.community, tone: t.priority === "tinggi" ? "bad" : "warn" }))}
        selectedId={sel}
        onSelect={setSel}
        route={route}
        me={verifier.location}
        cooperative={false}
        className="h-[52vh] min-h-[320px]"
      />
      <ol className="grid gap-2">
        <li className="flex items-center gap-3 rounded-2xl bg-info-soft px-4 py-3 text-info-ink"><span className="grid size-8 place-items-center rounded-full bg-info text-sm font-bold text-white">●</span> Posisi Anda · Semarang</li>
        {stops.map((t, i) => {
          const p = t.program;
          const n = order.filter((x) => x.programId === t.programId).length;
          return (
            <li key={t.programId}>
              <button type="button" onClick={() => setSel(t.programId)} aria-pressed={sel === t.programId} className={`flex min-h-16 w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left ${sel === t.programId ? "border-leaf bg-mint/60" : "border-edge bg-white"}`}>
                <span className="num grid size-8 shrink-0 place-items-center rounded-full bg-leaf text-sm font-bold text-white">{i + 1}</span>
                <span className="min-w-0 flex-1"><span className="block font-semibold text-deep">{p.community}</span><span className="block text-sm text-deep-2">{p.regency} · {n} tugas · <span className="num">{t.distanceKm.toLocaleString("id-ID")}</span> km</span></span>
              </button>
            </li>
          );
        })}
      </ol>
      <a href={gmaps} target="_blank" rel="noreferrer" className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-leaf text-lg font-semibold text-white shadow-cta"><Navigation className="size-5" aria-hidden /> Buka rute di Google Maps</a>
      <Link href="/verifikator" className="text-center text-sm font-semibold text-leaf-dark">Lihat daftar tugas</Link>
    </div>
  );
}
