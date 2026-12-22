import type { Metadata } from "next";
import { Illustrative } from "../components/ui/badge";
import { listActivities } from "@/lib/data/activities";
import { KegiatanExplorer } from "../components/domain/activity-explorer";

export const metadata: Metadata = {
  title: "Kegiatan Lapangan | Jaga Lestari",
  description: "Peta dan daftar aksi iklim yang sedang berjalan: penanaman mangrove, reforestasi, energi desa, dan lainnya.",
};

export default async function KegiatanPage() {
  const activities = await listActivities();
  return (
    <main className="mx-auto max-w-[1600px] px-4 pb-8 pt-4 sm:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-[-.03em] text-deep sm:text-4xl">Kegiatan di lapangan</h1>
          <p className="mt-1 text-deep-2">Lihat aksi iklim yang dilaporkan komunitas dan diperiksa verifikator.</p>
        </div>
        <Illustrative />
      </div>
      <KegiatanExplorer activities={activities} />
    </main>
  );
}
