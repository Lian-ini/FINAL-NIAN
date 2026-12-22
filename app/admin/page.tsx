import Link from "next/link";
import type { Metadata } from "next";
import { AlertTriangle, ArrowRight, Banknote, BookOpen, Building2, ClipboardCheck, FileCheck2, ScrollText, ShieldCheck, Sprout, Users } from "lucide-react";
import { listAuditLog, listOrganizations, listUsers } from "@/lib/data/accounts";
import { listDisbursements } from "@/lib/data/finance";
import { listPrograms } from "@/lib/data/programs";
import { listOpenChecks, listVerifiers } from "@/lib/data/verification";
import { idrShort, relTime } from "@/lib/format";
import { Badge } from "../components/ui/badge";
import { Card, CardHead, KpiCard } from "../components/ui/card";
import { PageHeader } from "../components/shell/page-header";
import { Counter } from "../components/landing/motion";

export const metadata: Metadata = { title: "Ringkasan Admin | Jaga Lestari" };

export const instant = false;

export default async function AdminHome() {
  const [orgs, users, verifiers, programs, disbursements, openChecks, audit] = await Promise.all([
    listOrganizations(), listUsers(), listVerifiers(), listPrograms(), listDisbursements(), listOpenChecks(), listAuditLog(),
  ]);
  const waitingOrgs = orgs.filter((o) => o.status === "menunggu");
  const escrow = programs.reduce((a, p) => a + p.budget - p.disbursed, 0);
  const ready = disbursements.filter((d) => d.status === "siap-dicairkan");
  const issues = programs.filter((p) => p.status === "perlu-perhatian");

  const todo = [
    { icon: Building2, tone: "warn", title: `${waitingOrgs.length} organisasi menunggu persetujuan`, hint: "Periksa data & dokumen, lalu setujui atau minta kelengkapan.", href: "/admin/organisasi", cta: "Periksa" },
    { icon: ClipboardCheck, tone: "bad", title: `${openChecks.length} laporan belum punya verifikator`, hint: "Tugaskan petugas terdekat agar dana tidak tertahan.", href: "/admin/penugasan", cta: "Tugaskan" },
    { icon: FileCheck2, tone: "info", title: "Dokumen legal baru diunggah", hint: "Periksa KYB/KYC di halaman Dokumen Legal (data asli).", href: "/admin/verifications", cta: "Buka" },
    { icon: AlertTriangle, tone: "warn", title: `${issues.length} program perlu perhatian`, hint: "Ada laporan terlambat atau selisih hitungan.", href: "/admin/program", cta: "Lihat" },
  ] as const;
  const toneCls = { warn: "bg-warn-soft text-warn-ink", bad: "bg-bad-soft text-bad", info: "bg-info-soft text-info-ink" } as const;

  return (
    <>
      <PageHeader title="Ringkasan platform" description="Semua yang perlu Anda ketahui hari ini, dalam satu halaman." />

      <section aria-label="Angka utama" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <KpiCard icon={Building2} label="Organisasi terdaftar" value={<Counter value={orgs.length} />} hint={`${waitingOrgs.length} menunggu persetujuan`} />
        <KpiCard icon={Users} label="Pengguna aktif" value={<Counter value={users.filter((u) => u.active).length} />} hint={`${verifiers.length} verifikator lapangan`} />
        <KpiCard icon={Sprout} label="Program berjalan" value={<Counter value={programs.filter((p) => p.status !== "selesai").length} />} hint={`${issues.length} perlu perhatian`} />
        <KpiCard icon={Banknote} label="Dana ditahan di escrow" value={<>Rp <Counter value={escrow / 1e9} decimals={2} /> M</>} hint="belum dicairkan ke komunitas" />
        <KpiCard icon={ShieldCheck} label="Siap dicairkan" value={<Counter value={ready.length} />} hint={`${idrShort(ready.reduce((a, d) => a + d.amount, 0))} menunggu approver perusahaan`} />
        <KpiCard icon={ClipboardCheck} label="Menunggu verifikator" value={<Counter value={openChecks.length} />} hint="laporan belum ditugaskan" />
      </section>

      <div className="mt-6 grid gap-6 grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Card as="section" className="p-5 sm:p-6">
          <CardHead title="Tugas admin hari ini" hint="Kerjakan dari atas ke bawah" action={<Badge tone="warn" icon={false}>{todo.length}</Badge>} />
          <ol className="mt-4 grid gap-2">
            {todo.map(({ icon: Icon, tone, title, hint, href, cta }, i) => (
              <li key={title}>
                <Link href={href} className="group flex items-center gap-3 rounded-2xl border border-edge p-3.5 transition hover:border-leaf/40 hover:bg-tint/60">
                  <span className="num grid size-7 shrink-0 place-items-center rounded-full bg-tint text-xs font-bold text-deep-2">{i + 1}</span>
                  <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${toneCls[tone]}`}><Icon className="size-5" aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-deep">{title}</span>
                    <span className="block text-xs text-deep-2">{hint}</span>
                  </span>
                  <span className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-leaf-dark sm:flex">{cta} <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden /></span>
                </Link>
              </li>
            ))}
          </ol>
        </Card>

        <Card as="section" className="p-5 sm:p-6">
          <CardHead title="Aktivitas terbaru" icon={ScrollText} action={<Link href="/admin/audit" className="text-sm font-semibold text-leaf-dark hover:underline">Log lengkap</Link>} />
          <ul className="mt-4 grid gap-3">
            {audit.slice(0, 6).map((l) => (
              <li key={l.id} className="flex gap-3">
                <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-leaf" aria-hidden />
                <div className="min-w-0">
                  <p className="text-sm text-deep"><strong className="font-semibold">{l.who}</strong> {l.action.charAt(0).toLowerCase() + l.action.slice(1)}</p>
                  <p className="truncate text-xs text-mute">{l.target} · {relTime(l.at)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card as="section" className="mt-6 flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-mint text-leaf"><BookOpen className="size-6" aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-lg font-bold text-deep">Ada pengguna yang bingung?</h2>
          <p className="text-sm text-deep-2">Buka Panduan untuk penjelasan langkah demi langkah setiap peran, siap dibagikan.</p>
        </div>
        <Link href="/admin/panduan" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-edge bg-white px-5 font-semibold text-deep hover:border-leaf">Buka Panduan <ArrowRight className="size-4" aria-hidden /></Link>
      </Card>
    </>
  );
}
