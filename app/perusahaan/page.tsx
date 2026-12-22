import Link from "next/link";
import type { Metadata } from "next";
import { AlertTriangle, ArrowRight, Banknote, CircleDollarSign, FileWarning, Leaf, MapPinned, Sparkles, Sprout, Users, Wallet } from "lucide-react";
import { getCompany } from "@/lib/data/accounts";
import { listActivities } from "@/lib/data/activities";
import { listDisbursements } from "@/lib/data/finance";
import { listPrograms } from "@/lib/data/programs";
import { portfolioTotals } from "@/lib/domain/rules";
import { idrShort, relTime } from "@/lib/format";
import { Counter } from "../components/landing/motion";
import { Badge, Illustrative, StatusBadge } from "../components/ui/badge";
import { ButtonLink } from "../components/ui/button";
import { Card, CardHead, KpiCard } from "../components/ui/card";
import { PageHeader } from "../components/shell/page-header";
import { UserName, UserOrg } from "../components/shell/user-name";
import { FundSankey } from "../components/perusahaan/fund-sankey";
import { PortfolioMap } from "../components/perusahaan/portfolio-map";
import { SectorPhoto } from "../components/domain/sector";

export const metadata: Metadata = { title: "Ringkasan | Jaga Lestari" };

export const instant = false;

export default async function RingkasanPage() {
  const company = await getCompany();
  const mine = await listPrograms({ funderOrgId: company.id });
  const programIds = mine.map((p) => p.id);
  const [disbursements, activities] = await Promise.all([listDisbursements({ programIds }), listActivities({ programIds })]);
  const t = portfolioTotals(mine);
  const ready = disbursements.filter((d) => d.status === "siap-dicairkan");
  const issues = mine.filter((p) => p.status === "perlu-perhatian");
  const recent = activities.slice(0, 4);

  const actions = [
    ...ready.map((d) => ({ icon: Banknote, tone: "info" as const, title: `Setujui ${d.termin.split(" · ")[0]} · ${d.program.community}`, meta: `${idrShort(d.amount)} · bukti terverifikasi ${d.verifier}`, href: "/perusahaan/pencairan", cta: "Tinjau" })),
    { icon: FileWarning, tone: "warn" as const, title: "Laporan termin 1 PLTS Sembalun terlambat 5 hari", meta: "Kelompok Energi Surya Sembalun · Lombok Timur", href: "/perusahaan/portofolio/sembalun", cta: "Lihat" },
    { icon: AlertTriangle, tone: "bad" as const, title: "Selisih hitungan 18% di Derawan", meta: "Verifikator meminta perbaikan laporan karang", href: "/perusahaan/kegiatan/k-105", cta: "Periksa" },
  ];

  return (
    <>
      <PageHeader
        title={<>Selamat pagi, <UserName fallback={company.user} /> 👋</>}
        description={<><UserOrg fallback={company.name} /> · <span className="text-mute">angka & program di bawah adalah data contoh</span></>}
        action={<ButtonLink href="/perusahaan/temukan"><Sparkles className="size-5" aria-hidden /> Temukan inisiatif</ButtonLink>}
      />

      {/* Ringkasan AI */}
      <Card className="mb-6 flex items-start gap-4 border-leaf/25 bg-gradient-to-r from-mint/70 to-white p-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-leaf shadow-card"><Sparkles className="size-5" aria-hidden /></span>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[.14em] text-leaf-dark">Ringkasan AI minggu ini</p>
          <p className="mt-1 font-display text-lg font-semibold leading-snug text-deep sm:text-xl">
            Minggu ini 3 milestone terverifikasi, {issues.length} program butuh perhatian, dan {ready.length} termin siap dicairkan.
          </p>
        </div>
      </Card>

      <section aria-label="Indikator utama" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <KpiCard icon={Wallet} label="Total dana dialokasikan" value={<>Rp <Counter value={t.allocated / 1e9} decimals={2} /> M</>} hint={`dari anggaran ${idrShort(company.budget)}`} />
        <KpiCard icon={CircleDollarSign} label="Dana tersalurkan" value={<>Rp <Counter value={t.disbursed / 1e9} decimals={2} /> M</>} trend={`${Math.round((t.disbursed / t.allocated) * 100)}%`} hint="dari dana dialokasikan" />
        <KpiCard icon={Sprout} label="Program aktif" value={<Counter value={t.active} />} hint={`${mine.length} program total`} />
        <KpiCard icon={Leaf} label="Bibit tertanam" value={<Counter value={t.seedlings} />} trend="+3.250" hint="dalam 30 hari" />
        <KpiCard icon={Sprout} label="Estimasi CO₂e terserap" value={<><Counter value={t.co2} /> t</>} hint="estimasi per tahun" />
        <KpiCard icon={Users} label="Penerima manfaat" value={<Counter value={t.beneficiaries} />} hint="warga di 5 provinsi" />
      </section>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Card as="section" className="p-5 sm:p-6">
          <CardHead title="Aliran dana" hint="Anggaran → sektor → komunitas penerima" action={<Illustrative />} />
          <div className="mt-4 overflow-x-auto"><div className="min-w-[560px]"><FundSankey programs={mine} budget={company.budget} /></div></div>
        </Card>

        <Card as="section" className="p-5 sm:p-6">
          <CardHead title="Butuh tindakan" hint="Diurutkan dari yang paling mendesak" action={<Badge tone="warn" icon={false}>{actions.length}</Badge>} />
          <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-2">
            {actions.map(({ icon: Icon, tone, title, meta, href, cta }) => (
              <li key={title}>
                <Link href={href} className="group flex items-center gap-3 rounded-2xl border border-edge p-3 transition hover:border-leaf/40 hover:bg-tint/60">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone === "info" ? "bg-info-soft text-info-ink" : tone === "warn" ? "bg-warn-soft text-warn-ink" : "bg-bad-soft text-bad"}`}><Icon className="size-5" aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold leading-5 text-deep">{title}</span>
                    <span className="block truncate text-xs text-mute">{meta}</span>
                  </span>
                  <span className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-leaf-dark sm:flex">{cta} <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden /></span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Card as="section" className="p-5 sm:p-6">
          <CardHead title="Lokasi yang didanai" hint={`${mine.length} program di ${new Set(mine.map((p) => p.province)).size} provinsi`} icon={MapPinned} />
          <div className="mt-4"><PortfolioMap programs={mine} /></div>
        </Card>

        <Card as="section" className="p-5 sm:p-6">
          <CardHead title="Kegiatan lapangan terbaru" action={<Link href="/perusahaan/kegiatan" className="text-sm font-semibold text-leaf-dark hover:underline">Semua</Link>} />
          <ul className="mt-4 grid gap-3">
            {recent.map((a) => {
              const p = a.program;
              return (
                <li key={a.id}>
                  <Link href={`/perusahaan/kegiatan/${a.id}`} className="flex gap-3 rounded-2xl p-2 transition hover:bg-tint">
                    <SectorPhoto sector={p.sector} src={a.photos[0] ?? null} alt="" sizes="80px" className="size-20 shrink-0 rounded-xl" />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-sm font-semibold leading-5 text-deep">{a.title}</span>
                      <span className="mt-1 block text-xs text-mute">{p.regency} · {relTime(a.at)}</span>
                      <span className="mt-1.5 block"><StatusBadge status={a.status} /></span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </>
  );
}
