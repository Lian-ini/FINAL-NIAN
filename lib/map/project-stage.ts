// Tahap proyek yang ditampilkan ke publik di peta dampak.
// Dipakai bersama oleh server (halaman) dan client (peta), jadi jangan impor modul server di sini.

export const PROJECT_STAGES = ["NEEDS_FUNDING", "PARTIALLY_FUNDED", "IN_PROGRESS", "COMPLETED"] as const;
export type ProjectStage = (typeof PROJECT_STAGES)[number];

export const STAGE_META: Record<ProjectStage, { label: string; description: string; color: string }> = {
  NEEDS_FUNDING: { label: "Butuh dana", description: "Proposal terbit dan belum ada pendana.", color: "#d97706" },
  PARTIALLY_FUNDED: { label: "Sebagian terdanai", description: "Sudah ada pendana, dana belum terpenuhi.", color: "#7c3aed" },
  IN_PROGRESS: { label: "Sedang dikerjakan", description: "Dana terpenuhi, kegiatan lapangan berjalan.", color: "#21845a" },
  COMPLETED: { label: "Selesai", description: "Proyek selesai dan dilaporkan.", color: "#2563eb" },
};

type StageInput = {
  status: string;
  totalBudget: number | string;
  fundedAmount?: number | string | null;
  hasFunders?: boolean;
};

export function getFundedPercent(totalBudget: number | string, fundedAmount?: number | string | null): number {
  const budget = Number(totalBudget);
  if (!(budget > 0)) return 0;
  return Math.min(100, Math.round((Number(fundedAmount ?? 0) / budget) * 100));
}

export function getProjectStage({ status, totalBudget, fundedAmount, hasFunders = false }: StageInput): ProjectStage {
  if (status === "COMPLETED") return "COMPLETED";
  if (status === "FUNDED") return "IN_PROGRESS";
  const percent = getFundedPercent(totalBudget, fundedAmount);
  if (percent >= 100) return "IN_PROGRESS";
  if (percent > 0 || hasFunders) return "PARTIALLY_FUNDED";
  return "NEEDS_FUNDING";
}

/** Ekspresi warna MapLibre berdasarkan properti `stage`. */
export const STAGE_COLOR_EXPRESSION = [
  "match",
  ["get", "stage"],
  ...PROJECT_STAGES.flatMap((stage) => [stage, STAGE_META[stage].color]),
  "#6b776f",
];
