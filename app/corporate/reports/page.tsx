import { Suspense } from "react";
import { connection } from "next/server";
import { AppShell, PageHeading } from "@/app/components/app-shell";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getEsgReport } from "@/actions/platform";
import { ReportControls } from "./report-controls";

export const instant = false;

export default function CorporateReportsPage() {
  return <Suspense fallback={<main className="mx-auto max-w-3xl px-5 py-16 text-sm text-muted">Memuat…</main>}><CorporateReportsInner /></Suspense>;
}

async function CorporateReportsInner() {
  await connection();
  const session = await auth();
  if (!session?.user) redirect("/login");
  const [report, organization] = await Promise.all([getEsgReport(), prisma.organization.findUniqueOrThrow({ where: { id: session.user.organizationId }, include: { companyDeals: { where: { status: "COMMITTED" }, include: { proposal: true } }, embedWidget: true } })]);
  if (!report.success) throw new Error(report.error);
  const proposals = [...new Map(organization.companyDeals.map((deal) => [deal.proposalId, deal.proposal])).values()];
  return <AppShell active="reports"><PageHeading eyebrow="POJK 51 · GRI 305" title="Laporan ESG" description="Ringkasan penyaluran dana dan estimasi dampak proyek yang didanai." /><div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[["Dana tersalurkan",`Rp ${report.data.totalDisbursed.toLocaleString("id-ID")}`],["Estimasi serapan karbon",`${report.data.totalCo2Ton.toLocaleString("id-ID")} ton CO₂e`],["Biaya per ton",`Rp ${Math.round(report.data.costPerTon).toLocaleString("id-ID")}`],["Proyek didanai",String(report.data.projects)]].map(([label,value])=><article key={label} className="rounded-2xl bg-surface p-5 shadow-sm"><p className="text-xs font-semibold text-muted">{label}</p><p className="mt-3 text-xl font-bold text-ink">{value}</p></article>)}</div><section className="mt-7 overflow-hidden rounded-2xl border border-line bg-surface"><h2 className="border-b border-line px-5 py-4 text-sm font-bold text-ink">Rincian proyek didanai</h2><div className="overflow-x-auto"><table className="w-full text-left text-xs"><thead><tr className="bg-surface-2 text-muted"><th className="px-5 py-3 font-bold">Proyek</th><th className="px-3 py-3 font-bold">Kategori</th><th className="px-3 py-3 font-bold">Status</th><th className="px-3 py-3 text-right font-bold">Total dana</th><th className="px-3 py-3 text-right font-bold">Terkomitmen</th><th className="px-5 py-3 text-right font-bold">Estimasi CO₂e</th></tr></thead><tbody>{proposals.map((proposal)=><tr key={proposal.id} className="border-t border-line"><td className="px-5 py-3 font-bold text-ink">{proposal.title}</td><td className="px-3 py-3">{proposal.climateCategory.replaceAll("_"," ")}</td><td className="px-3 py-3">{proposal.status}</td><td className="px-3 py-3 text-right">Rp {Number(proposal.totalBudget).toLocaleString("id-ID")}</td><td className="px-3 py-3 text-right">Rp {Number(proposal.fundedAmount).toLocaleString("id-ID")}</td><td className="px-5 py-3 text-right">{proposal.estimatedCo2Ton.toLocaleString("id-ID")} ton</td></tr>)}{!proposals.length&&<tr><td colSpan={6} className="px-5 py-6 text-center text-muted">Belum ada deal committed. Komitmen dana di Deal Room akan muncul di laporan ini.</td></tr>}</tbody></table></div></section><div className="mt-7 print:hidden"><ReportControls proposalIds={proposals.map((proposal)=>proposal.id)} slug={organization.slug} currentColor={organization.embedWidget?.primaryColor??"#21845a"} showBudget={organization.embedWidget?.showBudget??true} selectedIds={organization.embedWidget?.selectedProposalIds??[]}/></div></AppShell>;
}
