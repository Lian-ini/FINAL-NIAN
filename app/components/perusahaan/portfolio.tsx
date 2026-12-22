"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LayoutGrid, MapPin, Rows3 } from "lucide-react";
import { SECTORS, SECTOR_KEYS, STATUS_LABEL } from "@/lib/domain/labels";
import type { Program, ProgramStatus, Sector } from "@/lib/domain/types";
import { idrShort, relTime } from "@/lib/format";
import { StatusBadge } from "../ui/badge";
import { Select } from "../ui/inputs";
import { ProgressBar } from "../ui/progress";
import { EmptyState, NoResults } from "../ui/states";
import { CrossFade } from "../ui/transition";
import { ButtonLink } from "../ui/button";
import { SectorPhoto, SectorTag } from "../domain/sector";

export function Portfolio({ programs: mine }: { programs: Program[] }) {
  const provinces = useMemo(() => Array.from(new Set(mine.map((p) => p.province))).sort(), [mine]);
  const [view, setView] = useState<"kartu" | "tabel">("kartu");
  const [sector, setSector] = useState<Sector | "semua">("semua");
  const [province, setProvince] = useState("semua");
  const [status, setStatus] = useState<ProgramStatus | "semua">("semua");

  const list = useMemo(() => mine.filter((p) => (sector === "semua" || p.sector === sector) && (province === "semua" || p.province === province) && (status === "semua" || p.status === status)), [mine, sector, province, status]);
  const reset = () => { setSector("semua"); setProvince("semua"); setStatus("semua"); };

  if (mine.length === 0) {
    return <EmptyState title="Belum ada program yang didanai" text="Mulai dengan menemukan inisiatif yang cocok dengan fokus CSR Anda." action={<ButtonLink href="/perusahaan/temukan">Temukan inisiatif</ButtonLink>} />;
  }

  return (
    <div>
      <div className="flex flex-col gap-3 rounded-[20px] border border-edge bg-white p-3 sm:flex-row sm:items-center">
        <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-3">
          <Select aria-label="Sektor" value={sector} onChange={(e) => setSector(e.target.value as Sector | "semua")}><option value="semua">Semua sektor</option>{SECTOR_KEYS.map((s) => <option key={s} value={s}>{SECTORS[s].label}</option>)}</Select>
          <Select aria-label="Wilayah" value={province} onChange={(e) => setProvince(e.target.value)}><option value="semua">Semua wilayah</option>{provinces.map((p) => <option key={p}>{p}</option>)}</Select>
          <Select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value as ProgramStatus | "semua")}><option value="semua">Semua status</option>{(Object.keys(STATUS_LABEL) as ProgramStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</Select>
        </div>
        <div className="flex shrink-0 rounded-full bg-tint p-1" role="group" aria-label="Tampilan">
          {([["kartu", LayoutGrid, "Kartu"], ["tabel", Rows3, "Tabel"]] as const).map(([v, Icon, l]) => (
            <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v} className={`inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${view === v ? "bg-white text-deep shadow-card" : "text-mute"}`}><Icon className="size-4" aria-hidden /> {l}</button>
          ))}
        </div>
      </div>
      <p className="num mt-4 text-sm text-mute"><strong className="text-deep">{list.length}</strong> dari {mine.length} program</p>

      <CrossFade id={`${view}-${list.length}`} className="mt-4">
        {list.length === 0 ? <NoResults onReset={reset} /> : view === "kartu" ? (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((p) => (
              <li key={p.id}>
                <Link href={`/perusahaan/portofolio/${p.id}`} className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-edge bg-white transition hover:-translate-y-1 hover:shadow-card">
                  <div className="relative">
                    <SectorPhoto sector={p.sector} src={p.photo} alt="" sizes="400px" className="aspect-[16/9]" />
                    <StatusBadge status={p.status} className="absolute left-3 top-3 shadow-card" />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <SectorTag sector={p.sector} className="self-start" />
                    <h3 className="mt-3 font-display text-lg font-bold leading-snug text-deep group-hover:text-leaf-dark">{p.title}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-deep-2"><MapPin className="size-4 text-leaf" aria-hidden /> {p.community} · {p.regency}</p>
                    <div className="mt-auto pt-5">
                      <div className="flex justify-between text-sm"><span className="text-mute">Progres</span><span className="num font-semibold text-deep">{p.progress}%</span></div>
                      <div className="mt-1.5"><ProgressBar value={p.progress} tone={p.status === "perlu-perhatian" ? "warn" : "leaf"} label={`Progres ${p.title}`} /></div>
                      <div className="num mt-3 flex justify-between text-xs text-mute"><span>{idrShort(p.disbursed)} dari {idrShort(p.budget)}</span><span>{relTime(p.lastActivityAt)}</span></div>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="overflow-x-auto rounded-[20px] border border-edge bg-white">
            <table className="w-full min-w-[820px] text-left text-sm">
              <caption className="sr-only">Daftar program dalam portofolio</caption>
              <thead className="bg-tint text-xs uppercase tracking-wider text-mute">
                <tr>{["Program", "Sektor", "Wilayah", "Anggaran", "Tersalurkan", "Progres", "Status"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.id} className="border-t border-edge hover:bg-tint/50">
                    <td className="px-4 py-3"><Link href={`/perusahaan/portofolio/${p.id}`} className="font-semibold text-deep hover:text-leaf-dark">{p.title}</Link><p className="text-xs text-mute">{p.community}</p></td>
                    <td className="px-4 py-3"><SectorTag sector={p.sector} /></td>
                    <td className="px-4 py-3 text-deep-2">{p.regency}</td>
                    <td className="num px-4 py-3 text-deep">{idrShort(p.budget)}</td>
                    <td className="num px-4 py-3 text-deep">{idrShort(p.disbursed)}</td>
                    <td className="px-4 py-3"><div className="flex w-36 items-center gap-2"><ProgressBar value={p.progress} size="sm" tone={p.status === "perlu-perhatian" ? "warn" : "leaf"} label={`Progres ${p.title}`} /><span className="num w-9 text-right text-xs font-semibold">{p.progress}%</span></div></td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CrossFade>
    </div>
  );
}
