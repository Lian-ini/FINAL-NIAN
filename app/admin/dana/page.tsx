import Link from "next/link";
import type { Metadata } from "next";
import { ArrowDownToLine, Banknote, Lock, ShieldCheck } from "lucide-react";
import { listDisbursements } from "@/lib/data/finance";
import { listPrograms } from "@/lib/data/programs";
import { portfolioTotals } from "@/lib/domain/rules";
import { dateShort, idr, idrShort } from "@/lib/format";
import { StatusBadge } from "../../components/ui/badge";
import { KpiCard } from "../../components/ui/card";
import { PageHeader } from "../../components/shell/page-header";

export const metadata: Metadata = { title: "Dana & Escrow | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const [programs, rows] = await Promise.all([listPrograms(), listDisbursements()]);
  const { allocated: deposited, disbursed } = portfolioTotals(programs);
  const ready = rows.filter((d) => d.status === "siap-dicairkan");
  const waiting = rows.filter((d) => d.status === "menunggu-verifikasi");
  return (
    <>
      <PageHeader crumbs={[["Ringkasan", "/admin"], ["Dana & Escrow"]]} title="Dana & Escrow" description="Ke mana uang berada: disetor perusahaan, dititipkan (escrow), lalu dicairkan bertahap ke komunitas." />
      <ol className="mb-6 grid gap-2 rounded-[20px] border border-edge bg-white p-4 text-sm text-deep sm:grid-cols-3">
        {[["1", "Perusahaan menyetor dana", "Uang masuk ke rekening escrow, belum ke komunitas."], ["2", "Lapangan diperiksa", "Verifikator memastikan kegiatan benar terjadi."], ["3", "Dana dicairkan per termin", "Approver perusahaan menyetujui, uang dikirim."]].map(([n, t, d]) => (
          <li key={n} className="flex gap-3 rounded-2xl bg-tint p-3"><span className="num grid size-7 shrink-0 place-items-center rounded-full bg-leaf text-xs font-bold text-white">{n}</span><span><strong className="block">{t}</strong><span className="text-deep-2">{d}</span></span></li>
        ))}
      </ol>
      <section aria-label="Ringkasan dana" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={ArrowDownToLine} label="Total disetor perusahaan" value={idrShort(deposited)} />
        <KpiCard icon={Lock} label="Masih ditahan di escrow" value={idrShort(deposited - disbursed)} hint="aman, belum dicairkan" />
        <KpiCard icon={Banknote} label="Sudah dicairkan" value={idrShort(disbursed)} hint={`${Math.round((disbursed / deposited) * 100)}% dari total`} />
        <KpiCard icon={ShieldCheck} label="Siap / menunggu verifikasi" value={`${ready.length} / ${waiting.length}`} hint="termin" />
      </section>
      <h2 className="mb-3 mt-8 font-display text-lg font-bold text-deep">Semua pencairan</h2>
      <div className="overflow-x-auto rounded-[20px] border border-edge bg-white">
        <table className="w-full min-w-[820px] text-left text-sm">
          <caption className="sr-only">Semua pencairan dana</caption>
          <thead className="bg-tint text-xs uppercase tracking-wider text-mute"><tr>{["Penerima", "Pendana", "Termin", "Nominal", "Tanggal", "Status"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((d) => {
              const p = d.program;
              return (
                <tr key={d.id} className="border-t border-edge">
                  <td className="px-4 py-3.5"><p className="font-semibold text-deep">{p.community}</p><p className="text-xs text-mute">{p.regency}</p></td>
                  <td className="px-4 py-3.5 text-deep-2">{p.funder}</td>
                  <td className="px-4 py-3.5 text-deep-2">{d.termin}</td>
                  <td className="num whitespace-nowrap px-4 py-3.5 font-semibold text-deep">{idr(d.amount)}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-deep-2">{dateShort(d.date)}</td>
                  <td className="px-4 py-3.5"><StatusBadge status={d.status} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-mute">Data contoh (ilustrasi). Data ledger escrow asli ada di <Link href="/admin/verifications" className="font-semibold text-leaf-dark hover:underline">Dokumen Legal</Link> bagian panel operasional.</p>
    </>
  );
}
