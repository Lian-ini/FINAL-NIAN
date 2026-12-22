import type { Metadata } from "next";
import { CalendarCheck, Clock, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { getCommunity } from "@/lib/data/accounts";
import { getProgramVerifier, listTasks } from "@/lib/data/verification";
import { dateTime } from "@/lib/format";
import { EmptyState } from "../../components/ui/states";

export const metadata: Metadata = { title: "Jadwal Verifikasi | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const { program: p } = await getCommunity();
  const [visits, verifierName] = await Promise.all([listTasks({ programId: p.id }), getProgramVerifier(p.id)]);
  const verifier = { name: verifierName ?? "Verifikator lapangan" };
  return (
    <div className="grid gap-5">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-[-.03em] text-deep">Jadwal Verifikasi</h1>
        <p className="mt-1 text-deep-2">Verifikator datang untuk memeriksa kegiatan sebelum dana termin berikutnya cair.</p>
      </div>
      {visits.length === 0 ? <EmptyState icon={CalendarCheck} title="Belum ada jadwal" text="Jadwal muncul setelah Anda mengirim laporan kegiatan." /> : (
        <ul className="grid gap-3">
          {visits.map((t, i) => (
            <li key={t.id} className={`rounded-[22px] border p-5 ${i === 0 ? "border-leaf/40 bg-mint/50" : "border-edge bg-white"}`}>
              {i === 0 && <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-leaf-dark">Berikutnya</p>}
              <p className="text-lg font-semibold text-deep">{t.title}</p>
              <ul className="mt-3 grid gap-2 text-base text-deep-2">
                <li className="flex items-center gap-2"><Clock className="size-5 text-leaf" aria-hidden /> Paling lambat {dateTime(t.deadline)}</li>
                <li className="flex items-center gap-2"><ShieldCheck className="size-5 text-leaf" aria-hidden /> {verifier.name}</li>
                <li className="flex items-center gap-2"><MapPin className="size-5 text-leaf" aria-hidden /> {p.village}, {p.regency}</li>
              </ul>
            </li>
          ))}
        </ul>
      )}
      <section className="rounded-[22px] border border-edge bg-white p-5">
        <h2 className="font-display text-lg font-bold text-deep">Yang perlu disiapkan</h2>
        <ul className="mt-3 grid gap-2 text-base text-deep">
          {["Ketua kelompok hadir untuk tanda tangan", "Papan program terpasang di lokasi", "Bibit yang ditanam bisa dihitung (ajir terpasang)"].map((x) => <li key={x} className="flex gap-2"><span className="mt-2 size-2 shrink-0 rounded-full bg-leaf" />{x}</li>)}
        </ul>
        <a href="https://wa.me/6281200000000?text=Halo%20verifikator%2C%20saya%20ingin%20menanyakan%20jadwal%20kunjungan." className="mt-4 flex min-h-14 items-center justify-center gap-2 rounded-full border-2 border-leaf text-lg font-semibold text-leaf-dark"><MessageCircle className="size-5" aria-hidden /> Tanya lewat WhatsApp</a>
      </section>
    </div>
  );
}
