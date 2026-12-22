import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";
import { Workspace } from "./workspace";
import { AppShell, PageHeading, ROLE_LABEL, StatCard } from "@/app/components/app-shell";

export const instant = false;

export default function DashboardPage() {
  return <Suspense fallback={<main className="min-h-screen bg-canvas px-5 py-16 text-center text-sm text-muted">Memuat workspace…</main>}><DashboardInner /></Suspense>;
}

async function DashboardInner() {
  await connection();
  const session = await auth();
  if (!session?.user) redirect("/login");
  const orgId = session.user.organizationId;
  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: orgId },
    include: {
      sites: { orderBy: { createdAt: "asc" } },
      proposals: {
        orderBy: { updatedAt: "desc" },
        include: {
          matches: { orderBy: { totalScore: "desc" }, take: 4 },
          milestones: { orderBy: { sequenceNumber: "asc" } },
          rabItems: true,
        },
      },
      mandates: {
        include: {
          matches: {
            orderBy: { totalScore: "desc" },
            take: 5,
            include: { proposal: { include: { organization: true } } },
          },
        },
      },
      companyDeals: { include: { proposal: { include: { matches: true, milestones: true, rabItems: true } }, community: true } },
      communityDeals: { include: { proposal: true, company: true } },
      documents: true,
    },
  });
  const isCompany = session.user.role === Role.COMPANY_PIC;
  const disbursements = await prisma.disbursementRequest.findMany({
    where: isCompany
      ? { proposal: { dealRooms: { some: { companyOrgId: orgId } } } }
      : { proposal: { organizationId: orgId } },
    include: { milestone: true, proposal: true },
    orderBy: { createdAt: "desc" },
    take: 10,
  });
  const fieldUpdates = await prisma.fieldUpdate.findMany({
    where:
      session.user.role === Role.FIELD_VERIFIER
        ? { verifierStatus: "PENDING", isGpsValid: true }
        : { proposal: { organizationId: orgId }, isGpsValid: true, verifierStatus: "VERIFIED", disbursementRequestId: null },
    include: { proposal: true },
    orderBy: { capturedAt: "desc" },
    take: 20,
  });
  const activeProposals = isCompany ? org.companyDeals.map((deal) => deal.proposal) : org.proposals;
  const deals = isCompany
    ? org.companyDeals.map((deal) => ({ id: deal.id, status: deal.status, proposal: deal.proposal.title, counterpart: deal.community.name, amount: deal.committedAmount.toString() }))
    : org.communityDeals.map((deal) => ({ id: deal.id, status: deal.status, proposal: deal.proposal.title, counterpart: deal.company.name, amount: deal.committedAmount.toString() }));
  const dealCount = isCompany ? org.companyDeals.length : org.communityDeals.length;

  const stats: Array<[string, string]> = [
    ["Proposal", String(org.proposals.length)],
    [isCompany ? "Mandat aktif" : "Dokumen verifikasi", String(isCompany ? org.mandates.filter((x) => x.status === "ACTIVE").length : org.documents.length)],
    ["Deal room", String(dealCount)],
    ["Termin diproses", String(disbursements.length)],
  ];

  return (
    <AppShell active="dashboard">
      <PageHeading
        eyebrow={`Workspace · ${ROLE_LABEL[session.user.role as Role]}`}
        title={`Halo, ${session.user.name}`}
        description="Kelola aktivitas iklim, pendanaan, dan bukti dampak organisasi."
      />
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([label, value]) => <StatCard key={label} label={label} value={value} />)}
      </div>
        <Workspace
          role={session.user.role}
          documentCount={org.documents.length}
          deals={deals}
          fieldUpdates={fieldUpdates.map((update) => ({
            id: update.id,
            proposalId: update.proposalId,
            proposal: update.proposal.title,
            caption: update.caption,
            mediaUrl: update.mediaUrl,
            capturedAt: update.capturedAt.toISOString(),
            distance: update.distanceFromSiteMeters,
            status: update.verifierStatus,
          }))}
          proposals={activeProposals.map((proposal) => ({
            id: proposal.id,
            title: proposal.title,
            summary: proposal.summary,
            category: proposal.climateCategory.replaceAll("_", " "),
            climateCategory: proposal.climateCategory,
            sdgTargets: proposal.sdgTargets,
            status: proposal.status,
            budget: proposal.totalBudget.toString(),
            fundedAmount: proposal.fundedAmount.toString(),
            co2: proposal.estimatedCo2Ton,
            treeOrUnitCount: proposal.treeOrUnitCount,
            durationMonths: proposal.durationMonths,
            areaHectares: proposal.areaHectares,
            polygonGeoJson: JSON.stringify(proposal.polygonGeoJson),
            rabItems: (proposal.rabItems ?? []).map((item) => ({
              category: item.category,
              itemName: item.itemName,
              quantity: Number(item.quantity),
              unit: item.unit,
              unitPrice: Number(item.unitPrice),
            })),
            milestones: (proposal.milestones ?? []).map((milestone) => ({
              id: milestone.id,
              title: milestone.title,
              status: milestone.status,
              amount: milestone.amount.toString(),
              percentage: milestone.percentage,
              deliverables: milestone.deliverables,
            })),
            matches: (proposal.matches ?? []).map((match) => ({
              score: match.totalScore,
              reason: match.matchReason,
              proposalTitle: proposal.title,
              proposalId: proposal.id,
              organization: org.name,
              mandateId: org.mandates[0]?.id ?? "",
            })),
          }))}
          mandates={org.mandates.map((mandate) => ({
            id: mandate.id,
            title: mandate.title,
            category: mandate.climateCategory,
            status: mandate.status,
            sdgTargets: mandate.sdgTargets,
            minBudget: mandate.minBudget.toString(),
            maxBudget: mandate.maxBudget.toString(),
            targetCo2Ton: mandate.targetCo2Ton,
            minCommunityTier: mandate.minCommunityTier,
            matches: mandate.matches.map((match) => ({
              proposalId: match.proposalId,
              title: match.proposal.title,
              community: match.proposal.organization.name,
              score: match.totalScore,
              reason: match.matchReason,
            })),
          }))}
          sites={org.sites.map((site) => ({
            id: site.id,
            name: site.name,
            siteType: site.siteType,
            latitude: site.latitude,
            longitude: site.longitude,
            ring1RadiusKm: site.ring1RadiusKm,
            ring2RadiusKm: site.ring2RadiusKm,
          }))}
          disbursements={disbursements.map((request) => ({
            id: request.id,
            proposal: request.proposal.title,
            milestone: request.milestone.title,
            amount: request.actualExpense.toString(),
            status: request.status,
          }))}
        />
    </AppShell>
  );
}
