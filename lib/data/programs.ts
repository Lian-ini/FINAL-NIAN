/** Repository program (proposal) & kandidat pendanaan, dibaca dari Postgres. */
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "../prisma";
import { distanceMeters } from "../format";
import type { Candidate, Program, Sector } from "../domain/types";
import { CATEGORY_SECTOR, DATA_TAG, decimal, programInclude, toProgram } from "./db";

const VISIBLE = ["PUBLISHED", "FUNDED", "COMPLETED"] as const;

export type ProgramFilter = { funderOrgId?: string; communityOrgId?: string; sector?: Sector };

/** Program yang tampil (terbit, didanai, selesai). Terbaru dulu. */
export async function listPrograms(filter: ProgramFilter = {}): Promise<Program[]> {
  "use cache";
  cacheTag(DATA_TAG);
  cacheLife("minutes");
  const rows = await prisma.proposal.findMany({
    where: {
      status: { in: [...VISIBLE] },
      ...(filter.funderOrgId ? { dealRooms: { some: { status: "COMMITTED", companyOrgId: filter.funderOrgId } } } : {}),
      ...(filter.communityOrgId ? { organizationId: filter.communityOrgId } : {}),
    },
    include: programInclude,
    orderBy: { createdAt: "desc" },
  });
  const programs = rows.map(toProgram);
  return filter.sector ? programs.filter((p) => p.sector === filter.sector) : programs;
}

export async function listProgramIds(): Promise<string[]> {
  "use cache";
  cacheTag(DATA_TAG);
  const rows = await prisma.proposal.findMany({ where: { status: { in: [...VISIBLE] } }, select: { id: true } });
  return rows.map((r) => r.id);
}

export async function getProgram(id: string): Promise<Program | null> {
  "use cache";
  cacheTag(DATA_TAG);
  const row = await prisma.proposal.findUnique({ where: { id }, include: programInclude });
  return row ? toProgram(row) : null;
}

/** Program terbaru milik sebuah kelompok (apa pun statusnya, kecuali ditarik). */
export async function getCommunityProgram(orgId: string): Promise<Program | null> {
  "use cache";
  cacheTag(DATA_TAG);
  const row = await prisma.proposal.findFirst({ where: { organizationId: orgId, status: { not: "WITHDRAWN" } }, include: programInclude, orderBy: [{ status: "desc" }, { createdAt: "desc" }] });
  return row ? toProgram(row) : null;
}

/**
 * Inisiatif terbit yang belum punya pendana, dicocokkan dengan fokus CSR perusahaan:
 * sektor mandat (50), kesesuaian anggaran (25), jarak ke lokasi operasi (15), legalitas (10).
 */
export async function listCandidates(companyOrgId: string | null): Promise<Candidate[]> {
  "use cache";
  cacheTag(DATA_TAG);
  const [rows, company] = await Promise.all([
    prisma.proposal.findMany({ where: { status: "PUBLISHED", dealRooms: { none: { status: "COMMITTED" } } }, include: { organization: { select: { name: true, memberCount: true, createdAt: true, verificationTier: true } } }, orderBy: { createdAt: "desc" } }),
    companyOrgId ? prisma.organization.findUnique({ where: { id: companyOrgId }, select: { mandates: { where: { status: "ACTIVE" } }, sites: true } }) : null,
  ]);
  const mandates = company?.mandates ?? [];
  const sites = company?.sites ?? [];
  return rows.map((p): Candidate => {
    const sector = CATEGORY_SECTOR[p.climateCategory];
    const need = decimal(p.totalBudget);
    const reasons: string[] = [];
    let score = 40;
    const themed = mandates.find((m) => CATEGORY_SECTOR[m.climateCategory] === sector);
    if (themed) { score += 30; reasons.push(`Sektor ${sector} sesuai fokus CSR Anda`); }
    const fits = mandates.find((m) => need >= decimal(m.minBudget) && need <= decimal(m.maxBudget));
    if (fits) { score += 15; reasons.push("Anggaran masuk rentang hibah Anda"); }
    if (p.latitude != null && p.longitude != null && sites.length) {
      const km = Math.min(...sites.map((s) => distanceMeters([s.latitude, s.longitude], [p.latitude!, p.longitude!]) / 1000));
      if (km <= 100) { score += 10; reasons.push(`${Math.round(km)} km dari lokasi operasi Anda`); }
    }
    const legal = p.organization.verificationTier !== "UNVERIFIED";
    if (legal) score += 5;
    if (!reasons.length) reasons.push("Inisiatif baru yang terbuka untuk pendanaan");
    reasons.push(p.sdgTargets.length ? `Mendukung ${p.sdgTargets.join(", ")}` : "Mendukung SDG 13");
    return {
      id: p.id,
      title: p.title,
      community: p.organization.name,
      location: [p.village, p.regency, p.province].filter(Boolean).join(", ") || p.location,
      sector,
      need,
      score: Math.min(98, score),
      reasons,
      members: p.organization.memberCount,
      since: p.organization.createdAt.getFullYear(),
      legal,
      photo: p.coverImage || null,
      summary: p.summary,
    };
  }).sort((a, b) => b.score - a.score);
}

/** Diskusi program (DealMessage) dan rincian anggaran (RAB) dari database. */
export async function getProgramThread(programId: string) {
  "use cache";
  cacheTag(DATA_TAG);
  const [messages, rab] = await Promise.all([
    prisma.dealMessage.findMany({ where: { dealRoom: { proposalId: programId } }, orderBy: { createdAt: "asc" }, take: 100, include: { sender: { select: { name: true, role: true } } } }),
    prisma.proposalRABItem.findMany({ where: { proposalId: programId } }),
  ]);
  const ROLE: Record<string, string> = { COMPANY_PIC: "Tim CSR", COMMUNITY_ADMIN: "Komunitas", FIELD_VERIFIER: "Verifikator", SUPER_ADMIN: "Admin" };
  return {
    messages: messages.map((m) => ({ id: m.id, who: m.sender.name, role: ROLE[m.sender.role]!, text: m.message, at: m.createdAt.toISOString(), mine: m.sender.role === "COMPANY_PIC" })),
    budget: rab.map((r) => ({ kategori: r.itemName, Anggaran: r.subtotal.toNumber() })),
  };
}
