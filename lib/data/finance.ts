/** Repository dana: termin pencairan (ProposalMilestone) & buku kas kelompok (EscrowLedger + laporan belanja). */
import { cacheTag } from "next/cache";
import { prisma } from "../prisma";
import type { DisbursementStatus, DisbursementView, MoneyItem } from "../domain/types";
import { DATA_TAG, decimal, programInclude, toProgram } from "./db";

const STATUS: Record<string, DisbursementStatus> = { DISBURSED: "dicairkan", READY_FOR_CLAIM: "siap-dicairkan", UNDER_REVIEW: "menunggu-verifikasi", LOCKED: "dijadwalkan" };

/** Termin dari program yang sudah punya pendana. */
export async function listDisbursements(filter: { programIds?: string[] } = {}): Promise<DisbursementView[]> {
  "use cache";
  cacheTag(DATA_TAG);
  const rows = await prisma.proposalMilestone.findMany({
    where: { proposal: { dealRooms: { some: { status: "COMMITTED" } }, ...(filter.programIds ? { id: { in: filter.programIds } } : {}) } },
    include: { proposal: { include: { ...programInclude, organization: { select: { name: true, contactName: true, memberCount: true, bankName: true, bankAccountNumber: true } }, fieldUpdates: { orderBy: { capturedAt: "desc" }, select: { id: true, title: true, caption: true, mediaUrl: true, capturedAt: true, verifierStatus: true, verifiedBy: true } } } } },
  });
  return rows.map((m): DisbursementView => {
    const updates = m.proposal.fieldUpdates;
    const verified = updates.filter((f) => f.verifierStatus === "VERIFIED");
    return {
      id: m.id,
      programId: m.proposalId,
      termin: `Termin ${m.sequenceNumber} · ${m.title}`,
      amount: decimal(m.amount),
      bank: m.proposal.organization.bankName && m.proposal.organization.bankAccountNumber ? `${m.proposal.organization.bankName} •••• ${m.proposal.organization.bankAccountNumber.slice(-4)}` : null,
      status: m.status === "READY_FOR_CLAIM" && !verified.length ? "menunggu-verifikasi" : STATUS[m.status]!,
      evidence: updates.length,
      verifier: verified[0]?.verifiedBy ?? undefined,
      date: (m.releasedAt ?? verified[0]?.capturedAt ?? m.proposal.updatedAt).toISOString(),
      program: toProgram({ ...m.proposal, fieldUpdates: updates.slice(0, 3) }),
      evidenceItems: updates.filter((f) => f.mediaUrl).slice(0, 3).map((f) => ({ activityId: f.id, title: f.title || f.caption, photo: f.mediaUrl })),
    };
  }).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

/** Uang masuk (termin cair) & keluar (laporan belanja) sebuah program, urut waktu. */
export async function listCashbook(programId: string): Promise<MoneyItem[]> {
  "use cache";
  cacheTag(DATA_TAG);
  const [inflow, outflow] = await Promise.all([
    prisma.escrowLedger.findMany({ where: { proposalId: programId, entryType: "DISBURSEMENT" }, include: { dealRoom: { select: { company: { select: { name: true } } } } } }),
    prisma.disbursementRequest.findMany({ where: { proposalId: programId }, include: { milestone: { select: { sequenceNumber: true } } } }),
  ]);
  return [
    ...inflow.map((l): MoneyItem => ({ id: l.id, kind: "masuk", label: `${l.notes.split(" · ")[0]} dari ${l.dealRoom.company.name}`, amount: decimal(l.amount), at: l.createdAt.toISOString() })),
    ...outflow.map((d): MoneyItem => ({ id: d.id, kind: "keluar", label: d.verifierNotes || `Belanja termin ${d.milestone.sequenceNumber}`, amount: decimal(d.actualExpense), at: d.createdAt.toISOString(), receipt: d.receiptUrls.length > 0 })),
  ].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
}
