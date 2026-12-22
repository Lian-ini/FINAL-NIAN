import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ClipboardCheck } from "lucide-react";
import { listTasks } from "@/lib/data/verification";
import { SyncBar } from "../../components/ui/offline";
import { EmptyState } from "../../components/ui/states";

export const metadata: Metadata = { title: "Verifikasi | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const open = (await listTasks()).filter((t) => t.status !== "selesai");
  return (
    <div className="grid gap-5">
      <SyncBar />
      <div>
        <h1 className="font-display text-3xl font-bold tracking-[-.03em] text-deep">Verifikasi</h1>
        <p className="mt-1 text-deep-2">Pilih tugas untuk memulai. Draf tersimpan otomatis, jadi Anda bisa lanjut kapan saja.</p>
      </div>
      {open.length === 0 ? <EmptyState icon={ClipboardCheck} title="Tidak ada verifikasi tertunda" text="Tugas baru dari tim Jaga Lestari akan muncul di sini." /> : (
        <ul className="grid gap-3">
          {open.map((t) => {
            const p = t.program;
            return (
              <li key={t.id}>
                <Link href={`/verifikator/verifikasi/${t.id}`} className="flex min-h-20 items-center gap-4 rounded-[20px] border border-edge bg-white p-4 active:scale-[.99]">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-mint text-leaf"><ClipboardCheck className="size-6" aria-hidden /></span>
                  <span className="min-w-0 flex-1"><span className="block text-lg font-semibold leading-snug text-deep">{p.community}</span><span className="block text-sm text-deep-2">{t.title}</span></span>
                  <ArrowRight className="size-6 shrink-0 text-leaf" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
