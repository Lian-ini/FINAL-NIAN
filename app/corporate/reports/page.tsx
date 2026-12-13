import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getEsgReport } from "@/actions/platform";
import { ReportControls } from "./report-controls";

export const instant = false;

export default async function CorporateReportsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const [report, organization] = await Promise.all([getEsgReport(), prisma.organization.findUniqueOrThrow({ where: { id: session.user.organizationId }, include: { companyDeals: { where: { status: "COMMITTED" }, include: { proposal: true } }, embedWidget: true } })]);
  if (!report.success) throw new Error(report.error);
  const proposals = [...new Map(organization.companyDeals.map((deal) => [deal.proposalId, deal.proposal])).values()];
  return <main className="min-h-screen bg-[#f7f8f2] px-5 py-8"><div className="mx-auto max-w-6xl"><Link href="/dashboard" className="text-sm font-bold text-[#21845a]">← Workspace</Link><p className="mt-6 text-xs font-bold uppercase tracking-widest text-[#21845a]">POJK 51 · GRI 305</p><h1 className="mt-2 text-3xl font-bold text-[#123d32]">Laporan ESG</h1><p className="mt-2 text-sm text-[#718077]">Ringkasan penyaluran dana dan estimasi dampak proyek yang didanai.</p><div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[["Dana tersalurkan",`Rp ${report.data.totalDisbursed.toLocaleString("id-ID")}`],["Estimasi serapan karbon",`${report.data.totalCo2Ton.toLocaleString("id-ID")} ton CO₂e`],["Biaya per ton",`Rp ${Math.round(report.data.costPerTon).toLocaleString("id-ID")}`],["Proyek didanai",String(report.data.projects)]].map(([label,value])=><article key={label} className="rounded-2xl bg-white p-5 shadow-sm"><p className="text-xs font-semibold text-[#718077]">{label}</p><p className="mt-3 text-xl font-bold text-[#123d32]">{value}</p></article>)}</div><div className="mt-7"><ReportControls proposalIds={proposals.map((proposal)=>proposal.id)} slug={organization.slug} currentColor={organization.embedWidget?.primaryColor??"#21845a"} showBudget={organization.embedWidget?.showBudget??true} selectedIds={organization.embedWidget?.selectedProposalIds??[]}/></div></div></main>;
}
