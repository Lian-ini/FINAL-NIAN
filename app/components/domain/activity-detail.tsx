import Link from "next/link";
import { ArrowLeft, BadgeCheck, CalendarDays, Leaf, MapPin, ShieldAlert, Sprout, Users } from "lucide-react";
import { SECTORS } from "@/lib/domain/labels";
import { activityTimeline } from "@/lib/domain/rules";
import type { ActivityView } from "@/lib/domain/types";
import { dateTime, num } from "@/lib/format";
import { Badge, Illustrative, StatusBadge } from "../ui/badge";
import { Card } from "../ui/card";
import { DemoMap } from "../ui/demo-map";
import { Timeline } from "../ui/progress";
import { PhotoGallery } from "./gallery";
import { SectorTag } from "./sector";

/**
 * Halaman "Detail Kegiatan" bersama — dipakai di publik (/kegiatan/[id]) dan di dashboard
 * Perusahaan & Komunitas. `backHref` menyesuaikan konteks.
 */
export function ActivityDetail({ activity: a, backHref, backLabel }: { activity: ActivityView; backHref: string; backLabel: string }) {
  const p = a.program;
  const verified = a.status === "terverifikasi";
  const issue = a.status === "perlu-perbaikan";
  const geotag = `${a.lat.toFixed(4)}, ${a.lng.toFixed(4)}`;

  return (
    <article>
      <Link href={backHref} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-deep-2 hover:text-leaf-dark"><ArrowLeft className="size-4" aria-hidden /> {backLabel}</Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div>
          <PhotoGallery photos={a.photos} alt={a.title} sector={p.sector} geotag={geotag} />

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <StatusBadge status={a.status} />
            <SectorTag sector={p.sector} />
            <Badge tone="draft" icon={false}>{a.type}</Badge>
          </div>
          <h1 className="mt-3 font-display text-balance text-3xl font-bold leading-tight tracking-[-.03em] text-deep sm:text-4xl">{a.title}</h1>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              [Users, "Komunitas", p.community],
              [MapPin, "Lokasi", `${p.village}, ${p.regency}, ${p.province}`],
              [CalendarDays, "Tanggal kegiatan", dateTime(a.at)],
              [Leaf, "Program", `${p.title} · ${SECTORS[p.sector].label}`],
            ].map(([Icon, k, v]) => {
              const I = Icon as typeof Users;
              return (
                <div key={k as string} className="flex gap-3 rounded-2xl border border-edge p-4">
                  <I className="mt-0.5 size-5 shrink-0 text-leaf" aria-hidden />
                  <div><dt className="text-xs text-mute">{k as string}</dt><dd className="mt-0.5 text-sm font-semibold text-deep">{v as string}</dd></div>
                </div>
              );
            })}
          </dl>

          <section className="mt-8" aria-labelledby="dampak-kegiatan">
            <div className="flex items-center justify-between">
              <h2 id="dampak-kegiatan" className="font-display text-xl font-bold text-deep">Angka dampak</h2>
              <Illustrative />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                [num(a.count), a.unit, "kegiatan ini"],
                [num(p.seedlings), "bibit", "total program"],
                [num(p.hectares, p.hectares % 1 ? 1 : 0), "hektar", "luas program"],
                [num(p.co2), "t CO₂e", "estimasi serapan"],
              ].map(([v, u, k]) => (
                <div key={k} className="rounded-2xl bg-tint p-4">
                  <p className="num font-display text-2xl font-bold text-leaf">{v}</p>
                  <p className="text-xs font-medium text-deep-2">{u}</p>
                  <p className="mt-1 text-[11px] text-mute">{k}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="grid content-start gap-5">
          {/* Badge verifikasi: siapa & kapan, dekat dengan angka & uang */}
          <Card className={`p-5 ${verified ? "border-leaf/30 bg-mint/40" : issue ? "border-bad/25 bg-bad-soft/40" : ""}`}>
            <div className="flex items-start gap-3">
              <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${verified ? "bg-leaf text-white" : issue ? "bg-bad text-white" : "bg-warn-soft text-warn-ink"}`}>
                {issue ? <ShieldAlert className="size-6" aria-hidden /> : <BadgeCheck className="size-6" aria-hidden />}
              </span>
              <div>
                <p className="font-display text-lg font-bold text-deep">{verified ? "Terverifikasi di lapangan" : issue ? "Perlu perbaikan" : "Menunggu verifikasi"}</p>
                <p className="mt-0.5 text-sm text-deep-2">
                  {a.verifier ? <>oleh <strong>{a.verifier}</strong>{a.verifiedAt && <> · {dateTime(a.verifiedAt)}</>}</> : "Verifikator akan dijadwalkan dalam 3 hari kerja."}
                </p>
                {a.note && <p className="mt-2 text-sm text-bad">{a.note}</p>}
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <DemoMap points={[{ id: a.id, lat: a.lat, lng: a.lng, label: a.title, tone: verified ? "ok" : issue ? "bad" : "warn" }]} className="h-56 rounded-none border-0" initialZoom={13} radius={{ lat: p.lat, lng: p.lng, meters: 500 }} />
            <p className="flex items-center gap-2 px-5 py-3 text-xs text-mute"><MapPin className="size-3.5 text-leaf" aria-hidden /> Geotag foto <span className="font-mono text-deep">{geotag}</span> · di dalam radius 500 m lokasi program</p>
          </Card>

          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-deep"><Sprout className="size-5 text-leaf" aria-hidden /> Jejak audit</h2>
            <p className="mb-5 text-sm text-mute">Setiap langkah tercatat dan tidak bisa diubah diam-diam.</p>
            <Timeline items={activityTimeline(a)} />
          </Card>
        </aside>
      </div>
    </article>
  );
}
