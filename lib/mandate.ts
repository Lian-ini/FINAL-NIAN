/** Mandat CSR aktif dibutuhkan untuk mendanai program dan mencocokkan inisiatif. */
import { prisma } from "./prisma";
import { SECTOR_CATEGORY } from "./data/db";
import type { Sector } from "./domain/types";

export async function syncMandate(organizationId: string, sectors: string[] = [], budget?: number | null) {
  const category = SECTOR_CATEGORY[(sectors[0] as Sector) ?? "mangrove"] ?? "MANGROVE_BLUE_CARBON";
  const max = budget && budget > 0 ? budget : 1_000_000_000;
  const current = await prisma.corporateMandate.findFirst({ where: { organizationId, status: "ACTIVE" }, orderBy: { createdAt: "asc" } });
  if (current) return prisma.corporateMandate.update({ where: { id: current.id }, data: { climateCategory: category, maxBudget: max } });
  return prisma.corporateMandate.create({ data: { organizationId, title: "Mandat CSR iklim", climateCategory: category, sdgTargets: ["SDG 13"], minBudget: 0, maxBudget: max, targetCo2Ton: 100 } });
}
