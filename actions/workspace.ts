"use server";

/** Aksi dashboard: tim, pengaturan, pengguna, penugasan, pesan, kwitansi, dan onboarding. */
import { randomBytes } from "node:crypto";
import { updateTag } from "next/cache";
import { hash } from "bcryptjs";
import { z } from "zod";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { DATA_TAG } from "@/lib/data/db";
import { requireRole, type Actor } from "@/lib/rbac";
import { fromDataUrl, storeFile } from "@/lib/files";
import { syncMandate } from "@/lib/mandate";
import type { ActionResult } from "./platform";

async function run<T>(work: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    const data = await work();
    updateTag(DATA_TAG);
    return { success: true, data };
  } catch (error) {
    const duplicate = (error as { code?: string }).code === "P2002";
    const message = duplicate ? "Email atau nama organisasi sudah terdaftar" : error instanceof z.ZodError ? "Periksa lagi isian Anda" : error instanceof Error ? error.message : "Permintaan gagal diproses";
    return { success: false, error: message };
  }
}

const temporaryPassword = () => `Jl-${randomBytes(6).toString("base64url")}`;
const audit = (actor: { id: string }, organizationId: string, action: string, entityType: string, entityId: string, newValue: Record<string, string | number | boolean | null>) =>
  prisma.auditLog.create({ data: { userId: actor.id, organizationId, action, entityType, entityId, newValue } });

const email = z.string().trim().toLowerCase().email();
const nameFrom = (address: string) => address.split("@")[0]!.replace(/[._]/g, " ");
const teamRole = z.enum(["Admin", "Approver", "Viewer"]);

async function createAccount(input: { email: string; role: Role; organizationId: string; name?: string; teamRole?: string }) {
  const password = temporaryPassword();
  const user = await prisma.user.create({ data: { email: input.email, role: input.role, organizationId: input.organizationId, teamRole: input.teamRole, name: input.name ?? nameFrom(input.email), passwordHash: await hash(password, 12) } });
  return { id: user.id, name: user.name, email: user.email, password };
}

/* ── Tim perusahaan ─────────────────────────────────────────── */
async function requireTeamAdmin(): Promise<Actor> {
  const actor = await requireRole([Role.COMPANY_PIC]);
  const first = await prisma.user.findFirst({ where: { organizationId: actor.organizationId }, orderBy: { createdAt: "asc" }, select: { id: true } });
  if (actor.teamRole ? actor.teamRole !== "Admin" : first?.id !== actor.id) throw new Error("Hanya Admin tim yang bisa mengatur anggota");
  return actor;
}

export async function inviteMember(input: unknown) {
  return run(async () => {
    const actor = await requireTeamAdmin();
    const data = z.object({ email, role: teamRole }).parse(input);
    const account = await createAccount({ email: data.email, role: Role.COMPANY_PIC, organizationId: actor.organizationId, teamRole: data.role });
    await audit(actor, actor.organizationId, "TEAM_MEMBER_ADDED", "User", account.id, { label: account.email, teamRole: data.role });
    return account;
  });
}

export async function updateMember(input: unknown) {
  return run(async () => {
    const actor = await requireTeamAdmin();
    const data = z.object({ id: z.string(), role: teamRole.optional(), active: z.boolean().optional() }).parse(input);
    if (data.id === actor.id) throw new Error("Tidak bisa mengubah akses akun sendiri");
    const user = await prisma.user.update({ where: { id: data.id, organizationId: actor.organizationId }, data: { teamRole: data.role, isActive: data.active } });
    await audit(actor, actor.organizationId, "TEAM_MEMBER_CHANGED", "User", user.id, { label: user.name, teamRole: user.teamRole, active: user.isActive });
    return { id: user.id };
  });
}

/* ── Pengaturan ─────────────────────────────────────────────── */
export async function saveCompanySettings(input: unknown) {
  return run(async () => {
    const actor = await requireRole([Role.COMPANY_PIC]);
    if (actor.teamRole === "Viewer") throw new Error("Peran Viewer tidak bisa mengubah pengaturan");
    const data = z.object({ name: z.string().trim().min(3).max(150), budget: z.number().nonnegative(), focus: z.array(z.string()).max(10), notifications: z.record(z.string(), z.boolean()) }).parse(input);
    await prisma.organization.update({ where: { id: actor.organizationId }, data: { name: data.name, csrBudget: data.budget, focusSectors: data.focus, notificationPrefs: data.notifications } });
    await syncMandate(actor.organizationId, data.focus, data.budget);
    await audit(actor, actor.organizationId, "SETTINGS_SAVED", "Organization", actor.organizationId, { label: data.name });
    return { id: actor.organizationId };
  });
}

export async function savePlatformSettings(input: unknown) {
  return run(async () => {
    const actor = await requireRole([Role.SUPER_ADMIN]);
    const data = z.object({ radius: z.number().min(100).max(2000), gap: z.number().min(1).max(50), fee: z.number().min(0).max(10), signature: z.boolean() }).parse(input);
    await prisma.platformSetting.upsert({ where: { id: "platform" }, update: { data }, create: { id: "platform", data } });
    await audit(actor, actor.organizationId, "PLATFORM_SETTINGS_SAVED", "pengaturan", "platform", { label: "Aturan platform", ...data });
    return data;
  });
}

/* ── Super admin ────────────────────────────────────────────── */
export async function inviteUser(input: unknown) {
  return run(async () => {
    const actor = await requireRole([Role.SUPER_ADMIN]);
    const data = z.object({ email, role: z.enum(Role), organizationId: z.string().optional() }).parse(input);
    const internal = data.role === Role.SUPER_ADMIN || data.role === Role.FIELD_VERIFIER;
    const organizationId = internal ? actor.organizationId : data.organizationId;
    if (!organizationId) throw new Error("Pilih organisasi untuk pengguna ini");
    const account = await createAccount({ email: data.email, role: data.role, organizationId });
    await audit(actor, organizationId, "USER_CREATED", "User", account.id, { label: account.email, role: data.role });
    return account;
  });
}

export async function resetUserPassword(id: string) {
  return run(async () => {
    const actor = await requireRole([Role.SUPER_ADMIN]);
    const password = temporaryPassword();
    const user = await prisma.user.update({ where: { id: z.string().parse(id) }, data: { passwordHash: await hash(password, 12) } });
    await audit(actor, user.organizationId, "PASSWORD_RESET", "User", user.id, { label: user.name });
    return { email: user.email, password };
  });
}

export async function assignVerifier(input: unknown) {
  return run(async () => {
    const actor = await requireRole([Role.SUPER_ADMIN]);
    const data = z.object({ reportId: z.string(), verifierId: z.string().nullable() }).parse(input);
    const verifier = data.verifierId ? await prisma.user.findFirstOrThrow({ where: { id: data.verifierId, role: Role.FIELD_VERIFIER, isActive: true } }) : null;
    const report = await prisma.fieldUpdate.update({ where: { id: data.reportId, verifierStatus: "PENDING" }, data: { assignedToId: verifier?.id ?? null }, include: { proposal: { select: { organizationId: true } } } });
    await audit(actor, report.proposal.organizationId, verifier ? "VERIFIKATOR_DITUGASKAN" : "PENUGASAN_VERIFIKATOR_DIBATALKAN", "FieldUpdate", report.id, { label: `${report.title || report.caption}${verifier ? ` → ${verifier.name}` : ""}` });
    return { id: report.id };
  });
}

export async function requestDocuments(organizationId: string) {
  return run(async () => {
    const actor = await requireRole([Role.SUPER_ADMIN]);
    const org = await prisma.organization.findUniqueOrThrow({ where: { id: z.string().parse(organizationId) } });
    await audit(actor, org.id, "KELENGKAPAN_DOKUMEN_DIMINTA", "Organization", org.id, { label: org.name });
    return { id: org.id };
  });
}

/* ── Pesan program & kwitansi ───────────────────────────────── */
export async function sendProgramMessage(input: unknown) {
  return run(async () => {
    const actor = await requireRole([Role.COMPANY_PIC, Role.COMMUNITY_ADMIN]);
    const data = z.object({ programId: z.string(), message: z.string().trim().min(1).max(2000) }).parse(input);
    const side = actor.role === Role.COMPANY_PIC ? { companyOrgId: actor.organizationId } : { communityOrgId: actor.organizationId };
    const room = await prisma.dealRoom.findFirst({ where: { proposalId: data.programId, ...side }, orderBy: { createdAt: "asc" } });
    if (!room) throw new Error("Diskusi terbuka setelah program ini didanai organisasi Anda");
    const message = await prisma.dealMessage.create({ data: { dealRoomId: room.id, senderId: actor.id, message: data.message } });
    await audit(actor, actor.role === Role.COMPANY_PIC ? room.communityOrgId : room.companyOrgId, "PESAN_BARU", "DealRoom", room.id, { label: data.message.slice(0, 80) });
    return { id: message.id };
  });
}

export async function attachReceipt(input: unknown) {
  return run(async () => {
    const actor = await requireRole([Role.COMMUNITY_ADMIN]);
    const data = z.object({ expenseId: z.string(), images: z.array(z.string().max(6_000_000)).min(1).max(2) }).parse(input);
    const expense = await prisma.disbursementRequest.findFirstOrThrow({ where: { id: data.expenseId, proposal: { organizationId: actor.organizationId } } });
    const urls: string[] = [];
    for (const image of data.images) urls.push((await storeFile({ ...fromDataUrl(image), organizationId: actor.organizationId })).url);
    await prisma.disbursementRequest.update({ where: { id: expense.id }, data: { receiptUrls: { push: urls } } });
    await audit(actor, actor.organizationId, "KWITANSI_DIUNGGAH", "DisbursementRequest", expense.id, { label: `${urls.length} foto kwitansi` });
    return { id: expense.id };
  });
}

/* ── Onboarding (publik) ────────────────────────────────────── */
const onboardingInput = z.object({
  role: z.enum(["perusahaan", "komunitas", "verifikator"]),
  email,
  password: z.string().min(10).max(100),
  personName: z.string().trim().min(2).max(120),
  organizationName: z.string().trim().max(150).default(""),
  phone: z.string().max(30).default(""),
  members: z.number().int().nonnegative().max(100_000).default(0),
  description: z.string().max(2000).default(""),
  budget: z.number().nonnegative().default(0),
  focus: z.array(z.string()).max(10).default([]),
  team: z.array(z.object({ email, role: teamRole })).max(10).default([]),
  documents: z.array(z.string().max(6_000_000)).max(4).default([]),
});

export async function completeOnboarding(input: unknown) {
  return run(async () => {
    const data = onboardingInput.parse(input);
    if (await prisma.user.findUnique({ where: { email: data.email } })) throw new Error("Email sudah terdaftar. Silakan masuk.");
    const passwordHash = await hash(data.password, 12);

    if (data.role === "verifikator") {
      const platform = await prisma.user.findFirstOrThrow({ where: { role: Role.SUPER_ADMIN }, select: { organizationId: true } });
      // Akun nonaktif sampai super admin memeriksa identitasnya.
      const user = await prisma.user.create({ data: { email: data.email, name: data.personName, passwordHash, role: Role.FIELD_VERIFIER, organizationId: platform.organizationId, isActive: false } });
      for (const image of data.documents) await storeFile({ ...fromDataUrl(image), organizationId: platform.organizationId, isPrivate: true });
      await audit(user, platform.organizationId, "PENDAFTARAN_VERIFIKATOR", "User", user.id, { label: `${user.name} · ${data.description}` });
      return { invited: [] as { email: string; password: string }[] };
    }

    const company = data.role === "perusahaan";
    const slug = data.organizationName.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (slug.length < 2) throw new Error("Nama organisasi wajib diisi");
    const org = await prisma.organization.create({
      data: {
        name: data.organizationName, slug, type: company ? "CORPORATE" : "COMMUNITY", contactName: data.personName, phone: data.phone, memberCount: data.members, description: data.description, focusSectors: data.focus, csrBudget: company ? data.budget : null,
        users: { create: { email: data.email, name: data.personName, passwordHash, role: company ? Role.COMPANY_PIC : Role.COMMUNITY_ADMIN, teamRole: company ? "Admin" : null } },
      },
      include: { users: true },
    });
    for (const image of data.documents) {
      const file = fromDataUrl(image);
      const stored = await storeFile({ ...file, organizationId: org.id, isPrivate: true });
      await prisma.verificationDocument.create({ data: { organizationId: org.id, docType: "KTP_KETUA", fileUrl: stored.url, mimeType: file.mimeType } });
    }
    const invited: { email: string; password: string }[] = [];
    if (company) {
      await syncMandate(org.id, data.focus, data.budget);
      for (const member of data.team) invited.push(await createAccount({ email: member.email, role: Role.COMPANY_PIC, organizationId: org.id, teamRole: member.role }));
    }
    await audit(org.users[0]!, org.id, "ORGANISASI_MENDAFTAR", "Organization", org.id, { label: org.name });
    return { invited };
  });
}
