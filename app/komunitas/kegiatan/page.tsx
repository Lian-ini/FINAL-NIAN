import Link from "next/link";
import type { Metadata } from "next";
import { Camera, ChevronRight } from "lucide-react";
import { getCommunity } from "@/lib/data/accounts";
import { listActivities } from "@/lib/data/activities";
import { dateShort } from "@/lib/format";
import { StatusBadge } from "../../components/ui/badge";
import { EmptyState } from "../../components/ui/states";
import { ButtonLink } from "../../components/ui/button";
import { SyncBar } from "../../components/ui/offline";
import { SectorPhoto } from "../../components/domain/sector";

export const metadata: Metadata = { title: "Kegiatan | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const { program: p } = await getCommunity();
  const mine = await listActivities({ programIds: [p.id] });
  const groups = new Map<string, typeof mine>();
  for (const a of mine) groups.set(dateShort(a.at), [...(groups.get(dateShort(a.at)) ?? []), a]);

  return (
    <div className="grid gap-5">
      <SyncBar />
      <div>
        <h1 className="font-display text-3xl font-bold tracking-[-.03em] text-deep">Kegiatan</h1>
        <p className="mt-1 text-deep-2">Foto laporan Anda dan status pemeriksaannya.</p>
      </div>
      {mine.length === 0 ? (
        <EmptyState icon={Camera} title="Belum ada laporan" text="Laporan pertama Anda akan muncul di sini." action={<ButtonLink href="/komunitas/lapor" size="lg">Lapor kegiatan</ButtonLink>} />
      ) : (
        [...groups].map(([day, items]) => (
          <section key={day} aria-label={day}>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-[.12em] text-mute">{day}</h2>
            <ul className="grid gap-3">
              {items.map((a) => (
                <li key={a.id}>
                  <Link href={`/komunitas/kegiatan/${a.id}`} className="block overflow-hidden rounded-[22px] border border-edge bg-white transition active:scale-[.99]">
                    <div className="grid grid-cols-3 gap-0.5">
                      {a.photos.slice(0, 3).map((src, i) => <SectorPhoto key={src + i} sector={p.sector} src={src} alt="" sizes="200px" className={`aspect-square ${a.photos.length === 1 ? "col-span-3 aspect-[16/9]" : ""}`} />)}
                    </div>
                    <div className="flex items-center gap-3 p-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-lg font-semibold leading-snug text-deep">{a.type} · <span className="num">{a.count.toLocaleString("id-ID")}</span> {a.unit}</p>
                        <div className="mt-2"><StatusBadge status={a.status} /></div>
                      </div>
                      <ChevronRight className="size-6 shrink-0 text-mute" aria-hidden />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
