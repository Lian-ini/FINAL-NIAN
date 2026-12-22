"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, List, Map as MapIcon, MapPin, SlidersHorizontal, X } from "lucide-react";
import { SECTORS, SECTOR_KEYS } from "@/lib/domain/labels";
import type { ActivityView, FeedItem, Program, ProgramStatus, Sector, VerifyStatus } from "@/lib/domain/types";
import { DEMO_NOW, dateShort, relTime } from "@/lib/format";
import { Chip, Illustrative, StatusBadge } from "../ui/badge";
import { DemoMap, type MapPoint } from "../ui/demo-map";
import { ProgressBar } from "../ui/progress";
import { NoResults } from "../ui/states";
import { Select } from "../ui/inputs";
import { ActivityCard } from "./activity-card";
import { LiveFeed } from "./live-feed";
import { SECTOR_ICON, SectorPhoto, SectorTag } from "./sector";

export const PROGRAM_TONE: Record<ProgramStatus, MapPoint["tone"]> = { berjalan: "ok", "perlu-perhatian": "warn", menunggu: "info", selesai: "draft" };
const ACTIVITY_TONE: Record<VerifyStatus, MapPoint["tone"]> = { terverifikasi: "ok", ditinjau: "warn", "perlu-perbaikan": "bad", dilaporkan: "info" };

function SectorFilter({ value, onChange }: { value: Sector | "semua"; onChange: (v: Sector | "semua") => void }) {
  return (
    <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter sektor">
      <Chip active={value === "semua"} onClick={() => onChange("semua")}>Semua</Chip>
      {SECTOR_KEYS.map((s) => (
        <Chip key={s} active={value === s} onClick={() => onChange(s)} icon={SECTOR_ICON[s]}>{SECTORS[s].short}</Chip>
      ))}
    </div>
  );
}

/** Kartu pratinjau saat pin program diklik. */
export function ProgramPreview({ program: p, latestActivityId, onClose }: { program: Program; latestActivityId?: string; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      className="absolute inset-x-3 bottom-3 z-10 flex gap-3 rounded-2xl border border-edge bg-white p-3 shadow-float sm:left-auto sm:w-[360px]"
    >
      <SectorPhoto sector={p.sector} src={p.photo} alt={p.title} sizes="96px" className="size-24 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <SectorTag sector={p.sector} />
          <button type="button" onClick={onClose} aria-label="Tutup pratinjau" className="-mr-1 -mt-1 grid size-9 place-items-center rounded-full text-mute hover:bg-tint"><X className="size-4" aria-hidden /></button>
        </div>
        <p className="mt-1 truncate font-display font-bold text-deep">{p.community}</p>
        <p className="truncate text-xs text-mute">{p.regency}, {p.province}</p>
        <div className="mt-2 flex items-center gap-2">
          <ProgressBar value={p.progress} size="sm" label={`Progres ${p.title}`} />
          <span className="num text-xs font-bold text-leaf-dark">{p.progress}%</span>
        </div>
        <p className="mt-1.5 line-clamp-1 text-xs text-deep-2">{p.lastActivity} · {relTime(p.lastActivityAt)}</p>
        {latestActivityId && <Link href={`/kegiatan/${latestActivityId}`} className="mt-1 inline-flex min-h-8 items-center gap-1 text-xs font-semibold text-leaf-dark hover:underline">Lihat kegiatan <ArrowUpRight className="size-3.5" aria-hidden /></Link>}
      </div>
    </motion.div>
  );
}

/* ── Section landing "Kegiatan di lapangan" ───────────────────────── */

/** Kegiatan terbaru per program (data sudah urut terbaru dulu). */
const latestByProgram = (activities: ActivityView[]) => {
  const m = new Map<string, string>();
  for (const a of activities) if (!m.has(a.programId)) m.set(a.programId, a.id);
  return m;
};

const inSector = (sector: Sector | "semua") => (x: { sector: Sector }) => sector === "semua" || x.sector === sector;

type SectionData = { programs: Program[]; activities: ActivityView[]; feed: FeedItem[] };

export function ActivitySection({ programs: allPrograms, activities: allActivities, feed: allFeed }: SectionData) {
  const [sector, setSector] = useState<Sector | "semua">("semua");
  const [selected, setSelected] = useState<string | null>(null);
  const programs = useMemo(() => allPrograms.filter(inSector(sector)), [allPrograms, sector]);
  const activities = useMemo(() => allActivities.filter((a) => inSector(sector)(a.program)), [allActivities, sector]);
  const feed = useMemo(() => allFeed.filter(inSector(sector)), [allFeed, sector]);
  const latest = useMemo(() => latestByProgram(allActivities), [allActivities]);
  const points = useMemo(() => programs.map((p) => ({ id: p.id, lat: p.lat, lng: p.lng, label: `${p.community}, ${p.regency}`, tone: PROGRAM_TONE[p.status] })), [programs]);
  const sel = programs.find((p) => p.id === selected) ?? null;

  return (
    <div className="mt-10">
      <SectorFilter value={sector} onChange={(v) => { setSector(v); setSelected(null); }} />
      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="relative">
          <DemoMap points={points} selectedId={selected} onSelect={setSelected} className="h-[380px] sm:h-[460px]" />
          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
            {([["ok", "Berjalan"], ["warn", "Perlu perhatian"], ["info", "Menunggu dana"]] as const).map(([t, l]) => (
              <span key={t} className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-deep shadow-card">
                <span className={`size-2 rounded-full ${t === "ok" ? "bg-ok" : t === "warn" ? "bg-warn" : "bg-info"}`} /> {l}
              </span>
            ))}
          </div>
          <AnimatePresence>{sel && <ProgramPreview key={sel.id} program={sel} latestActivityId={latest.get(sel.id)} onClose={() => setSelected(null)} />}</AnimatePresence>
        </div>
        <div className="flex flex-col rounded-[20px] border border-edge bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 font-display font-bold text-deep">
              <span className="relative flex size-2.5"><span className="absolute inset-0 animate-ping rounded-full bg-leaf/60 motion-reduce:hidden" /><span className="relative size-2.5 rounded-full bg-leaf" /></span>
              Aktivitas terbaru
            </p>
            <Illustrative />
          </div>
          <div className="mt-4 flex-1">{feed.length ? <LiveFeed items={feed} limit={5} /> : <NoResults onReset={() => setSector("semua")} />}</div>
        </div>
      </div>

      {activities.length > 0 && (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {activities.slice(0, 3).map((a) => <ActivityCard key={a.id} activity={a} />)}
        </div>
      )}
      <div className="mt-8 flex justify-center">
        <Link href="/kegiatan" className="group inline-flex h-12 items-center gap-2 rounded-full border border-leaf/40 bg-white px-6 text-[15px] font-semibold text-deep transition hover:-translate-y-0.5 hover:border-leaf">
          Lihat semua kegiatan <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>
    </div>
  );
}

/* ── Halaman publik /kegiatan ─────────────────────────────────────── */

const RANGES = [["semua", "Semua waktu"], ["7", "7 hari terakhir"], ["30", "30 hari terakhir"]] as const;

export function KegiatanExplorer({ activities, basePath = "/kegiatan" }: { activities: ActivityView[]; basePath?: string }) {
  const provinces = useMemo(() => Array.from(new Set(activities.map((a) => a.program.province))).sort(), [activities]);
  const [sector, setSector] = useState<Sector | "semua">("semua");
  const [province, setProvince] = useState("semua");
  const [status, setStatus] = useState<VerifyStatus | "semua">("semua");
  const [range, setRange] = useState<(typeof RANGES)[number][0]>("semua");
  const [selected, setSelected] = useState<string | null>(null);
  const [view, setView] = useState<"daftar" | "peta">("daftar");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const list = useMemo(() => activities.filter((a) => {
    const p = a.program;
    if (sector !== "semua" && p.sector !== sector) return false;
    if (province !== "semua" && p.province !== province) return false;
    if (status !== "semua" && a.status !== status) return false;
    if (range !== "semua" && DEMO_NOW - Date.parse(a.at) > Number(range) * 86_400_000) return false;
    return true;
  }), [activities, sector, province, status, range]);

  const points = useMemo(() => list.map((a) => ({ id: a.id, lat: a.lat, lng: a.lng, label: a.title, tone: ACTIVITY_TONE[a.status] })), [list]);
  const reset = () => { setSector("semua"); setProvince("semua"); setStatus("semua"); setRange("semua"); };
  const activeFilters = [sector, province, status, range].filter((x) => x !== "semua").length;

  const filters = (
    <div className="grid gap-5">
      <div>
        <p className="mb-2 text-sm font-semibold text-deep">Sektor</p>
        <div className="flex flex-wrap gap-2">
          <Chip active={sector === "semua"} onClick={() => setSector("semua")}>Semua</Chip>
          {SECTOR_KEYS.map((s) => <Chip key={s} active={sector === s} onClick={() => setSector(s)} icon={SECTOR_ICON[s]}>{SECTORS[s].short}</Chip>)}
        </div>
      </div>
      <label className="grid gap-1.5 text-sm font-semibold text-deep">Provinsi
        <Select value={province} onChange={(e) => setProvince(e.target.value)}>
          <option value="semua">Semua provinsi</option>
          {provinces.map((p) => <option key={p}>{p}</option>)}
        </Select>
      </label>
      <label className="grid gap-1.5 text-sm font-semibold text-deep">Status verifikasi
        <Select value={status} onChange={(e) => setStatus(e.target.value as VerifyStatus | "semua")}>
          <option value="semua">Semua status</option>
          <option value="terverifikasi">Terverifikasi</option>
          <option value="ditinjau">Sedang ditinjau</option>
          <option value="dilaporkan">Dilaporkan</option>
          <option value="perlu-perbaikan">Perlu perbaikan</option>
        </Select>
      </label>
      <label className="grid gap-1.5 text-sm font-semibold text-deep">Tanggal
        <Select value={range} onChange={(e) => setRange(e.target.value as typeof range)}>
          {RANGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </Select>
      </label>
      {activeFilters > 0 && <button type="button" onClick={reset} className="justify-self-start text-sm font-semibold text-leaf-dark hover:underline">Hapus semua filter</button>}
    </div>
  );

  return (
    <div className="grid gap-5 lg:h-[calc(100dvh-140px)] lg:grid-cols-[300px_380px_minmax(0,1fr)]">
      {/* Filter: sidebar di desktop, panel lipat di seluler */}
      <aside className="hidden overflow-y-auto rounded-[20px] border border-edge bg-white p-5 lg:block">
        <p className="mb-5 flex items-center gap-2 font-display font-bold text-deep"><SlidersHorizontal className="size-4 text-leaf" aria-hidden /> Filter</p>
        {filters}
      </aside>
      <div className="flex items-center gap-2 lg:hidden">
        <button type="button" onClick={() => setFiltersOpen((v) => !v)} aria-expanded={filtersOpen} className="inline-flex h-11 items-center gap-2 rounded-full border border-edge bg-white px-4 text-sm font-semibold text-deep">
          <SlidersHorizontal className="size-4 text-leaf" aria-hidden /> Filter {activeFilters > 0 && <span className="num grid size-5 place-items-center rounded-full bg-leaf text-xs text-white">{activeFilters}</span>}
        </button>
        <div className="ml-auto flex rounded-full bg-tint p-1" role="group" aria-label="Tampilan">
          {([["daftar", List, "Daftar"], ["peta", MapIcon, "Peta"]] as const).map(([v, Icon, l]) => (
            <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v} className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold ${view === v ? "bg-white text-deep shadow-card" : "text-mute"}`}><Icon className="size-4" aria-hidden /> {l}</button>
          ))}
        </div>
      </div>
      {filtersOpen && <div className="rounded-[20px] border border-edge bg-white p-5 lg:hidden">{filters}</div>}

      <section aria-label="Daftar kegiatan" className={`min-h-0 flex-col overflow-hidden rounded-[20px] border border-edge bg-white ${view === "daftar" ? "flex" : "hidden lg:flex"}`}>
        <p className="num border-b border-edge px-5 py-3 text-sm text-mute"><strong className="text-deep">{list.length}</strong> kegiatan ditemukan</p>
        <ol className="min-h-0 flex-1 overflow-y-auto p-2">
          {list.length === 0 && <li className="p-3"><NoResults onReset={reset} /></li>}
          {list.map((a) => {
            const p = a.program;
            const on = selected === a.id;
            return (
              <li key={a.id}>
                <div className={`flex gap-3 rounded-2xl p-3 transition ${on ? "bg-mint/60" : "hover:bg-tint"}`}>
                  <button type="button" onClick={() => { setSelected(a.id); }} aria-label={`Tampilkan ${a.title} di peta`} className="shrink-0">
                    <SectorPhoto sector={p.sector} src={a.photos[0] ?? null} alt="" sizes="72px" className="size-[72px] rounded-xl" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <Link href={`${basePath}/${a.id}`} className="line-clamp-2 text-sm font-semibold leading-5 text-deep hover:text-leaf-dark">{a.title}</Link>
                    <p className="mt-1 flex items-center gap-1 text-xs text-mute"><MapPin className="size-3.5 text-leaf" aria-hidden /> {p.regency} · {dateShort(a.at)}</p>
                    <div className="mt-1.5"><StatusBadge status={a.status} /></div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <div className={`${view === "peta" ? "block" : "hidden lg:block"} relative min-h-[420px]`}>
        <DemoMap points={points} selectedId={selected} onSelect={setSelected} className="h-[70dvh] lg:h-full" />
        <AnimatePresence>
          {selected && (() => {
            const a = list.find((x) => x.id === selected);
            if (!a) return null;
            return (
              <motion.div key={a.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute inset-x-3 bottom-3 z-10 rounded-2xl border border-edge bg-white p-4 shadow-float sm:left-auto sm:w-[340px]">
                <div className="flex items-start justify-between gap-2">
                  <StatusBadge status={a.status} />
                  <button type="button" onClick={() => setSelected(null)} aria-label="Tutup" className="-mr-1 -mt-1 grid size-9 place-items-center rounded-full text-mute hover:bg-tint"><X className="size-4" aria-hidden /></button>
                </div>
                <p className="mt-2 font-display font-bold leading-snug text-deep">{a.title}</p>
                <p className="mt-1 text-xs text-mute">{a.program.community} · {relTime(a.at)}</p>
                <Link href={`${basePath}/${a.id}`} className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-full bg-leaf px-4 text-sm font-semibold text-white">Detail kegiatan <ArrowRight className="size-4" aria-hidden /></Link>
              </motion.div>
            );
          })()}
        </AnimatePresence>
      </div>
    </div>
  );
}
