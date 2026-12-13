import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";
import { Workspace } from "./workspace";

export const instant = false;

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const orgId = session.user.organizationId;
  const org = await prisma.organization.findUniqueOrThrow({ where: { id: orgId }, include: { proposals: { orderBy: { updatedAt: "desc" }, include: { matches: { orderBy: { totalScore: "desc" }, take: 4 }, milestones: true } }, mandates: { include: { matches: { orderBy: { totalScore: "desc" }, take: 5, include: { proposal: { include: { organization: true } } } } } }, companyDeals: { include: { proposal: { include: { matches: true, milestones: true } }, community: true } }, communityDeals: { include: { proposal: true, company: true } }, documents: true } });
  const isCompany = session.user.role === Role.COMPANY_PIC;
  const disbursements = await prisma.disbursementRequest.findMany({ where: isCompany ? { proposal: { dealRooms: { some: { companyOrgId: orgId } } } } : { proposal: { organizationId: orgId } }, include: { milestone: true, proposal: true }, orderBy: { createdAt: "desc" }, take: 10 });
  const fieldUpdates = await prisma.fieldUpdate.findMany({ where: session.user.role === Role.FIELD_VERIFIER ? { verifierStatus: "PENDING", isGpsValid: true } : { proposal: { organizationId: orgId }, isGpsValid: true, verifierStatus: "VERIFIED", disbursementRequestId: null }, include: { proposal: true }, orderBy: { capturedAt: "desc" }, take: 20 });
  const activeProposals = isCompany ? org.companyDeals.map((deal) => deal.proposal) : org.proposals;
  const deals = isCompany
    ? org.companyDeals.map((deal) => ({ id: deal.id, status: deal.status, proposal: deal.proposal.title, counterpart: deal.community.name, amount: deal.committedAmount.toString() }))
    : org.communityDeals.map((deal) => ({ id: deal.id, status: deal.status, proposal: deal.proposal.title, counterpart: deal.company.name, amount: deal.committedAmount.toString() }));
  return <main className="min-h-screen bg-[#f7f8f2] text-[#18241f]">
    <header className="border-b border-[#123d32]/10 bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4"><Link href="/" className="text-lg font-extrabold text-[#123d32]">EcoGrant <span className="text-[#21845a]">AI</span></Link><div className="text-right"><p className="text-sm font-bold">{org.name}</p><p className="text-xs text-[#718077]">{session.user.role.replaceAll("_", " ")} · {org.verificationTier.replaceAll("_", " ")}</p></div></div></header>
    <div className="mx-auto max-w-7xl px-5 py-9"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-[#21845a]">Workspace</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-[#123d32]">Halo, {session.user.name}</h1><p className="mt-2 text-sm text-[#718077]">Kelola aktivitas iklim, pendanaan, dan bukti dampak organisasi.</p></div>{session.user.role === Role.SUPER_ADMIN && <Link href="/admin/verifications" className="rounded-xl bg-[#123d32] px-4 py-3 text-sm font-bold text-white">Antrean verifikasi KYB</Link>}</div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[["Proposal", String(org.proposals.length)], [isCompany ? "Mandat aktif" : "Dokumen verifikasi", String(isCompany ? org.mandates.filter((x) => x.status === "ACTIVE").length : org.documents.length)], ["Deal room", String(org.companyDeals.length)], ["Termin diproses", String(disbursements.length)]].map(([label, value]) => <div key={label} className="rounded-2xl border border-[#123d32]/10 bg-white p-5"><p className="text-xs font-semibold text-[#718077]">{label}</p><p className="mt-3 text-3xl font-bold text-[#123d32]">{value}</p></div>)}</div>
      <Workspace role={session.user.role} documentCount={org.documents.length} deals={deals} fieldUpdates={fieldUpdates.map((update) => ({ id: update.id, proposalId: update.proposalId, proposal: update.proposal.title, caption: update.caption, mediaUrl: update.mediaUrl, capturedAt: update.capturedAt.toISOString(), distance: update.distanceFromSiteMeters, status: update.verifierStatus }))} proposals={activeProposals.map((proposal) => ({ id: proposal.id, title: proposal.title, category: proposal.climateCategory.replaceAll("_", " "), status: proposal.status, budget: proposal.totalBudget.toString(), co2: proposal.estimatedCo2Ton, milestones: proposal.milestones.map((milestone)=>({id:milestone.id,title:milestone.title,status:milestone.status,amount:milestone.amount.toString()})), matches: proposal.matches.map((match) => ({ score: match.totalScore, reason: match.matchReason, proposalTitle: proposal.title, proposalId: proposal.id, organization: org.name, mandateId: org.mandates[0]?.id ?? "" })) }))} mandates={org.mandates.map((mandate) => ({ id: mandate.id, title: mandate.title, category: mandate.climateCategory, matches: mandate.matches.map((match) => ({ proposalId: match.proposalId, title: match.proposal.title, community: match.proposal.organization.name, score: match.totalScore, reason: match.matchReason })) }))} disbursements={disbursements.map((request) => ({ id: request.id, proposal: request.proposal.title, milestone: request.milestone.title, amount: request.actualExpense.toString(), status: request.status }))} />
    </div>
  </main>;
}
