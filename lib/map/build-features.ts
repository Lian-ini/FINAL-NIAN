import type { Polygon } from "geojson";
import { getFundedPercent, getProjectStage } from "./project-stage";
import type { FieldEvidence, ProjectCollection, ProjectFeature } from "./types";

type Numeric = number | string | { toString(): string };

export type ProjectRow = {
  id: string;
  title: string;
  climateCategory: string;
  status: string;
  totalBudget: Numeric;
  fundedAmount: Numeric;
  estimatedCo2Ton: number;
  polygonGeoJson: unknown;
  areaHectares?: number | null;
  location?: string | null;
  orgName?: string | null;
  fieldUpdates?: Array<{ mediaUrl: string; caption: string; capturedAt: Date | string }>;
  funders?: string[];
};

function isPolygon(value: unknown): value is Polygon {
  return typeof value === "object" && value !== null && (value as Polygon).type === "Polygon" && Array.isArray((value as Polygon).coordinates);
}

function toEvidence(update: { mediaUrl: string; caption: string; capturedAt: Date | string }): FieldEvidence {
  const capturedAt = update.capturedAt instanceof Date ? update.capturedAt.toISOString() : update.capturedAt;
  return { mediaUrl: update.mediaUrl, caption: update.caption, capturedAt };
}

/** Mengubah baris proposal (Prisma atau SQL mentah) menjadi fitur GeoJSON siap tampil. */
export function toProjectFeature(row: ProjectRow, { hideBudget = false } = {}): ProjectFeature | null {
  if (!isPolygon(row.polygonGeoJson)) return null;
  const totalBudget = Number(row.totalBudget.toString());
  const fundedAmount = Number(row.fundedAmount.toString());
  const funders = row.funders ?? [];
  return {
    type: "Feature",
    geometry: row.polygonGeoJson,
    properties: {
      id: row.id,
      title: row.title,
      climateCategory: row.climateCategory,
      status: row.status,
      stage: getProjectStage({ status: row.status, totalBudget, fundedAmount, hasFunders: funders.length > 0 }),
      totalBudget: hideBudget ? null : totalBudget,
      fundedAmount: hideBudget ? null : fundedAmount,
      fundedPercent: getFundedPercent(totalBudget, fundedAmount),
      estimatedCo2Ton: row.estimatedCo2Ton,
      areaHectares: row.areaHectares ?? undefined,
      location: row.location || undefined,
      orgName: row.orgName ?? undefined,
      fieldUpdates: (row.fieldUpdates ?? []).map(toEvidence),
      funders,
    },
  };
}

export function toProjectCollection(rows: ProjectRow[], options?: { hideBudget?: boolean }): ProjectCollection {
  return {
    type: "FeatureCollection",
    features: rows.flatMap((row) => toProjectFeature(row, options) ?? []),
  };
}
