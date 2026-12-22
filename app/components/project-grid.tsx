"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

export type LandingProject = {
  id: string;
  title: string;
  summary: string;
  category: string;
  status: string;
  location: string;
  coverImage: string;
  budget: string;
  fundedAmount: string;
  co2: number;
  areaHectares: number;
  orgName: string;
  orgSlug: string;
};

const CATEGORY_LABELS: Record<string, string> = {
  MANGROVE_BLUE_CARBON: "Mangrove & Blue Carbon",
  REFORESTATION: "Reforestasi & Hutan",
  RENEWABLE_ENERGY: "Energi Terbarukan",
  WASTE_CIRCULAR: "Sampah & Sirkular",
  WATER_CONSERVATION: "Konservasi Air",
};

const STATUS_STYLES: Record<string, { label: string; classes: string; dot: string }> = {
  PUBLISHED: { label: "Butuh dana", classes: "bg-canvas/70 text-amber-700 ring-1 ring-amber-400/40", dot: "bg-amber-500" },
  FUNDED: { label: "Sedang berjalan", classes: "bg-canvas/70 text-emerald-700 ring-1 ring-emerald-400/40", dot: "bg-emerald-500" },
  COMPLETED: { label: "Selesai", classes: "bg-canvas/70 text-blue-300 ring-1 ring-blue-400/40", dot: "bg-blue-500" },
};

const idr = (value: string) => `Rp ${Number(value).toLocaleString("id-ID")}`;

export function ProjectGrid({ projects }: { projects: LandingProject[] }) {
  const categories = useMemo(() => [...new Set(projects.map((p) => p.category))], [projects]);
  const [active, setActive] = useState<string>("ALL");
  const visible = active === "ALL" ? projects : projects.filter((p) => p.category === active);

  return (
    <div>
      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter kategori proyek">
        <button
          onClick={() => setActive("ALL")}
          className={`rounded-full px-4 py-2 text-xs font-bold transition ${active === "ALL" ? "bg-neon text-on-accent shadow-glow" : "border border-line bg-surface text-ink-2 hover:border-neon"}`}
        >
          Semua ({projects.length})
        </button>
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setActive(category)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${active === category ? "bg-neon text-on-accent shadow-glow" : "border border-line bg-surface text-ink-2 hover:border-neon"}`}
          >
            {CATEGORY_LABELS[category] ?? category.replaceAll("_", " ")} ({projects.filter((p) => p.category === category).length})
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p) => {
          const status = STATUS_STYLES[p.status] ?? STATUS_STYLES.PUBLISHED;
          const fundedPct = p.budget ? Math.min(100, Math.round((Number(p.fundedAmount) / Number(p.budget)) * 100)) : 0;
          return (
            <article key={p.id} className="group flex flex-col overflow-hidden rounded-[24px] border border-line bg-surface transition duration-300 hover:-translate-y-1.5 hover:border-neon/40 hover:shadow-glow">
              <div className="relative h-52 overflow-hidden">
                <Image src={p.coverImage} alt={p.title} fill sizes="(max-width: 1024px) 100vw, 33vw" className="object-cover saturate-[.85] transition duration-700 group-hover:scale-105 group-hover:saturate-100" /><div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />
                <span className={`absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-extrabold backdrop-blur ${status.classes}`}>
                  <span className={`size-1.5 rounded-full ${status.dot}`} />{status.label}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-neon">{CATEGORY_LABELS[p.category] ?? p.category.replaceAll("_", " ")}</span>
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-muted"><MapPin className="size-3" />{p.location || "Indonesia"}</span>
                </div>
                <h3 className="mt-3 text-lg font-bold leading-snug tracking-[-.02em] text-ink">{p.title}</h3>
                <p className="mt-1 text-[11px] font-bold text-muted">{p.orgName}</p>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">{p.summary}</p>
                <div className="mb-5 mt-4">
                  <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full rounded-full bg-neon transition-all" style={{ width: `${fundedPct}%` }} />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[10px] font-bold text-muted">
                    <span>Terkomitmen {idr(p.fundedAmount)}</span><span>{fundedPct}%</span>
                  </div>
                </div>
                <div className="mt-auto flex items-end justify-between border-t border-line pt-4 [margin-top:auto]">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-muted">Target dana · {p.areaHectares} ha · {p.co2} t CO₂e</p>
                    <p className="mt-1 font-mono text-sm font-extrabold text-ink">{idr(p.budget)}</p>
                  </div>
                  <span className="flex items-center gap-1.5">
                    <Link href="/map" className="rounded-full border border-line px-3 py-2 text-[11px] font-bold text-ink transition hover:border-neon hover:text-neon">Di peta</Link>
                    <Link href={`/organizations/${p.orgSlug}`} aria-label={`Lihat ${p.title}`} className="grid size-9 place-items-center rounded-full bg-surface-2 text-ink transition group-hover:bg-neon group-hover:text-on-accent"><ArrowRight className="size-4" /></Link>
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {!visible.length && <p className="mt-8 rounded-2xl bg-surface p-6 text-center text-sm text-muted">Belum ada proyek pada kategori ini.</p>}
    </div>
  );
}
