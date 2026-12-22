import type { Feature, FeatureCollection, Polygon } from "geojson";
import type { ProjectStage } from "./project-stage";

export type FieldEvidence = { mediaUrl: string; caption: string; capturedAt: string };

export type ProjectProperties = {
  id: string;
  title: string;
  climateCategory: string;
  status: string;
  stage: ProjectStage;
  /** `null` jika anggaran disembunyikan (mis. widget embed). */
  totalBudget: number | null;
  fundedAmount: number | null;
  fundedPercent: number;
  estimatedCo2Ton: number;
  areaHectares?: number;
  location?: string;
  orgName?: string;
  fieldUpdates: FieldEvidence[];
  funders: string[];
};

export type ProjectFeature = Feature<Polygon, ProjectProperties>;
export type ProjectCollection = FeatureCollection<Polygon, ProjectProperties>;
