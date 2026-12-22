import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import type { ActivityView } from "@/lib/domain/types";
import { dateShort, num } from "@/lib/format";
import { StatusBadge } from "../ui/badge";
import { SectorPhoto, SectorTag } from "./sector";

/** Kartu kegiatan lapangan (galeri landing, /kegiatan, dashboard). */
export function ActivityCard({ activity: a, href = `/kegiatan/${a.id}` }: { activity: ActivityView; href?: string }) {
  const p = a.program;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[20px] border border-edge bg-white transition hover:-translate-y-1 hover:shadow-card">
      <SectorPhoto sector={p.sector} src={a.photos[0] ?? null} alt={a.title} sizes="(max-width: 768px) 100vw, 360px" className="aspect-[16/10] transition duration-500 group-hover:[&_img]:scale-105 [&_img]:transition [&_img]:duration-500" />
      <div className="absolute left-3 top-3 flex gap-1.5"><StatusBadge status={a.status} className="shadow-card" /></div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-mute">
          <SectorTag sector={p.sector} />
          <span className="rounded-full border border-edge px-2 py-0.5 font-medium text-deep-2">{a.type}</span>
        </div>
        <h3 className="mt-3 font-display text-lg font-bold leading-snug text-deep">
          <Link href={href} className="after:absolute after:inset-0">{a.title}</Link>
        </h3>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-deep-2"><MapPin className="size-4 shrink-0 text-leaf" aria-hidden /> {p.regency}, {p.province}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <p className="num font-display text-2xl font-bold text-leaf">{num(a.count)} <span className="font-body text-sm font-medium text-mute">{a.unit}</span></p>
          <p className="flex items-center gap-1 text-xs text-mute"><CalendarDays className="size-3.5" aria-hidden /> {dateShort(a.at)}</p>
        </div>
      </div>
    </article>
  );
}
