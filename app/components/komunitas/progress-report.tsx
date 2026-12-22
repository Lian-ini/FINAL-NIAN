"use client";

import { Download, MessageCircle, Sparkles } from "lucide-react";
import type { ActivityView, MoneyItem, Program } from "@/lib/domain/types";
import { dateShort, idrShort } from "@/lib/format";
import { Illustrative } from "../ui/badge";
import { ProgressBar } from "../ui/progress";

/** Laporan progres sederhana yang dibuat otomatis, siap dibagikan ke pendana. */
type Props = { program: Program; activities: ActivityView[]; cashbook: MoneyItem[] };

export function ProgressReport({ program: p, activities: acts, cashbook }: Props) {
  const verified = acts.filter((a) => a.status === "terverifikasi").length;
  const expenses = cashbook.filter((m) => m.kind === "keluar");
  const spent = expenses.reduce((a, m) => a + m.amount, 0);
  const receipts = expenses.filter((m) => m.receipt).length;
  const outs = expenses.length;

  const summary = `Laporan progres ${p.title} (Desember 2026): progres ${p.progress}%, ${p.seedlings.toLocaleString("id-ID")} bibit tertanam di ${p.hectares} ha, ${verified} dari ${acts.length} kegiatan bulan ini terverifikasi. Dana terpakai ${idrShort(spent)} dengan ${receipts}/${outs} kwitansi terlampir.`;
  const wa = `https://wa.me/?text=${encodeURIComponent(summary + " Lihat detail di Jaga Lestari.")}`;

  return (
    <div className="grid gap-5">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-[-.03em] text-deep">Laporan</h1>
        <p className="mt-1 text-deep-2">Dibuat otomatis dari laporan kegiatan Anda. Tinggal dibagikan.</p>
      </div>

      <article id="laporan-cetak" className="rounded-[24px] border border-edge bg-white p-5 shadow-card">
        <div className="flex items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-sm font-semibold text-leaf-dark"><Sparkles className="size-4" aria-hidden /> Desember 2026</p>
          <Illustrative />
        </div>
        <h2 className="mt-3 font-display text-2xl font-bold leading-tight text-deep">{p.title}</h2>
        <p className="text-deep-2">{p.community}</p>
        <div className="mt-4 flex items-center gap-3"><ProgressBar value={p.progress} size="lg" label="Progres program" /><span className="num font-display text-xl font-bold text-leaf">{p.progress}%</span></div>
        <dl className="mt-5 grid grid-cols-2 gap-3">
          {[["Bibit tertanam", p.seedlings.toLocaleString("id-ID")], ["Luas", `${p.hectares} ha`], ["Kegiatan terverifikasi", `${verified}/${acts.length}`], ["Dana terpakai", idrShort(spent)]].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-tint p-4"><dt className="text-sm text-deep-2">{k}</dt><dd className="num mt-1 font-display text-2xl font-bold text-deep">{v}</dd></div>
          ))}
        </dl>
        <h3 className="mt-6 font-semibold text-deep">Kegiatan bulan ini</h3>
        <ul className="mt-2 grid gap-2">
          {acts.map((a) => <li key={a.id} className="flex justify-between gap-3 border-b border-edge pb-2 text-base"><span className="text-deep">{a.type} · {a.count.toLocaleString("id-ID")} {a.unit}</span><span className="shrink-0 text-sm text-mute">{dateShort(a.at)}</span></li>)}
        </ul>
        <p className="mt-5 rounded-2xl bg-tint p-4 text-base leading-relaxed text-deep">{summary}</p>
      </article>

      <div className="grid gap-3">
        <a href={wa} target="_blank" rel="noreferrer" className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-leaf text-lg font-semibold text-white shadow-cta active:scale-[.98]"><MessageCircle className="size-6" aria-hidden /> Bagikan lewat WhatsApp</a>
        <button type="button" onClick={() => window.print()} className="flex min-h-14 items-center justify-center gap-2 rounded-full border border-edge bg-white text-lg font-semibold text-deep active:scale-[.98]"><Download className="size-6" aria-hidden /> Simpan sebagai PDF</button>
      </div>
    </div>
  );
}
