import { Prisma, type VerificationTier } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const tierRank: Record<VerificationTier, number> = { UNVERIFIED: 0, TIER_1_GRASSROOTS: 1, TIER_2_INSTITUTIONAL: 2, CORP_VERIFIED: 3 };
export async function recalculateMatchesForMandate(mandateId: string): Promise<void> {
  const mandate = await prisma.corporateMandate.findUnique({ where: { id: mandateId }, include: { organization: { include: { sites: true } } } });
  if (!mandate) throw new Error("Mandate not found");
  if (!mandate.organization.isActive || mandate.status !== "ACTIVE") {
    await prisma.matchScore.deleteMany({ where: { mandateId } });
    return;
  }
  const proposals = await prisma.proposal.findMany({ where: { status: { in: ["PUBLISHED", "FUNDED"] }, organization: { isActive: true } }, include: { organization: true } });
  for (const proposal of proposals) {
    const nearby = mandate.organization.sites.length ? await prisma.$queryRaw<Array<{ id: string; distanceKm: number }>>(Prisma.sql`
      SELECT s."id", ST_DistanceSphere(
        ST_SetSRID(ST_GeomFromGeoJSON(${JSON.stringify(proposal.polygonGeoJson)}),4326), s."geom"
      ) / 1000 AS "distanceKm" FROM "OperationalSite" s WHERE s."organizationId"=${mandate.organizationId}
      ORDER BY 2 LIMIT 1
    `) : [];
    const distance = nearby[0]?.distanceKm ?? 1000;
    const closestSite = mandate.organization.sites.find((site) => site.id === nearby[0]?.id);
    const geo = distance <= (closestSite?.ring1RadiusKm ?? 10) ? 35 : distance <= (closestSite?.ring2RadiusKm ?? 50) ? 25 : 10;
    const overlap = proposal.sdgTargets.filter((target) => mandate.sdgTargets.includes(target)).length;
    const thematic = (proposal.climateCategory === mandate.climateCategory ? 15 : 0) + (mandate.sdgTargets.length ? 15 * overlap / mandate.sdgTargets.length : 0);
    const withinBudget = proposal.totalBudget.greaterThanOrEqualTo(mandate.minBudget) && proposal.totalBudget.lessThanOrEqualTo(mandate.maxBudget);
    const gapRatio = proposal.totalBudget.lessThan(mandate.minBudget)
      ? mandate.minBudget.minus(proposal.totalBudget).dividedBy(mandate.minBudget).toNumber()
      : proposal.totalBudget.greaterThan(mandate.maxBudget)
        ? proposal.totalBudget.minus(mandate.maxBudget).dividedBy(mandate.maxBudget).toNumber()
        : 0;
    const budget = withinBudget ? 20 : gapRatio <= 0.25 ? 10 : 0;
    const tier = tierRank[proposal.organization.verificationTier] >= tierRank[mandate.minCommunityTier] ? 15 : 0;
    const total = geo + thematic + budget + tier;
    const reason = `${total}% match — ${distance.toFixed(1)} km${closestSite ? ` from ${closestSite.name}` : " from operational sites"} (${distance <= (closestSite?.ring1RadiusKm ?? 10) ? "Ring 1" : distance <= (closestSite?.ring2RadiusKm ?? 50) ? "Ring 2" : "outside Ring 2"}); ${proposal.climateCategory === mandate.climateCategory ? "climate category aligned" : "related climate project"}`;
    await prisma.matchScore.upsert({ where: { mandateId_proposalId: { mandateId, proposalId: proposal.id } }, create: { mandateId, proposalId: proposal.id, totalScore: total, geoScore: geo, thematicScore: thematic, budgetScore: budget, tierScore: tier, distanceKm: distance, matchReason: reason }, update: { totalScore: total, geoScore: geo, thematicScore: thematic, budgetScore: budget, tierScore: tier, distanceKm: distance, matchReason: reason } });
  }
}
