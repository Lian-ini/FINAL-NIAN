/**
 * Pemetaan baris Prisma → model domain. Dipakai bersama oleh semua repository di lib/data.
 * Semua nilai Decimal/Date diubah ke number/ISO string supaya aman dikirim ke Client Component
 * dan bisa disimpan oleh "use cache".
 */
import { ClimateCategory, FieldVerificationStatus, MilestoneStatus, Prisma, ProposalStatus } from "@prisma/client";
import type { Activity, Program, ProgramStatus, Sector, VerifyStatus } from "../domain/types";

/** Tag cache semua data dashboard. Mutasi memanggil updateTag(DATA_TAG). */
export const DATA_TAG = "jl-data";

export const CATEGORY_SECTOR: Record<ClimateCategory, Sector> = {
  MANGROVE_BLUE_CARBON: "mangrove",
  REFORESTATION: "reforestasi",
  RENEWABLE_ENERGY: "energi",
  WASTE_CIRCULAR: "sampah",
  WATER_CONSERVATION: "laut",
  OCEAN_CONSERVATION: "laut",
  REGENERATIVE_AGRICULTURE: "pertanian",
};

export const SECTOR_CATEGORY: Record<Sector, ClimateCategory> = {
  mangrove: "MANGROVE_BLUE_CARBON",
  reforestasi: "REFORESTATION",
  energi: "RENEWABLE_ENERGY",
  sampah: "WASTE_CIRCULAR",
  laut: "OCEAN_CONSERVATION",
  pertanian: "REGENERATIVE_AGRICULTURE",
};

export const FIELD_STATUS: Record<FieldVerificationStatus, VerifyStatus> = { PENDING: "ditinjau", VERIFIED: "terverifikasi", REJECTED: "perlu-perbaikan" };

/** Include standar untuk membentuk Program dari Proposal. */
export const programInclude = {
  organization: { select: { name: true, contactName: true, memberCount: true } },
  dealRooms: { where: { status: "COMMITTED" }, select: { companyOrgId: true, company: { select: { name: true } } }, take: 1 },
  milestones: { orderBy: { sequenceNumber: "asc" }, select: { sequenceNumber: true, amount: true, status: true } },
  disbursements: { select: { actualExpense: true } },
  fieldUpdates: { orderBy: { capturedAt: "desc" }, select: { title: true, caption: true, capturedAt: true, verifierStatus: true }, take: 3 },
} satisfies Prisma.ProposalInclude;

export type ProposalRow = Prisma.ProposalGetPayload<{ include: typeof programInclude }>;

const num = (d: Prisma.Decimal | number) => (typeof d === "number" ? d : d.toNumber());

/** Titik tengah poligon (fallback bila proposal lama belum punya latitude/longitude). */
function centroid(geo: Prisma.JsonValue): [number, number] {
  const ring = (geo as { coordinates?: number[][][] } | null)?.coordinates?.[0] ?? [];
  if (!ring.length) return [-2.5, 118];
  const pts = ring.slice(0, -1).length ? ring.slice(0, -1) : ring;
  return [pts.reduce((a, c) => a + c[1]!, 0) / pts.length, pts.reduce((a, c) => a + c[0]!, 0) / pts.length];
}

/** Tahap stepper: Proposal → Disetujui → Termin 1 → Verifikasi → Termin 2 → Selesai. */
function stageOf(p: ProposalRow, funded: boolean) {
  if (p.status === ProposalStatus.COMPLETED) return 5;
  if (!funded) return 0;
  const [m1, m2] = p.milestones;
  if (m2?.status === MilestoneStatus.DISBURSED) return 4;
  if (m1?.status === MilestoneStatus.DISBURSED) return m2 && m2.status !== MilestoneStatus.LOCKED ? 3 : 2;
  return 1;
}

export function toProgram(p: ProposalRow): Program {
  const deal = p.dealRooms[0];
  const funded = !!deal;
  const budget = num(p.totalBudget);
  const disbursed = p.milestones.filter((m) => m.status === MilestoneStatus.DISBURSED).reduce((a, m) => a + num(m.amount), 0);
  const [lat, lng] = p.latitude != null && p.longitude != null ? [p.latitude, p.longitude] : centroid(p.polygonGeoJson);
  const latest = p.fieldUpdates[0];
  const hasIssue = p.fieldUpdates.some((f) => f.verifierStatus === FieldVerificationStatus.REJECTED);
  const status: ProgramStatus = p.status === ProposalStatus.COMPLETED ? "selesai" : !funded || disbursed === 0 ? "menunggu" : hasIssue ? "perlu-perhatian" : "berjalan";
  const sector = CATEGORY_SECTOR[p.climateCategory];
  return {
    id: p.id,
    title: p.title,
    community: p.organization.name,
    leader: p.organization.contactName || "Ketua kelompok",
    village: p.village || p.location,
    regency: p.regency || p.location.split(",").pop()?.trim() || "-",
    province: p.province || "-",
    lat,
    lng,
    sector,
    funder: deal?.company.name ?? "Belum ada pendana",
    budget,
    disbursed,
    spent: p.disbursements.reduce((a, d) => a + num(d.actualExpense), 0),
    progress: p.status === ProposalStatus.COMPLETED ? 100 : Math.min(95, Math.round(10 + (disbursed / Math.max(budget, 1)) * 80)),
    stage: stageOf(p, funded),
    status,
    seedlings: ["mangrove", "reforestasi"].includes(sector) ? p.treeOrUnitCount : 0,
    hectares: p.areaHectares,
    co2: Math.round(p.estimatedCo2Ton),
    beneficiaries: p.beneficiaries,
    members: p.organization.memberCount,
    photo: p.coverImage || null,
    lastActivity: latest ? latest.title || latest.caption : p.status === ProposalStatus.PUBLISHED ? "Proposal terbit, menunggu pendana" : "Program dimulai",
    lastActivityAt: (latest?.capturedAt ?? p.updatedAt).toISOString(),
    startedAt: p.createdAt.toISOString(),
  };
}

export const activitySelect = {
  id: true, proposalId: true, activityType: true, title: true, caption: true, capturedAt: true, mediaUrl: true, extraMedia: true,
  capturedLat: true, capturedLng: true, count: true, unit: true, verifierStatus: true, reportedBy: true, verifiedBy: true, verifiedAt: true, note: true,
} satisfies Prisma.FieldUpdateSelect;

export type FieldRow = Prisma.FieldUpdateGetPayload<{ select: typeof activitySelect }>;

export function toActivity(f: FieldRow): Activity {
  const status: VerifyStatus = f.verifierStatus === "PENDING" && !f.verifiedBy && !f.mediaUrl ? "dilaporkan" : FIELD_STATUS[f.verifierStatus];
  return {
    id: f.id,
    programId: f.proposalId,
    type: f.activityType as Activity["type"],
    title: f.title || f.caption,
    at: f.capturedAt.toISOString(),
    photos: [f.mediaUrl, ...f.extraMedia].filter(Boolean),
    lat: f.capturedLat,
    lng: f.capturedLng,
    count: f.count,
    unit: f.unit,
    status,
    reportedBy: f.reportedBy || "Komunitas",
    verifier: f.verifiedBy ?? undefined,
    verifiedAt: f.verifiedAt?.toISOString(),
    note: f.note ?? undefined,
  };
}

export { num as decimal };
