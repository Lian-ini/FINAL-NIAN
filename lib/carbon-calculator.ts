import type { ClimateCategory } from "@prisma/client";

const annualTonPerHectare: Partial<Record<ClimateCategory, number>> = {
  MANGROVE_BLUE_CARBON: 14,
  REFORESTATION: 8.5,
  RENEWABLE_ENERGY: 0.72,
  WASTE_CIRCULAR: 1.8,
  WATER_CONSERVATION: 0.6,
};

export function calculateImpact(category: ClimateCategory, hectares: number, durationMonths: number, units: number): number {
  const areaImpact = (annualTonPerHectare[category] ?? 0) * hectares * durationMonths / 12;
  return Math.round(Math.max(areaImpact, units * 0.002) * 100) / 100;
}
