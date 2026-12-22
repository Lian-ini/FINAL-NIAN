"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Clock, MapPin, Navigation, Sprout } from "lucide-react";
import { PRIORITY } from "@/lib/domain/labels";
import type { TaskView, VerifierProfile } from "@/lib/domain/types";
import { dateTime } from "@/lib/format";
import { Badge } from "../ui/badge";
import { EmptyState } from "../ui/states";
import { SyncBar } from "../ui/offline";
import { UserName } from "../shell/user-name";

export const mapsUrl = (lat: number, lng: number) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;

export function TaskList({ tasks, verifier }: { tasks: TaskView[]; verifier: VerifierProfile }) {
  const [sort, setSort] = useState<"jarak" | "tenggat">("jarak");
  const list = useMemo(() => [...tasks].filter((t) => t.status !== "selesai").sort((a, b) => (sort === "jarak" ? a.distanceKm - b.distanceKm : Date.parse(a.deadline) - Date.parse(b.deadline))), [tasks, sort]);

  return (
    <div className="grid gap-5">
      <SyncBar />
      <div>
        <p className="text-deep-2">Senin, 21 Desember 2026</p>
        <h1 className="font-display text-3xl font-bold tracking-[-.03em] text-deep">{list.length} kunjungan hari ini</h1>
        <p className="mt-1 text-sm text-mute"><UserName fallback={verifier.name} /> · {verifier.region}</p>
      </div>

      <div className="flex rounded-full bg-white p-1 ring-1 ring-edge" role="group" aria-label="Urutkan">
        {(["jarak", "tenggat"] as const).map((s) => (
          <button key={s} type="button" aria-pressed={sort === s} onClick={() => setSort(s)} className={`min-h-11 flex-1 rounded-full text-base font-semibold transition ${sort === s ? "bg-leaf text-white" : "text-deep-2"}`}>
            {s === "jarak" ? "Terdekat" : "Tenggat terdekat"}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState icon={Sprout} title="Semua tugas selesai 🎉" text="Tidak ada kunjungan tersisa hari ini. Tugas baru akan muncul di sini." />
      ) : (
        <ul className="grid gap-4">
          {list.map((t, i) => {
            const p = t.program;
            return (
              <motion.li key={t.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="overflow-hidden rounded-[24px] border border-edge bg-white shadow-card">
                <div className="p-5">
                  <div className="flex flex-wrap items-center gap-2"><Badge tone={PRIORITY[t.priority].tone} icon={false}>{PRIORITY[t.priority].label}</Badge><span className="num text-sm font-semibold text-leaf-dark">{t.distanceKm.toLocaleString("id-ID")} km</span></div>
                  <h2 className="mt-3 font-display text-xl font-bold leading-snug text-deep">{t.title}</h2>
                  <ul className="mt-3 grid gap-1.5 text-base text-deep-2">
                    <li className="flex items-center gap-2"><Sprout className="size-5 shrink-0 text-leaf" aria-hidden /> {p.community}</li>
                    <li className="flex items-center gap-2"><MapPin className="size-5 shrink-0 text-leaf" aria-hidden /> {p.village}, {p.regency}</li>
                    <li className="flex items-center gap-2"><Clock className="size-5 shrink-0 text-leaf" aria-hidden /> Tenggat {dateTime(t.deadline)}</li>
                  </ul>
                </div>
                <div className="grid grid-cols-2 gap-2 border-t border-edge bg-tint/60 p-3">
                  <a href={mapsUrl(p.lat, p.lng)} target="_blank" rel="noreferrer" className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-edge bg-white font-semibold text-deep"><Navigation className="size-5 text-leaf" aria-hidden /> Mulai Navigasi</a>
                  <Link href={`/verifikator/verifikasi/${t.id}`} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-leaf font-semibold text-white shadow-cta active:scale-[.98]">Verifikasi <ArrowRight className="size-5" aria-hidden /></Link>
                </div>
              </motion.li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
