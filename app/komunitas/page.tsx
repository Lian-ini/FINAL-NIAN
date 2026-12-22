import Link from "next/link";
import type { Metadata } from "next";
import { CalendarCheck, Camera, ChevronRight, FilePlus2, HandCoins, ShieldCheck } from "lucide-react";
import { getCommunity } from "@/lib/data/accounts";
import { listCashbook } from "@/lib/data/finance";
import { listTasks } from "@/lib/data/verification";
import { dateTime, idrShort } from "@/lib/format";
import { Illustrative } from "../components/ui/badge";
import { Term, TERMIN_TIP } from "../components/ui/tabs";
import { SyncBar } from "../components/ui/offline";
import { UserName } from "../components/shell/user-name";

export const metadata: Metadata = { title: "Beranda | Jaga Lestari" };

export const instant = false;

export default async function Beranda() {
  const { profile, program: p } = await getCommunity();
  const [cashbook, visits] = await Promise.all([listCashbook(p.id), listTasks({ programId: p.id })]);
  const total = (kind: "masuk" | "keluar") => cashbook.filter((m) => m.kind === kind).reduce((a, m) => a + m.amount, 0);
  const received = total("masuk");
  const spent = total("keluar");
  const visit = visits[0];

  const shortcuts = [
    { href: "/komunitas/lapor", icon: Camera, label: "Lapor Kegiatan", hint: "Kirim foto & jumlah", primary: true },
    { href: "/komunitas/ajukan", icon: FilePlus2, label: "Ajukan Pendanaan", hint: "Dibantu AI" },
    { href: "/komunitas/jadwal", icon: CalendarCheck, label: "Jadwal Verifikasi", hint: visit ? "Besok pagi" : "Belum ada" },
  ];

  return (
    <div className="grid gap-5">
      <SyncBar />
      <div>
        <p className="text-lg text-deep-2">Selamat pagi,</p>
        <h1 className="font-display text-3xl font-bold tracking-[-.03em] text-deep"><UserName fallback={profile.name} /> 👋</h1>
      </div>

      {/* Kartu status utama */}
      <section aria-label="Status program" className="overflow-hidden rounded-[28px] bg-gradient-to-br from-leaf to-leaf-dark p-6 text-white shadow-cta">
        <p className="text-base font-medium text-white/85">{p.title}</p>
        <p className="mt-1 font-display text-4xl font-bold"><span className="num">{p.progress}%</span> selesai</p>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-white" style={{ width: `${p.progress}%` }} /></div>
        <Link href="/komunitas/lapor" className="mt-5 flex min-h-14 items-center gap-3 rounded-2xl bg-white p-4 text-deep transition active:scale-[.98]">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-mint text-leaf"><Camera className="size-6" aria-hidden /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold uppercase tracking-wider text-mute">Langkah berikutnya</span>
            <span className="block text-base font-semibold">Unggah foto penanaman minggu ini</span>
          </span>
          <ChevronRight className="size-6 text-leaf" aria-hidden />
        </Link>
      </section>

      {/* Kartu dana */}
      <section aria-label="Dana" className="rounded-[24px] border border-edge bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-deep"><HandCoins className="size-6 text-leaf" aria-hidden /> Dana</h2>
          <Illustrative />
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-tint p-4"><dt className="text-sm text-deep-2">Sudah diterima</dt><dd className="num mt-1 whitespace-nowrap font-display text-xl font-bold text-deep">{idrShort(received)}</dd></div>
          <div className="rounded-2xl bg-tint p-4"><dt className="text-sm text-deep-2">Sisa dana</dt><dd className="num mt-1 whitespace-nowrap font-display text-xl font-bold text-leaf">{idrShort(received - spent)}</dd></div>
          <div className="col-span-2 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-leaf/40 p-4"><dt className="text-sm text-deep-2"><Term tip={TERMIN_TIP}>Termin</Term> berikutnya (Termin 2)</dt><dd className="num whitespace-nowrap font-display text-xl font-bold text-deep">{idrShort(168_000_000)}</dd></div>
        </dl>
        <p className="mt-3 flex items-start gap-2 text-sm text-deep-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-leaf" aria-hidden /> Termin 2 cair setelah verifikator memeriksa penanaman blok B.</p>
        <Link href="/komunitas/dana" className="mt-3 flex min-h-12 items-center justify-center gap-1 rounded-full border border-edge font-semibold text-leaf-dark">Lihat riwayat dana <ChevronRight className="size-5" aria-hidden /></Link>
      </section>

      {/* Pintasan */}
      <section aria-label="Pintasan" className="grid gap-3">
        {shortcuts.map(({ href, icon: Icon, label, hint, primary }) => (
          <Link key={href} href={href} className={`flex min-h-[72px] items-center gap-4 rounded-[20px] border p-4 transition active:scale-[.98] ${primary ? "border-leaf/40 bg-mint/60" : "border-edge bg-white"}`}>
            <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${primary ? "bg-leaf text-white" : "bg-tint text-leaf"}`}><Icon className="size-6" aria-hidden /></span>
            <span className="min-w-0 flex-1"><span className="block text-lg font-semibold text-deep">{label}</span><span className="block text-sm text-deep-2">{hint}</span></span>
            <ChevronRight className="size-6 text-mute" aria-hidden />
          </Link>
        ))}
      </section>

      {visit && <p className="text-center text-sm text-mute">Kunjungan verifikator berikutnya: {dateTime(visit.deadline)}</p>}
    </div>
  );
}
