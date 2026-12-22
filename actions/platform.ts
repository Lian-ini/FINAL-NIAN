"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { z } from "zod";
import { ClimateCategory, DocumentType, DisbursementStatus, LedgerEntryType, MandateStatus, OrganizationType, ProposalStatus, RABCategory, ReviewStatus, Role, SiteType, VerificationTier, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { DATA_TAG } from "@/lib/data/db";
import { requireRole } from "@/lib/rbac";
import { recalculateMatchesForMandate } from "@/lib/matchmaking";
import { calculateImpact } from "@/lib/carbon-calculator";
import { storeFile } from "@/lib/files";
import { syncMandate } from "@/lib/mandate";
import { getPlatformRules } from "@/lib/settings";
import * as exifr from "exifr";
import sharp from "sharp";
import { booleanPointInPolygon, distance, lineString, nearestPointOnLine, point } from "@turf/turf";

export type ActionResult<T> = { success: true; data: T } | { success: false; error: string };
const result = <T>(data: T): ActionResult<T> => ({ success: true, data });
const requireApprover = (actor: { teamRole: string | null }) => { if (actor.teamRole === "Viewer") throw new Error("Peran Viewer hanya bisa melihat. Minta Admin atau Approver."); };
const failure = (error: unknown): ActionResult<never> => ({ success: false, error: error instanceof Error ? error.message : "Permintaan gagal diproses" });

/** Poligon persegi di sekitar titik lokasi, luas mengikuti hektar (minimal ±0,04 ha). */
function polygonAround(lat: number, lng: number, hectares: number) {
  const half = Math.max(Math.sqrt(Math.max(hectares, 0.04) * 10_000) / 2, 20) / 111_320;
  const dLng = half / Math.max(Math.cos((lat * Math.PI) / 180), 0.1);
  return { type: "Polygon" as const, coordinates: [[[lng - dLng, lat - half], [lng + dLng, lat - half], [lng + dLng, lat + half], [lng - dLng, lat + half], [lng - dLng, lat - half]]] };
}

function bumpDataCache() {
  try { updateTag(DATA_TAG); } catch { /* di luar konteks request (mis. skrip) */ }
}

export async function registerOrganization(input: unknown): Promise<ActionResult<{ organizationId: string }>> {
  try {
    const parsed = z.object({ name: z.string().min(2), slug: z.string().regex(/^[a-z0-9-]+$/), email: z.string().email(), password: z.string().min(10), personName: z.string().min(2), type: z.enum(["COMMUNITY", "CORPORATE"]), description: z.string().max(2000).default("") }).parse(input);
    const bcrypt = await import("bcryptjs");
    const org = await prisma.organization.create({ data: { name: parsed.name, slug: parsed.slug, description: parsed.description, type: parsed.type as OrganizationType, users: { create: { email: parsed.email, name: parsed.personName, passwordHash: await bcrypt.hash(parsed.password, 12), role: parsed.type === "COMMUNITY" ? Role.COMMUNITY_ADMIN : Role.COMPANY_PIC } } } });
    if (org.type === "CORPORATE") await syncMandate(org.id);
    bumpDataCache();
    return result({ organizationId: org.id });
  } catch (error) { return failure(error); }
}

export async function uploadVerificationDocument(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.COMMUNITY_ADMIN, Role.COMPANY_PIC]);
  try {
    const data = z.object({ docType: z.nativeEnum(DocumentType), filename: z.string().min(1).max(150), mimeType: z.enum(["application/pdf", "image/jpeg", "image/png"]), fileBase64: z.string().min(100).max(16_000_000) }).parse(input);
    const file = Buffer.from(data.fileBase64.replace(/^data:[^;]+;base64,/, ""), "base64");
    const signatureValid = data.mimeType === "application/pdf" ? file.subarray(0, 5).toString("ascii") === "%PDF-" : data.mimeType === "image/jpeg" ? file[0] === 0xff && file[1] === 0xd8 && file[2] === 0xff : file.subarray(0, 8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]));
    if (!signatureValid) throw new Error("Isi file tidak cocok dengan jenis dokumen yang dipilih");
    const stored = await storeFile({ data: file, mimeType: data.mimeType, organizationId: actor.organizationId, isPrivate: true });
    const document = await prisma.verificationDocument.create({ data: { organizationId: actor.organizationId, docType: data.docType, fileUrl: stored.url, mimeType: data.mimeType } });
    return result({ id: document.id });
  } catch (error) { return failure(error); }
}

export async function listVerificationQueue(): Promise<ActionResult<unknown>> {
  await requireRole([Role.SUPER_ADMIN]);
  try { return result(await prisma.verificationDocument.findMany({ where: { status: ReviewStatus.PENDING }, include: { organization: true }, orderBy: { createdAt: "asc" } })); } catch (error) { return failure(error); }
}

export async function reviewVerification(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.SUPER_ADMIN]);
  try {
    const data = z.object({ documentId: z.string(), status: z.enum(["APPROVED", "REJECTED"]), reviewerNotes: z.string().max(2000), verificationTier: z.nativeEnum(VerificationTier).optional() }).parse(input);
    const doc = await prisma.verificationDocument.findUniqueOrThrow({ where: { id: data.documentId } });
    const updated = await prisma.$transaction(async (tx) => {
      const verification = await tx.verificationDocument.update({ where: { id: doc.id }, data: { status: data.status, reviewerNotes: data.reviewerNotes, verifiedAt: new Date() } });
      const organization = data.status === "APPROVED" && data.verificationTier ? await tx.organization.update({ where: { id: doc.organizationId }, data: { verificationTier: data.verificationTier } }) : null;
      await tx.auditLog.create({ data: { userId: actor.id, organizationId: doc.organizationId, action: "KYB_DOCUMENT_REVIEWED", entityType: "VerificationDocument", entityId: doc.id, oldValue: { status: doc.status }, newValue: { status: data.status, tier: organization?.verificationTier } } });
      return verification;
    });
    return result({ id: updated.id });
  } catch (error) { return failure(error); }
}

export async function saveMandate(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.COMPANY_PIC]);
  try {
    const data = z.object({ id: z.string().optional(), title: z.string().min(4), climateCategory: z.nativeEnum(ClimateCategory), sdgTargets: z.array(z.string()).min(1), minBudget: z.coerce.number().nonnegative(), maxBudget: z.coerce.number().positive(), targetCo2Ton: z.coerce.number().positive(), minCommunityTier: z.nativeEnum(VerificationTier) }).refine((v) => v.maxBudget >= v.minBudget, "Budget maksimum harus lebih besar dari minimum").parse(input);
    const mandate = data.id ? await prisma.corporateMandate.update({ where: { id: data.id, organizationId: actor.organizationId }, data: { title: data.title, climateCategory: data.climateCategory, sdgTargets: data.sdgTargets, minBudget: data.minBudget, maxBudget: data.maxBudget, targetCo2Ton: data.targetCo2Ton, minCommunityTier: data.minCommunityTier } }) : await prisma.corporateMandate.create({ data: { title: data.title, climateCategory: data.climateCategory, sdgTargets: data.sdgTargets, minBudget: data.minBudget, maxBudget: data.maxBudget, targetCo2Ton: data.targetCo2Ton, minCommunityTier: data.minCommunityTier, organizationId: actor.organizationId } });
    await recalculateMatchesForMandate(mandate.id);
    return result({ id: mandate.id });
  } catch (error) { return failure(error); }
}

export async function saveOperationalSite(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.COMPANY_PIC]);
  try {
    const data = z.object({ id: z.string().optional(), name: z.string().min(2), siteType: z.nativeEnum(SiteType), latitude: z.coerce.number().min(-90).max(90), longitude: z.coerce.number().min(-180).max(180), ring1RadiusKm: z.coerce.number().positive(), ring2RadiusKm: z.coerce.number().positive() }).refine((v) => v.ring2RadiusKm >= v.ring1RadiusKm).parse(input);
    const { id, ...siteData } = data;
    const site = id
      ? await prisma.operationalSite.update({ where: { id, organizationId: actor.organizationId }, data: siteData })
      : await prisma.operationalSite.create({ data: { ...siteData, organizationId: actor.organizationId } });
    await prisma.$executeRaw(Prisma.sql`UPDATE "OperationalSite" SET "geom"=ST_SetSRID(ST_MakePoint(${data.longitude},${data.latitude}),4326) WHERE "id"=${site.id}`);
    const mandates = await prisma.corporateMandate.findMany({ where: { organizationId: actor.organizationId, status: MandateStatus.ACTIVE }, select: { id: true } });
    await Promise.all(mandates.map(({ id }) => recalculateMatchesForMandate(id)));
    return result({ id: site.id });
  } catch (error) { return failure(error); }
}

const proposalInput = z.object({
  title: z.string().min(5), summary: z.string().min(20), climateCategory: z.nativeEnum(ClimateCategory), sdgTargets: z.array(z.string()).min(1),
  totalBudget: z.coerce.number().positive(), treeOrUnitCount: z.coerce.number().int().positive(), durationMonths: z.coerce.number().int().positive(),
  areaHectares: z.coerce.number().positive(),
  polygonGeoJson: z.object({ type: z.literal("Polygon"), coordinates: z.array(z.array(z.array(z.number()).min(2))).min(1) }).optional(),
  latitude: z.coerce.number().min(-90).max(90).optional(), longitude: z.coerce.number().min(-180).max(180).optional(),
  village: z.string().max(200).optional(), regency: z.string().max(200).optional(), province: z.string().max(200).optional(), location: z.string().max(400).optional(),
  coverImage: z.string().max(500).optional(), beneficiaries: z.coerce.number().int().nonnegative().optional(),
  publish: z.boolean().optional(),
  rabItems: z.array(z.object({ category: z.nativeEnum(RABCategory), itemName: z.string().min(2), quantity: z.coerce.number().positive(), unit: z.string().min(1), unitPrice: z.coerce.number().nonnegative() })).min(1),
  milestones: z.array(z.object({ title: z.string().min(2), percentage: z.coerce.number().int().positive(), deliverables: z.string().min(2) })).min(2).max(3),
});

type ProposalPayload = z.infer<typeof proposalInput>;
function resolveLocation(data: ProposalPayload) {
  const polygon = data.polygonGeoJson ?? (data.latitude != null && data.longitude != null ? polygonAround(data.latitude, data.longitude, data.areaHectares) : null);
  if (!polygon) throw new Error("Pilih lokasi di peta terlebih dahulu");
  const location = data.location?.trim() || [data.village, data.regency, data.province].map((v) => v?.trim()).filter(Boolean).join(", ");
  return { polygon, location, village: data.village?.trim() || location, regency: data.regency?.trim() || "-", province: data.province?.trim() || "-", coverImage: data.coverImage?.trim() || "/images/mangrove-project.jpg" };
}

export async function saveProposal(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.COMMUNITY_ADMIN]);
  try {
    const data = proposalInput.parse(input);
    const adminTotal = data.rabItems.filter((item) => item.category === RABCategory.ADMIN).reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const rabTotal = data.rabItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    if (adminTotal > data.totalBudget * 0.1) throw new Error("Anggaran administrasi maksimal 10% dari total dana");
    if (Math.abs(data.milestones.reduce((sum, item) => sum + item.percentage, 0) - 100) > 0) throw new Error("Total persentase termin harus tepat 100%");
    if (Math.abs(rabTotal - data.totalBudget) > 1) throw new Error("Total RAB harus sama dengan total anggaran proposal");
    const rabItems = data.rabItems.map((item) => ({ ...item, subtotal: item.quantity * item.unitPrice }));
    const milestones = data.milestones.map((item, index) => ({ ...item, sequenceNumber: index + 1, amount: data.totalBudget * item.percentage / 100, status: index === 0 ? "READY_FOR_CLAIM" as const : "LOCKED" as const }));
    const loc = resolveLocation(data);
    const status = data.publish ? ProposalStatus.PUBLISHED : ProposalStatus.DRAFT;
    const proposal = await prisma.proposal.create({ data: { organizationId: actor.organizationId, title: data.title, summary: data.summary, climateCategory: data.climateCategory, sdgTargets: data.sdgTargets, status, location: loc.location, village: loc.village, regency: loc.regency, province: loc.province, latitude: data.latitude ?? null, longitude: data.longitude ?? null, coverImage: loc.coverImage, beneficiaries: data.beneficiaries ?? 0, totalBudget: data.totalBudget, estimatedCo2Ton: calculateImpact(data.climateCategory, data.areaHectares, data.durationMonths, data.treeOrUnitCount), treeOrUnitCount: data.treeOrUnitCount, durationMonths: data.durationMonths, areaHectares: data.areaHectares, polygonGeoJson: loc.polygon, rabItems: { create: rabItems }, milestones: { create: milestones } } });
    await prisma.$executeRaw(Prisma.sql`UPDATE "Proposal" SET "geom"=ST_SetSRID(ST_GeomFromGeoJSON(${JSON.stringify(loc.polygon)}),4326) WHERE "id"=${proposal.id}`);
    await prisma.auditLog.create({ data: { userId: actor.id, organizationId: actor.organizationId, action: status === ProposalStatus.PUBLISHED ? "PROPOSAL_PUBLISHED" : "PROPOSAL_CREATED", entityType: "Proposal", entityId: proposal.id, newValue: { title: proposal.title, status: proposal.status, location: loc.location } } });
    if (status === ProposalStatus.PUBLISHED) {
      const mandates = await prisma.corporateMandate.findMany({ where: { status: MandateStatus.ACTIVE }, select: { id: true } });
      await Promise.all(mandates.map(({ id }) => recalculateMatchesForMandate(id)));
    }
    bumpDataCache();
    return result({ id: proposal.id });
  } catch (error) { return failure(error); }
}

export async function updateProposalDraft(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.COMMUNITY_ADMIN]);
  try {
    const { id, ...data } = proposalInput.extend({ id: z.string() }).parse(input);
    const existing = await prisma.proposal.findFirst({ where: { id, organizationId: actor.organizationId } });
    if (!existing || existing.status !== ProposalStatus.DRAFT) throw new Error("Proposal terkunci dan hanya draft yang dapat diedit");
    const loc = resolveLocation(data);
    const adminTotal = data.rabItems.filter((item) => item.category === RABCategory.ADMIN).reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const rabTotal = data.rabItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    if (adminTotal > data.totalBudget * 0.1 || Math.abs(rabTotal - data.totalBudget) > 1 || data.milestones.reduce((sum, item) => sum + item.percentage, 0) !== 100) throw new Error("Periksa batas RAB administrasi, total RAB, dan persentase termin");
    const updated = await prisma.$transaction(async (tx) => {
      await tx.proposalRABItem.deleteMany({ where: { proposalId: id } });
      await tx.proposalMilestone.deleteMany({ where: { proposalId: id } });
      const rabItems = data.rabItems.map((item) => ({ ...item, subtotal: item.quantity * item.unitPrice }));
      const milestones = data.milestones.map((item, index) => ({ ...item, sequenceNumber: index + 1, amount: data.totalBudget * item.percentage / 100, status: index === 0 ? "READY_FOR_CLAIM" as const : "LOCKED" as const }));
      const proposal = await tx.proposal.update({ where: { id }, data: { title: data.title, summary: data.summary, climateCategory: data.climateCategory, sdgTargets: data.sdgTargets, location: loc.location, village: loc.village, regency: loc.regency, province: loc.province, latitude: data.latitude ?? existing.latitude, longitude: data.longitude ?? existing.longitude, coverImage: loc.coverImage, ...(data.beneficiaries != null ? { beneficiaries: data.beneficiaries } : {}), totalBudget: data.totalBudget, estimatedCo2Ton: calculateImpact(data.climateCategory, data.areaHectares, data.durationMonths, data.treeOrUnitCount), treeOrUnitCount: data.treeOrUnitCount, durationMonths: data.durationMonths, areaHectares: data.areaHectares, polygonGeoJson: loc.polygon, rabItems: { create: rabItems }, milestones: { create: milestones } } });
      await tx.$executeRaw(Prisma.sql`UPDATE "Proposal" SET "geom"=ST_SetSRID(ST_GeomFromGeoJSON(${JSON.stringify(loc.polygon)}),4326) WHERE "id"=${id}`);
      await tx.auditLog.create({ data: { userId: actor.id, organizationId: actor.organizationId, action: "PROPOSAL_REVISED", entityType: "Proposal", entityId: id, oldValue: { title: existing.title, totalBudget: existing.totalBudget.toString(), estimatedCo2Ton: existing.estimatedCo2Ton }, newValue: { title: proposal.title, totalBudget: proposal.totalBudget.toString(), estimatedCo2Ton: proposal.estimatedCo2Ton } } });
      return proposal;
    });
    bumpDataCache();
    return result({ id: updated.id });
  } catch (error) { return failure(error); }
}

export async function publishProposal(id: string): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.COMMUNITY_ADMIN]);
  try {
    const proposal = await prisma.proposal.update({ where: { id, organizationId: actor.organizationId, status: ProposalStatus.DRAFT }, data: { status: ProposalStatus.PUBLISHED } });
    await prisma.auditLog.create({ data: { userId: actor.id, organizationId: actor.organizationId, action: "PROPOSAL_PUBLISHED", entityType: "Proposal", entityId: id, oldValue: { status: ProposalStatus.DRAFT }, newValue: { status: ProposalStatus.PUBLISHED } } });
    const mandates = await prisma.corporateMandate.findMany({ where: { status: MandateStatus.ACTIVE }, select: { id: true } });
    await Promise.all(mandates.map(({ id: mandateId }) => recalculateMatchesForMandate(mandateId)));
    bumpDataCache();
    return result({ id: proposal.id });
  } catch (error) { return failure(error); }
}

export async function fundProposal(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.COMPANY_PIC]);
  try {
    requireApprover(actor);
    const data = z.object({ proposalId: z.string(), amount: z.coerce.number().positive(), terms: z.union([z.literal(2), z.literal(3)]).optional() }).parse(input);
    const rules = await getPlatformRules();
    const deal = await prisma.$transaction(async (tx) => {
      const proposal = await tx.proposal.findFirst({ where: { id: data.proposalId, status: { in: [ProposalStatus.PUBLISHED, ProposalStatus.FUNDED] }, organization: { isActive: true } } });
      if (!proposal) throw new Error("Proposal tidak ditemukan atau sudah tidak tersedia");
      if (proposal.organizationId === actor.organizationId) throw new Error("Tidak dapat mendanai proposal organisasi sendiri");
      const alreadyFunded = proposal.fundedAmount.toNumber();
      const remaining = proposal.totalBudget.toNumber() - alreadyFunded;
      if (data.amount > remaining + 0.01) throw new Error(`Komitmen melebihi sisa kebutuhan proposal (sisa Rp ${Math.max(0, remaining).toLocaleString("id-ID")})`);
      const mandate = await tx.corporateMandate.findFirst({ where: { organizationId: actor.organizationId, status: MandateStatus.ACTIVE }, orderBy: { createdAt: "asc" } });
      if (!mandate) throw new Error("Belum ada mandat CSR aktif. Atur mandat terlebih dahulu.");
      const room = await tx.dealRoom.create({
        data: {
          mandateId: mandate.id, proposalId: proposal.id, companyOrgId: actor.organizationId, communityOrgId: proposal.organizationId,
          status: "COMMITTED", committedAmount: data.amount,
          messages: { create: { senderId: actor.id, message: `Kami berkomitmen mendanai Rp ${data.amount.toLocaleString("id-ID")} untuk proposal ini.` } },
        },
      });
      if (data.terms && !(await tx.proposalMilestone.count({ where: { proposalId: proposal.id, OR: [{ status: "DISBURSED" }, { disbursements: { some: {} } }] } }))) {
        const plan = data.terms === 2 ? [60, 40] : [40, 35, 25];
        const total = proposal.totalBudget.toNumber();
        await tx.proposalMilestone.deleteMany({ where: { proposalId: proposal.id } });
        await tx.proposalMilestone.createMany({ data: plan.map((percentage, i) => ({ proposalId: proposal.id, sequenceNumber: i + 1, title: i === 0 ? "Persiapan & pelaksanaan" : i === plan.length - 1 ? "Pemeliharaan & laporan akhir" : "Pelaksanaan lanjutan", percentage, amount: Math.round(total * percentage / 100), deliverables: "Laporan kegiatan", status: i === 0 ? "READY_FOR_CLAIM" as const : "LOCKED" as const })) });
      }
      const newFunded = alreadyFunded + data.amount;
      await tx.proposal.update({ where: { id: proposal.id }, data: { fundedAmount: newFunded, status: newFunded >= proposal.totalBudget.toNumber() - 0.01 ? ProposalStatus.FUNDED : undefined } });
      const fee = Math.round(data.amount * rules.fee) / 100;
      await tx.escrowLedger.createMany({ data: [
        { dealRoomId: room.id, proposalId: proposal.id, entryType: LedgerEntryType.DEPOSIT, amount: data.amount, referenceCode: `DEP-${randomUUID()}`, notes: "Simulated gross escrow deposit; invoice issued" },
        { dealRoomId: room.id, proposalId: proposal.id, entryType: LedgerEntryType.PLATFORM_FEE, amount: fee, referenceCode: `FEE-${randomUUID()}`, notes: `${rules.fee}% platform fee deducted from escrow` },
      ].filter((entry) => entry.amount > 0) });
      await tx.auditLog.create({ data: { userId: actor.id, organizationId: actor.organizationId, action: "PROPOSAL_FUNDED", entityType: "DealRoom", entityId: room.id, newValue: { proposalId: proposal.id, amount: data.amount } } });
      return room;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    bumpDataCache();
    return result({ id: deal.id });
  } catch (error) { return failure(error); }
}

export async function openDealRoom(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.COMPANY_PIC]);
  try {
    const data = z.object({ mandateId: z.string(), proposalId: z.string(), message: z.string().min(1).max(4000) }).parse(input);
    const [mandate, proposal] = await Promise.all([prisma.corporateMandate.findFirst({ where: { id: data.mandateId, organizationId: actor.organizationId, status: MandateStatus.ACTIVE } }), prisma.proposal.findFirst({ where: { id: data.proposalId, status: { in: [ProposalStatus.PUBLISHED, ProposalStatus.FUNDED] }, organization: { isActive: true } } })]);
    if (!mandate || !proposal) throw new Error("Mandate atau proposal tidak ditemukan");
    const deal = await prisma.dealRoom.create({ data: { mandateId: mandate.id, proposalId: proposal.id, companyOrgId: actor.organizationId, communityOrgId: proposal.organizationId, messages: { create: { senderId: actor.id, message: data.message } } } });
    bumpDataCache();
    return result({ id: deal.id });
  } catch (error) { return failure(error); }
}

export async function commitDeal(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.COMPANY_PIC]);
  try {
    requireApprover(actor);
    const data = z.object({ dealRoomId: z.string(), amount: z.coerce.number().positive() }).parse(input);
    const deal = await prisma.$transaction(async (tx) => {
      const room = await tx.dealRoom.findFirst({ where: { id: data.dealRoomId, companyOrgId: actor.organizationId }, include: { proposal: true } });
      if (!room || room.status !== "TERM_SHEET_SENT") throw new Error("Deal Room harus mencapai tahap term sheet sebelum komitmen");
      // Co-funding guard: fundedAmount is the single source of truth for money
      // already committed by all companies. Serializable isolation prevents two
      // companies from over-committing the same slot concurrently.
      const alreadyFunded = room.proposal.fundedAmount.toNumber();
      const remaining = room.proposal.totalBudget.toNumber() - alreadyFunded;
      if (data.amount > remaining) throw new Error(`Komitmen melebihi sisa anggaran proposal (sisa Rp ${remaining.toLocaleString("id-ID")})`);
      const updated = await tx.dealRoom.update({ where: { id: room.id }, data: { status: "COMMITTED", committedAmount: data.amount } });
      const newFunded = alreadyFunded + data.amount;
      await tx.proposal.update({
        where: { id: room.proposalId },
        data: {
          fundedAmount: newFunded,
          status: newFunded >= room.proposal.totalBudget.toNumber() ? ProposalStatus.FUNDED : undefined,
        },
      });
      const fee = Math.round(data.amount * 0.05 * 100) / 100;
      await tx.escrowLedger.createMany({ data: [{ dealRoomId: room.id, proposalId: room.proposalId, entryType: LedgerEntryType.DEPOSIT, amount: data.amount, referenceCode: `DEP-${randomUUID()}`, notes: "Simulated gross escrow deposit; invoice issued" }, { dealRoomId: room.id, proposalId: room.proposalId, entryType: LedgerEntryType.PLATFORM_FEE, amount: fee, referenceCode: `FEE-${randomUUID()}`, notes: "5% platform fee deducted from escrow" }] });
      return updated;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    bumpDataCache();
    return result({ id: deal.id });
  } catch (error) { return failure(error); }
}

export async function requestDisbursement(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.COMMUNITY_ADMIN]);
  try {
    const data = z.object({ milestoneId: z.string(), actualExpense: z.coerce.number().positive(), receiptUrls: z.array(z.string().url()).min(1), fieldUpdateIds: z.array(z.string()).min(1) }).parse(input);
    const milestone = await prisma.proposalMilestone.findFirst({ where: { id: data.milestoneId, proposal: { organizationId: actor.organizationId }, status: "READY_FOR_CLAIM" }, include: { proposal: true } });
    if (!milestone || data.actualExpense > milestone.amount.toNumber()) throw new Error("Termin tidak tersedia atau nominal melebihi anggaran termin");
    const evidence = await prisma.fieldUpdate.findMany({ where: { id: { in: data.fieldUpdateIds }, proposalId: milestone.proposalId, isGpsValid: true, verifierStatus: "VERIFIED", disbursementRequestId: null }, select: { id: true } });
    if (evidence.length !== new Set(data.fieldUpdateIds).size) throw new Error("Pilih bukti lapangan GPS yang valid, telah diverifikasi, dan belum pernah digunakan");
    const request = await prisma.$transaction(async (tx) => {
      const created = await tx.disbursementRequest.create({ data: { milestoneId: data.milestoneId, actualExpense: data.actualExpense, receiptUrls: data.receiptUrls, proposalId: milestone.proposalId } });
      const attached = await tx.fieldUpdate.updateMany({ where: { id: { in: data.fieldUpdateIds }, disbursementRequestId: null }, data: { disbursementRequestId: created.id } });
      if (attached.count !== new Set(data.fieldUpdateIds).size) throw new Error("Salah satu bukti lapangan sudah digunakan oleh pengajuan lain");
      await tx.proposalMilestone.update({ where: { id: milestone.id }, data: { status: "UNDER_REVIEW" } });
      return created;
    });
    return result({ id: request.id });
  } catch (error) { return failure(error); }
}

export async function verifyFieldUpdate(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.FIELD_VERIFIER]);
  try {
    const data = z.object({ id: z.string(), status: z.enum(["VERIFIED", "REJECTED"]), note: z.string().max(2000).optional(), counted: z.coerce.number().int().nonnegative().optional() }).parse(input);
    const evidence = await prisma.fieldUpdate.findUniqueOrThrow({ where: { id: data.id } });
    if (!evidence.isGpsValid) throw new Error("Bukti dengan GPS tidak valid tidak dapat diverifikasi");
    const reviewer = await prisma.user.findUnique({ where: { id: actor.id }, select: { name: true } });
    const updated = await prisma.fieldUpdate.update({ where: { id: data.id, verifierStatus: "PENDING" }, data: { verifierStatus: data.status, verifiedBy: reviewer?.name ?? "Verifikator", verifiedAt: new Date(), note: data.note ?? null, ...(data.counted != null ? { count: data.counted } : {}) } });
    await prisma.auditLog.create({ data: { userId: actor.id, organizationId: actor.organizationId, action: "FIELD_EVIDENCE_REVIEWED", entityType: "FieldUpdate", entityId: updated.id, oldValue: { verifierStatus: evidence.verifierStatus }, newValue: { verifierStatus: updated.verifierStatus, note: data.note ?? null } } });
    bumpDataCache();
    return result({ id: updated.id });
  } catch (error) { return failure(error); }
}

export async function reviewDisbursement(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.FIELD_VERIFIER, Role.COMPANY_PIC]);
  try {
    const data = z.object({ id: z.string(), status: z.enum(["APPROVED", "REJECTED_REVISION"]), verifierNotes: z.string().max(2000) }).parse(input);
    const updated = await prisma.$transaction(async (tx) => {
      const request = await tx.disbursementRequest.findUniqueOrThrow({
        where: { id: data.id },
        include: { milestone: true, proposal: { include: { dealRooms: { where: { status: "COMMITTED" } } } } },
      });
      if (actor.role === Role.COMPANY_PIC && !request.proposal.dealRooms.some((deal) => deal.companyOrgId === actor.organizationId)) throw new Error("Tidak berwenang meninjau pencairan ini");
      const changed = await tx.disbursementRequest.update({ where: { id: data.id, status: "PENDING_REVIEW" }, data: { status: data.status as DisbursementStatus, verifierNotes: data.verifierNotes, reviewedById: actor.id } });
      if (data.status === "APPROVED") {
        const rooms = request.proposal.dealRooms;
        if (!rooms.length) throw new Error("Proyek belum memiliki deal committed");
        const entries = await tx.escrowLedger.findMany({ where: { dealRoomId: { in: rooms.map((room) => room.id) } }, select: { dealRoomId: true, entryType: true, amount: true, referenceCode: true, notes: true } });
        const references = new Map(entries.map((entry) => [entry.referenceCode, entry.entryType]));
        let remaining = request.actualExpense.toNumber();
        const ledgerDisbursements: { dealRoomId: string; proposalId: string; entryType: LedgerEntryType; amount: Prisma.Decimal; referenceCode: string; notes: string }[] = [];
        for (const room of rooms) {
          const roomEntries = entries.filter((entry) => entry.dealRoomId === room.id);
          const available = roomEntries.reduce((balance, entry) => {
            const amount = entry.amount.toNumber();
            if (entry.entryType === LedgerEntryType.DEPOSIT) return balance + amount;
            if (entry.entryType === LedgerEntryType.PLATFORM_FEE || entry.entryType === LedgerEntryType.DISBURSEMENT) return balance - amount;
            const reversedReference = entry.notes.match(/reverses ([A-Z0-9-]+)/)?.[1];
            const originalType = reversedReference ? references.get(reversedReference) : undefined;
            if (originalType === LedgerEntryType.DEPOSIT) return balance + amount;
            if (originalType === LedgerEntryType.DISBURSEMENT || originalType === LedgerEntryType.PLATFORM_FEE) return balance - amount;
            return balance;
          }, 0);
          const amount = Math.min(remaining, Math.max(0, available));
          if (amount > 0) {
            ledgerDisbursements.push({ dealRoomId: room.id, proposalId: request.proposalId, entryType: LedgerEntryType.DISBURSEMENT, amount: new Prisma.Decimal(amount.toFixed(2)), referenceCode: `DIS-${randomUUID()}`, notes: `Milestone ${request.milestone.sequenceNumber} disbursement` });
            remaining = Math.round((remaining - amount) * 100) / 100;
          }
          if (remaining <= 0) break;
        }
        if (remaining > 0) throw new Error("Saldo escrow tidak mencukupi untuk pencairan ini");
        await tx.escrowLedger.createMany({ data: ledgerDisbursements });
        await tx.proposalMilestone.update({ where: { id: request.milestoneId }, data: { status: "DISBURSED" } });
        const next = await tx.proposalMilestone.findFirst({ where: { proposalId: request.proposalId, sequenceNumber: request.milestone.sequenceNumber + 1 } });
        if (next) await tx.proposalMilestone.update({ where: { id: next.id }, data: { status: "READY_FOR_CLAIM" } });
      } else await tx.proposalMilestone.update({ where: { id: request.milestoneId }, data: { status: "READY_FOR_CLAIM" } });
      await tx.auditLog.create({ data: { userId: actor.id, organizationId: actor.organizationId, action: "DISBURSEMENT_REVIEWED", entityType: "DisbursementRequest", entityId: request.id, oldValue: { status: request.status }, newValue: { status: data.status, notes: data.verifierNotes } } });
      return changed;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    bumpDataCache();
    return result({ id: updated.id });
  } catch (error) { return failure(error); }
}

/** Pendana mencairkan termin yang buktinya sudah diverifikasi: catat ledger lalu buka termin berikutnya. */
export async function releaseMilestone(milestoneId: string): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.COMPANY_PIC]);
  try {
    requireApprover(actor);
    const id = z.string().parse(milestoneId);
    await prisma.$transaction(async (tx) => {
      const milestone = await tx.proposalMilestone.findFirst({ where: { id, status: "READY_FOR_CLAIM" }, include: { proposal: { include: { dealRooms: { where: { status: "COMMITTED", companyOrgId: actor.organizationId } } } } } });
      const room = milestone?.proposal.dealRooms[0];
      if (!milestone || !room) throw new Error("Termin tidak tersedia untuk dicairkan");
      const verified = await tx.fieldUpdate.count({ where: { proposalId: milestone.proposalId, verifierStatus: "VERIFIED" } });
      if (!verified) throw new Error("Belum ada bukti lapangan yang terverifikasi");
      const entries = await tx.escrowLedger.findMany({ where: { dealRoomId: room.id, entryType: { in: [LedgerEntryType.DEPOSIT, LedgerEntryType.PLATFORM_FEE, LedgerEntryType.DISBURSEMENT] } } });
      const balance = entries.reduce((sum, e) => sum + (e.entryType === LedgerEntryType.DEPOSIT ? 1 : -1) * e.amount.toNumber(), 0);
      // Termin terakhir boleh terpotong biaya platform; selebihnya saldo harus cukup.
      const next = await tx.proposalMilestone.findFirst({ where: { proposalId: milestone.proposalId, sequenceNumber: milestone.sequenceNumber + 1 } });
      const amount = next ? milestone.amount.toNumber() : Math.min(milestone.amount.toNumber(), balance);
      if (amount <= 0 || amount > balance) throw new Error("Saldo escrow tidak mencukupi untuk pencairan ini");
      await tx.escrowLedger.create({ data: { dealRoomId: room.id, proposalId: milestone.proposalId, entryType: LedgerEntryType.DISBURSEMENT, amount, referenceCode: `DIS-${randomUUID()}`, notes: `Termin ${milestone.sequenceNumber} · ${milestone.title}` } });
      await tx.proposalMilestone.update({ where: { id }, data: { status: "DISBURSED", releasedAt: new Date() } });
      if (next?.status === "LOCKED") await tx.proposalMilestone.update({ where: { id: next.id }, data: { status: "READY_FOR_CLAIM" } });
      await tx.auditLog.create({ data: { userId: actor.id, organizationId: actor.organizationId, action: "MILESTONE_RELEASED", entityType: "ProposalMilestone", entityId: id, newValue: { label: milestone.proposal.title, amount } } });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    bumpDataCache();
    return result({ id });
  } catch (error) { return failure(error); }
}

export async function searchProposalsByRadius(input: unknown): Promise<ActionResult<unknown>> {
  await requireRole([Role.COMPANY_PIC]);
  try {
    const data = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180), radiusKm: z.number().positive().max(500), mode: z.enum(["DISCOVERY", "LIVE_IMPACT"]).optional() }).parse(input);
    return result(await prisma.$queryRaw(Prisma.sql`SELECT p."id",p."title",p."status",p."climateCategory",p."totalBudget"::float8 AS "totalBudget",p."fundedAmount"::float8 AS "fundedAmount",p."estimatedCo2Ton",p."polygonGeoJson",COALESCE((SELECT json_agg(json_build_object('mediaUrl',f."mediaUrl",'caption',f."caption",'capturedAt',f."capturedAt") ORDER BY f."capturedAt" DESC) FROM "FieldUpdate" f WHERE f."proposalId"=p."id" AND f."isGpsValid"=true AND f."verifierStatus"='VERIFIED'),'[]'::json) AS "fieldUpdates",COALESCE((SELECT json_agg(DISTINCT o."name") FROM "DealRoom" d JOIN "Organization" o ON o."id"=d."companyOrgId" WHERE d."proposalId"=p."id" AND d."status"='COMMITTED'),'[]'::json) AS "funders",ST_DistanceSphere(ST_SetSRID(ST_GeomFromGeoJSON(p."polygonGeoJson"::text),4326),ST_SetSRID(ST_MakePoint(${data.lng},${data.lat}),4326))/1000 AS "distanceKm" FROM "Proposal" p JOIN "Organization" org ON org."id"=p."organizationId" WHERE org."isActive"=true AND p."status" IN ('PUBLISHED','FUNDED','COMPLETED') AND (${data.mode === "LIVE_IMPACT"}::boolean=false OR p."status" IN ('FUNDED','COMPLETED') OR EXISTS (SELECT 1 FROM "DealRoom" d WHERE d."proposalId"=p."id" AND d."status"='COMMITTED')) AND ST_DWithin(ST_SetSRID(ST_GeomFromGeoJSON(p."polygonGeoJson"::text),4326)::geography,ST_SetSRID(ST_MakePoint(${data.lng},${data.lat}),4326)::geography,${data.radiusKm * 1000})`));
  } catch (error) { return failure(error); }
}

export async function uploadFieldUpdate(input: unknown): Promise<ActionResult<{ id: string; isGpsValid: true; distanceFromSiteMeters: number }>> {
  const actor = await requireRole([Role.COMMUNITY_ADMIN]);
  try {
    const data = z.object({
      proposalId: z.string(), caption: z.string().min(3).max(2000), imageBase64: z.string().min(100).max(16_000_000), mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
      activityType: z.string().max(100).optional(), count: z.coerce.number().int().nonnegative().optional(), unit: z.string().max(50).optional(),
      latitude: z.coerce.number().min(-90).max(90).optional(), longitude: z.coerce.number().min(-180).max(180).optional(), capturedAt: z.string().optional(),
    }).parse(input);
    const proposal = await prisma.proposal.findFirst({ where: { id: data.proposalId, organizationId: actor.organizationId, status: { in: [ProposalStatus.PUBLISHED, ProposalStatus.FUNDED, ProposalStatus.COMPLETED] } } });
    if (!proposal) throw new Error("Proposal aktif tidak ditemukan");
    const image = Buffer.from(data.imageBase64.replace(/^data:[^;]+;base64,/, ""), "base64");
    const metadata = await exifr.parse(image, { gps: true });
    const exifLat = typeof metadata?.latitude === "number" ? metadata.latitude : typeof metadata?.GPSLatitude === "number" ? metadata.GPSLatitude : null;
    const exifLng = typeof metadata?.longitude === "number" ? metadata.longitude : typeof metadata?.GPSLongitude === "number" ? metadata.GPSLongitude : null;
    const latitude = exifLat ?? data.latitude ?? null;
    const longitude = exifLng ?? data.longitude ?? null;
    if (latitude === null || longitude === null || !Number.isFinite(latitude) || !Number.isFinite(longitude)) throw new Error("Lokasi foto tidak tersedia. Aktifkan GPS perangkat atau gunakan foto dengan geotag.");
    const geometry = proposal.polygonGeoJson as unknown as GeoJSON.Polygon;
    const photographed = point([longitude, latitude]);
    const polygon = { type: "Feature" as const, properties: {}, geometry };
    const inside = booleanPointInPolygon(photographed, polygon);
    const boundary = lineString(geometry.coordinates[0]);
    const distanceMeters = inside ? 0 : distance(photographed, nearestPointOnLine(boundary, photographed)) * 1000;
    if (distanceMeters > (await getPlatformRules()).radius) throw new Error("Foto harus berada di dalam atau maksimal 500 meter dari area proposal");
    const imageProcessor = sharp(image);
    const imageMetadata = await imageProcessor.metadata();
    const expectedFormat = data.mimeType === "image/jpeg" ? "jpeg" : data.mimeType === "image/png" ? "png" : "webp";
    if (imageMetadata.format !== expectedFormat) throw new Error("Isi foto tidak cocok dengan jenis file yang dipilih");
    const resized = await imageProcessor.greyscale().resize(9, 8, { fit: "fill" }).raw().toBuffer();
    let hashBits = "";
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) hashBits += resized[y * 9 + x]! > resized[y * 9 + x + 1]! ? "1" : "0";
    const perceptualHash = BigInt(`0b${hashBits}`).toString(16).padStart(16, "0");
    if (await prisma.fieldUpdate.findUnique({ where: { perceptualHash } })) throw new Error("Foto ini terdeteksi sebagai duplikasi");
    const captured = metadata?.DateTimeOriginal;
    const capturedAt = captured instanceof Date ? captured : typeof captured === "string" ? new Date(captured) : data.capturedAt ? new Date(data.capturedAt) : null;
    if (!capturedAt || Number.isNaN(capturedAt.getTime())) throw new Error("Foto tidak memiliki waktu pengambilan asli");
    const stored = await storeFile({ data: image, mimeType: data.mimeType, organizationId: actor.organizationId });
    const uploader = await prisma.user.findUnique({ where: { id: actor.id }, select: { name: true } });
    const update = await prisma.fieldUpdate.create({ data: { proposalId: proposal.id, caption: data.caption, title: data.caption, activityType: data.activityType || "Penanaman", count: data.count ?? proposal.treeOrUnitCount ?? 0, unit: data.unit || "unit", reportedBy: uploader?.name ?? "Komunitas", mediaUrl: stored.url, capturedLat: latitude, capturedLng: longitude, capturedAt, isGpsValid: true, distanceFromSiteMeters: Math.round(distanceMeters * 100) / 100, perceptualHash, verifierStatus: "PENDING" } });
    bumpDataCache();
    return result({ id: update.id, isGpsValid: true, distanceFromSiteMeters: update.distanceFromSiteMeters });
  } catch (error) { return failure(error); }
}

export async function getEsgReport(): Promise<ActionResult<{ totalDisbursed: number; totalCo2Ton: number; costPerTon: number; projects: number }>> {
  const actor = await requireRole([Role.COMPANY_PIC]);
  try {
    const rows = await prisma.escrowLedger.findMany({ where: { entryType: { in: [LedgerEntryType.DISBURSEMENT, LedgerEntryType.REVERSAL] }, dealRoom: { companyOrgId: actor.organizationId } }, include: { proposal: true } });
    const disbursements = new Map(rows.filter((row)=>row.entryType===LedgerEntryType.DISBURSEMENT).map((row)=>[row.referenceCode,row]));
    const netDisbursed = rows.reduce((sum,row)=>{
      if(row.entryType===LedgerEntryType.DISBURSEMENT)return sum+row.amount.toNumber();
      const reference=row.notes.match(/reverses ([A-Z0-9-]+)/)?.[1];
      return reference&&disbursements.has(reference)?sum+row.amount.toNumber():sum;
    },0);
    const totalDisbursed = netDisbursed;
    const byProposal = new Map(rows.filter((row)=>row.entryType===LedgerEntryType.DISBURSEMENT).map((row) => [row.proposalId, row.proposal.estimatedCo2Ton]));
    const totalCo2Ton = [...byProposal.values()].reduce((sum, value) => sum + value, 0);
    return result({ totalDisbursed, totalCo2Ton, costPerTon: totalCo2Ton ? totalDisbursed / totalCo2Ton : 0, projects: byProposal.size });
  } catch (error) { return failure(error); }
}

export async function exportEsgCsv(): Promise<ActionResult<string>> {
  const actor = await requireRole([Role.COMPANY_PIC]);
  try {
    const rows = await prisma.escrowLedger.findMany({ where: { entryType: { in: [LedgerEntryType.DISBURSEMENT, LedgerEntryType.REVERSAL] }, dealRoom: { companyOrgId: actor.organizationId } }, include: { proposal: true }, orderBy: { createdAt: "asc" } });
    const csv = ["date,project,entry_type,amount_idr,estimated_co2_ton,reference,framework", ...rows.map((row) => `${row.createdAt.toISOString()},"${row.proposal.title.replaceAll('"', '""')}",${row.entryType},${row.amount.toString()},${row.proposal.estimatedCo2Ton},${row.referenceCode},POJK 51 / GRI 305`)].join("\n");
    return result(csv);
  } catch (error) { return failure(error); }
}

export async function saveEmbedWidget(input: unknown): Promise<ActionResult<{ id: string; apiKey: string }>> {
  const actor = await requireRole([Role.COMPANY_PIC]);
  try {
    const data = z.object({ primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/), showBudget: z.boolean(), selectedProposalIds: z.array(z.string()) }).parse(input);
    const ownedDeals = await prisma.dealRoom.findMany({ where: { companyOrgId: actor.organizationId, status: "COMMITTED", proposalId: { in: data.selectedProposalIds } }, select: { proposalId: true } });
    if (ownedDeals.length !== new Set(data.selectedProposalIds).size) throw new Error("Widget hanya dapat menampilkan proposal yang didanai organisasi ini");
    const widget = await prisma.embedWidgetConfig.upsert({ where: { organizationId: actor.organizationId }, create: { organizationId: actor.organizationId, ...data }, update: data });
    return result({ id: widget.id, apiKey: widget.apiKey });
  } catch (error) { return failure(error); }
}

export async function removeProposal(id: string): Promise<ActionResult<{ id: string; status: ProposalStatus }>> {
  const actor = await requireRole([Role.COMMUNITY_ADMIN]);
  try {
    const proposal = await prisma.proposal.findFirst({ where: { id, organizationId: actor.organizationId } });
    if (!proposal) throw new Error("Proposal tidak ditemukan");
    if (proposal.status === ProposalStatus.DRAFT) {
      await prisma.proposal.delete({ where: { id } });
      bumpDataCache();
      return result({ id, status: ProposalStatus.DRAFT });
    }
    const committed = await prisma.dealRoom.aggregate({ where: { proposalId: id, status: "COMMITTED" }, _sum: { committedAmount: true } });
    if (proposal.status !== ProposalStatus.PUBLISHED || !proposal.fundedAmount.equals(0) || (committed._sum.committedAmount?.greaterThan(0) ?? false)) throw new Error("Proposal hanya dapat ditarik jika belum memiliki dana masuk atau komitmen aktif");
    const updated = await prisma.proposal.update({ where: { id }, data: { status: ProposalStatus.WITHDRAWN } });
    bumpDataCache();
    return result({ id, status: updated.status });
  } catch (error) { return failure(error); }
}

export async function reverseLedgerEntry(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.SUPER_ADMIN]);
  try {
    const data = z.object({ entryId: z.string(), notes: z.string().min(5).max(2000) }).parse(input);
    const entry = await prisma.escrowLedger.findUniqueOrThrow({ where: { id: data.entryId } });
    if (entry.entryType === LedgerEntryType.REVERSAL) throw new Error("Reversal entry tidak dapat dibalik lagi");
    const reversal = await prisma.$transaction(async (tx) => {
      const record = await tx.escrowLedger.create({ data: { dealRoomId: entry.dealRoomId, proposalId: entry.proposalId, entryType: LedgerEntryType.REVERSAL, amount: entry.amount.negated(), referenceCode: `REV-${randomUUID()}`, notes: `${data.notes} (reverses ${entry.referenceCode})` } });
      await tx.auditLog.create({ data: { userId: actor.id, action: "LEDGER_ENTRY_REVERSED", entityType: "EscrowLedger", entityId: record.id, oldValue: { entryId: entry.id, amount: entry.amount.toString() }, newValue: { reversalId: record.id, amount: record.amount.toString() } } });
      return record;
    });
    return result({ id: reversal.id });
  } catch (error) { return failure(error); }
}

export async function deleteOperationalSite(siteId: string): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.COMPANY_PIC]);
  try {
    const deleted = await prisma.operationalSite.delete({ where: { id: siteId, organizationId: actor.organizationId } });
    const mandates = await prisma.corporateMandate.findMany({ where: { organizationId: actor.organizationId, status: MandateStatus.ACTIVE }, select: { id: true } });
    await Promise.all(mandates.map(({ id }) => recalculateMatchesForMandate(id)));
    return result({ id: deleted.id });
  } catch (error) { return failure(error); }
}

export async function setMandateStatus(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.COMPANY_PIC]);
  try {
    const data = z.object({ id: z.string(), status: z.nativeEnum(MandateStatus) }).parse(input);
    if (data.status === MandateStatus.PAUSED) {
      const committed = await prisma.dealRoom.count({ where: { mandateId: data.id, status: "COMMITTED" } });
      if (committed > 0) throw new Error("Mandat yang sudah memiliki deal committed tidak dapat dipause/darsipkan");
    }
    const mandate = await prisma.corporateMandate.update({ where: { id: data.id, organizationId: actor.organizationId }, data: { status: data.status } });
    await recalculateMatchesForMandate(mandate.id);
    return result({ id: mandate.id });
  } catch (error) { return failure(error); }
}

export async function archiveMandate(mandateId: string): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.COMPANY_PIC]);
  try {
    const committed = await prisma.dealRoom.count({ where: { mandateId, status: "COMMITTED" } });
    if (committed > 0) throw new Error("Mandat tidak dapat diarsipkan setelah ada deal yang committed");
    const mandate = await prisma.corporateMandate.update({ where: { id: mandateId, organizationId: actor.organizationId }, data: { status: MandateStatus.PAUSED } });
    await recalculateMatchesForMandate(mandate.id);
    return result({ id: mandate.id });
  } catch (error) { return failure(error); }
}

export async function softDeleteOrganization(organizationId: string): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.SUPER_ADMIN]);
  try {
    const organization = await prisma.$transaction(async (tx) => {
      const updated = await tx.organization.update({ where: { id: organizationId }, data: { isActive: false } });
      await tx.corporateMandate.updateMany({ where: { organizationId }, data: { status: MandateStatus.PAUSED } });
      await tx.matchScore.deleteMany({ where: { OR: [{ mandate: { organizationId } }, { proposal: { organizationId } }] } });
      await tx.auditLog.create({ data: { userId: actor.id, organizationId, action: "ORGANIZATION_DEACTIVATED", entityType: "Organization", entityId: organizationId, oldValue: { isActive: true }, newValue: { isActive: false } } });
      return updated;
    });
    return result({ id: organization.id });
  } catch (error) { return failure(error); }
}

export async function updateDealStatus(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.COMPANY_PIC, Role.COMMUNITY_ADMIN]);
  try {
    const data = z.object({ dealRoomId: z.string(), status: z.enum(["PITCH_SCHEDULED", "TERM_SHEET_SENT", "CANCELLED"]), cancellationReason: z.string().max(1000).optional() }).parse(input);
    const deal = await prisma.dealRoom.findUniqueOrThrow({ where: { id: data.dealRoomId } });
    if (actor.role === Role.COMPANY_PIC && deal.companyOrgId !== actor.organizationId) throw new Error("Deal room tidak ditemukan");
    if (actor.role === Role.COMMUNITY_ADMIN && deal.communityOrgId !== actor.organizationId) throw new Error("Deal room tidak ditemukan");
    const allowed: Record<string, string[]> = { INQUIRY: ["PITCH_SCHEDULED", "CANCELLED"], PITCH_SCHEDULED: ["TERM_SHEET_SENT", "CANCELLED"], TERM_SHEET_SENT: ["CANCELLED"], COMMITTED: [], CANCELLED: [] };
    if (!allowed[deal.status]?.includes(data.status)) throw new Error("Perubahan status deal room tidak valid");
    const updated = await prisma.dealRoom.update({ where: { id: deal.id }, data: { status: data.status, cancellationReason: data.status === "CANCELLED" ? data.cancellationReason ?? "Dibatalkan oleh pihak deal" : undefined } });
    return result({ id: updated.id });
  } catch (error) { return failure(error); }
}

export async function sendDealMessage(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.COMPANY_PIC, Role.COMMUNITY_ADMIN]);
  try {
    const data = z.object({ dealRoomId: z.string(), message: z.string().min(1).max(4000), attachmentUrl: z.string().url().optional() }).parse(input);
    const deal = await prisma.dealRoom.findUniqueOrThrow({ where: { id: data.dealRoomId } });
    if (actor.role === Role.COMPANY_PIC && deal.companyOrgId !== actor.organizationId || actor.role === Role.COMMUNITY_ADMIN && deal.communityOrgId !== actor.organizationId) throw new Error("Deal room tidak ditemukan");
    const message = await prisma.dealMessage.create({ data: { ...data, senderId: actor.id } });
    bumpDataCache();
    return result({ id: message.id });
  } catch (error) { return failure(error); }
}
