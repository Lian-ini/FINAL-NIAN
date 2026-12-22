import type { Metadata } from "next";
import { CheckCircle2, Clock, MapPinned, Wrench } from "lucide-react";
import { listVerificationHistory } from "@/lib/data/verification";
import { dateTime } from "@/lib/format";
import { Illustrative, StatusBadge } from "../../components/ui/badge";

export const metadata: Metadata = { title: "Riwayat | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const history = await listVerificationHistory();
  const month = history.filter((h) => h.at.startsWith("2026-12"));
  const avg = history.length ? Math.round(history.reduce((a, h) => a + h.minutes, 0) / history.length) : 0;
  const rate = history.length ? Math.round((history.filter((h) => h.result === "terverifikasi").length / history.length) * 100) : 0;
  const stats = [
    { icon: MapPinned, label: "Kunjungan bulan ini", value: String(month.length) },
    { icon: Clock, label: "Rata-rata waktu", value: `${avg} mnt` },
    { icon: CheckCircle2, label: "Tingkat lolos", value: `${rate}%` },
  ];
  return (
    <div className="grid gap-5">
      <div className="flex items-end justify-between gap-3">
        <div><h1 className="font-display text-3xl font-bold tracking-[-.03em] text-deep">Riwayat</h1><p className="mt-1 text-deep-2">Verifikasi yang sudah Anda selesaikan.</p></div>
        <Illustrative />
      </div>
      <dl className="grid grid-cols-3 gap-2">
        {stats.map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-[20px] border border-edge bg-white p-3 text-center">
            <Icon className="mx-auto size-5 text-leaf" aria-hidden />
            <dd className="num mt-1 font-display text-2xl font-bold text-deep">{value}</dd>
            <dt className="text-xs leading-tight text-deep-2">{label}</dt>
          </div>
        ))}
      </dl>
      <ul className="grid gap-3">
        {history.map((h) => (
          <li key={h.id} className="flex items-center gap-3 rounded-[20px] border border-edge bg-white p-4">
            <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${h.result === "terverifikasi" ? "bg-mint text-leaf" : "bg-warn-soft text-warn-ink"}`}>{h.result === "terverifikasi" ? <CheckCircle2 className="size-5" aria-hidden /> : <Wrench className="size-5" aria-hidden />}</span>
            <div className="min-w-0 flex-1"><p className="font-semibold leading-snug text-deep">{h.program}</p><p className="text-sm text-mute">{dateTime(h.at)} · {h.minutes} menit</p><div className="mt-1.5"><StatusBadge status={h.result} /></div></div>
          </li>
        ))}
      </ul>
    </div>
  );
}
