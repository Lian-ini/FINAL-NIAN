/** Repository akun: profil organisasi, tim, notifikasi, dan data super admin (Postgres). */
import { cacheTag } from "next/cache";
import type { Role } from "@prisma/client";
import { prisma } from "../prisma";
import type { AdminUser, AuditEntry, AuditKind, CommunityProfile, Company, Notice, Org, PlatformRole, Program, TeamMember, Tone } from "../domain/types";
import { DATA_TAG, decimal } from "./db";
import { getViewer, orgForArea } from "./viewer";
import { getCommunityProgram } from "./programs";

export const ROLE_LABEL: Record<Role, PlatformRole> = { SUPER_ADMIN: "Super Admin", COMPANY_PIC: "Perusahaan", COMMUNITY_ADMIN: "Komunitas", FIELD_VERIFIER: "Verifikator" };

async function companyForOrg(orgId: string, userName: string): Promise<Company> {
  "use cache";
  cacheTag(DATA_TAG);
  const org = await prisma.organization.findUnique({ where: { id: orgId }, select: { name: true, csrBudget: true, mandates: { where: { status: "ACTIVE" }, select: { maxBudget: true } } } });
  const name = org?.name ?? "Perusahaan Anda";
  return { id: orgId, name, short: name.replace(/^PT\s+/, ""), user: userName, role: "Tim CSR & Keberlanjutan", budget: org?.csrBudget ? decimal(org.csrBudget) : org?.mandates.reduce((a, m) => a + decimal(m.maxBudget), 0) || 0 };
}

export async function getCompany(): Promise<Company> {
  const viewer = await getViewer();
  const orgId = (await orgForArea("perusahaan")) ?? viewer?.orgId ?? "";
  if (!orgId) return { id: "", name: "Perusahaan Anda", short: "Perusahaan Anda", user: viewer?.name ?? "Pengguna", role: "Tim CSR & Keberlanjutan", budget: 0 };
  return companyForOrg(orgId, viewer?.name ?? "Pengguna");
}

const EMPTY_PROGRAM: Omit<Program, "community"> = {
  id: "", title: "Belum ada program", leader: "Ketua kelompok", village: "-", regency: "-", province: "-", lat: -2.5, lng: 118,
  sector: "mangrove", funder: "Belum ada pendana", budget: 0, disbursed: 0, spent: 0, progress: 0, stage: 0, status: "menunggu",
  seedlings: 0, hectares: 0, co2: 0, beneficiaries: 0, members: 0, photo: null, lastActivity: "Ajukan proposal pertama Anda", lastActivityAt: new Date(0).toISOString(), startedAt: new Date(0).toISOString(),
};

/** Profil komunitas + program aktifnya (dari database sesuai sesi login). */
export async function getCommunity(): Promise<{ profile: CommunityProfile & { id: string }; program: Program }> {
  const viewer = await getViewer();
  const orgId = (await orgForArea("komunitas")) ?? viewer?.orgId ?? "";
  if (!orgId) {
    const profile = { id: "", name: viewer?.name ?? "Pengguna", group: "Kelompok Anda", phone: "-", programId: "" };
    return { profile, program: { ...EMPTY_PROGRAM, community: profile.group } };
  }
  const [profile, found] = await Promise.all([
    getCommunityProfile(orgId, viewer?.name ?? "Pengguna"),
    getCommunityProgram(orgId),
  ]);
  const program = found ?? { ...EMPTY_PROGRAM, community: profile.group };
  return { profile: { ...profile, programId: program.id }, program };
}

export async function getCommunityProfile(orgId: string, userName: string): Promise<CommunityProfile & { id: string }> {
  "use cache";
  cacheTag(DATA_TAG);
  const org = await prisma.organization.findUnique({ where: { id: orgId }, select: { name: true, phone: true } });
  return { id: orgId, name: userName, group: org?.name ?? "Kelompok Anda", phone: org?.phone || "-", programId: "" };
}

/** Anggota tim perusahaan. Peran tim diturunkan dari urutan bergabung (pertama = Admin). */
async function teamForOrg(orgId: string): Promise<TeamMember[]> {
  "use cache";
  cacheTag(DATA_TAG);
  const users = await prisma.user.findMany({ where: { organizationId: orgId }, orderBy: { createdAt: "asc" } });
  return users.map((u, i): TeamMember & { active: boolean } => ({ id: u.id, name: u.name, email: u.email, role: (u.teamRole as TeamMember["role"] | null) ?? (i === 0 ? "Admin" : i < 3 ? "Approver" : "Viewer"), status: "aktif", active: u.isActive })).filter((m) => m.active);
}

/** Anggota tim organisasi aktif (atau organisasi tertentu). */
export async function listTeam(orgId?: string): Promise<TeamMember[]> {
  const resolved = orgId ?? (await orgForArea("perusahaan")) ?? (await getViewer())?.orgId ?? "";
  if (!resolved) return [];
  return teamForOrg(resolved);
}

const KIND: Record<string, AuditKind> = { akun: "akun", dana: "dana", verifikasi: "verifikasi", program: "program", pengaturan: "pengaturan", Organization: "akun", User: "akun", Proposal: "program", FieldUpdate: "verifikasi", ProposalMilestone: "dana", DealRoom: "dana", DisbursementRequest: "dana", EscrowLedger: "dana", VerificationDocument: "akun" };
const TONE: Record<AuditKind, Tone> = { akun: "info", dana: "warn", verifikasi: "ok", program: "info", pengaturan: "info" };

const auditInclude = { user: { select: { name: true, role: true } } } as const;
type AuditRow = Awaited<ReturnType<typeof prisma.auditLog.findFirstOrThrow<{ include: typeof auditInclude }>>>;
const label = (l: AuditRow) => ((l.newValue as { label?: string } | null)?.label ?? l.entityId);
function toAudit(l: AuditRow): AuditEntry {
  return { id: l.id, at: l.createdAt.toISOString(), who: l.user.name, role: ROLE_LABEL[l.user.role], kind: KIND[l.entityType] ?? "program", action: l.action.replaceAll("_", " ").toLowerCase().replace(/^./, (c) => c.toUpperCase()), target: label(l) };
}

/** Notifikasi = aktivitas terbaru yang menyangkut organisasi ini (super admin: seluruh platform). */
export async function listNotices(orgId: string | null): Promise<Notice[]> {
  "use cache";
  cacheTag(DATA_TAG);
  const rows = await prisma.auditLog.findMany({ where: orgId ? { OR: [{ organizationId: orgId }, { action: { contains: "erifik" } }] } : {}, include: auditInclude, orderBy: { createdAt: "desc" }, take: 8 });
  return rows.map((l) => { const a = toAudit(l); return { id: a.id, title: a.action, body: `${a.who} · ${a.target}`, at: a.at, tone: TONE[a.kind] }; });
}

export async function listOrganizations(): Promise<Org[]> {
  "use cache";
  cacheTag(DATA_TAG);
  const orgs = await prisma.organization.findMany({ where: { slug: { not: "jaga-lestari" } }, include: { _count: { select: { proposals: true, documents: true } }, users: { select: { name: true }, take: 1 }, proposals: { select: { regency: true, province: true, location: true }, take: 1 } }, orderBy: { createdAt: "desc" } });
  return orgs.map((o) => ({
    id: o.id,
    name: o.name,
    type: o.type === "CORPORATE" ? "Perusahaan" : "Komunitas",
    region: [o.proposals[0]?.regency, o.proposals[0]?.province].filter(Boolean).join(", ") || o.proposals[0]?.location || "-",
    joinedAt: o.createdAt.toISOString(),
    status: !o.isActive ? "ditangguhkan" : o.verificationTier === "UNVERIFIED" ? "menunggu" : "aktif",
    docs: o._count.documents ? `${o._count.documents} dokumen diunggah` : o.type === "COMMUNITY" ? "Belum ada dokumen · boleh lewat mitra pendamping" : "Belum ada dokumen",
    contact: o.contactName || o.users[0]?.name || "-",
    programs: o._count.proposals,
  }));
}

export async function listUsers(): Promise<AdminUser[]> {
  "use cache";
  cacheTag(DATA_TAG);
  const users = await prisma.user.findMany({ include: { organization: { select: { name: true } }, auditLogs: { select: { createdAt: true }, orderBy: { createdAt: "desc" }, take: 1 } }, orderBy: { createdAt: "asc" } });
  return users.map((u) => ({ id: u.id, name: u.name, email: u.email, role: ROLE_LABEL[u.role], org: u.organization.name, lastActive: (u.auditLogs[0]?.createdAt ?? u.createdAt).toISOString(), active: u.isActive }));
}

export async function listAuditLog(): Promise<AuditEntry[]> {
  "use cache";
  cacheTag(DATA_TAG);
  const rows = await prisma.auditLog.findMany({ include: auditInclude, orderBy: { createdAt: "desc" }, take: 200 });
  return rows.map(toAudit);
}

export async function getCompanyPreferences(orgId: string): Promise<{ focus: string[]; notifications: Record<string, boolean> }> {
  "use cache";
  cacheTag(DATA_TAG);
  const org = await prisma.organization.findUnique({ where: { id: orgId }, select: { focusSectors: true, notificationPrefs: true } });
  return { focus: org?.focusSectors ?? [], notifications: (org?.notificationPrefs as Record<string, boolean> | null) ?? {} };
}
