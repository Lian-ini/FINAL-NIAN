/** Repository verifikasi lapangan: tugas = laporan kegiatan yang menunggu diperiksa (FieldUpdate PENDING). */
import { cacheTag } from "next/cache";
import { prisma } from "../prisma";
import { distanceMeters } from "../format";
import { CHECKLIST, DEFAULT_CHECKLIST } from "../domain/labels";
import type { Assignment, LatLng, OpenCheckView, Priority, TaskView, VerificationRecord, Verifier, VerifierProfile } from "../domain/types";
import { CATEGORY_SECTOR, DATA_TAG, programInclude, toProgram } from "./db";
import { getViewer } from "./viewer";

const SKILL: Record<string, string> = { mangrove: "Mangrove", reforestasi: "Reforestasi", energi: "Energi", sampah: "Sampah", laut: "Laut", pertanian: "Pertanian" };
const DEFAULT_BASE: LatLng = [-6.9667, 110.4167];

async function profileFor(userId: string, fallbackName = "Verifikator"): Promise<VerifierProfile & { load: number }> {
  const [user, assigned, load] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { name: true, createdAt: true } }),
    prisma.fieldUpdate.findMany({
      where: { assignedToId: userId },
      select: { proposal: { select: { province: true, regency: true, climateCategory: true, latitude: true, longitude: true } } },
      orderBy: { capturedAt: "desc" },
      take: 20,
    }),
    prisma.fieldUpdate.count({ where: { verifierStatus: "PENDING", assignedToId: userId } }),
  ]);
  const regions = [...new Set(assigned.map((a) => a.proposal.province).filter((x): x is string => !!x))];
  const skills = [...new Set(assigned.map((a) => SKILL[CATEGORY_SECTOR[a.proposal.climateCategory]]).filter(Boolean))];
  const located = assigned.find((a) => a.proposal.latitude != null && a.proposal.longitude != null)?.proposal;
  const base: LatLng = located?.latitude != null && located?.longitude != null ? [located.latitude, located.longitude] : DEFAULT_BASE;
  return {
    name: user?.name ?? fallbackName,
    region: regions.length ? regions.slice(0, 3).join(" & ") : "Indonesia",
    since: user?.createdAt.getFullYear() ?? 2026,
    skills: skills.length ? skills : ["Mangrove", "Reforestasi"],
    location: base,
    load,
  };
}

export async function getVerifierProfile(userId?: string): Promise<VerifierProfile> {
  let id = userId;
  if (!id) {
    const viewer = await getViewer();
    id = viewer?.userId ?? (await prisma.user.findFirst({ where: { role: "FIELD_VERIFIER" }, orderBy: { createdAt: "asc" }, select: { id: true } }))?.id;
  }
  if (!id) return { name: "Verifikator", region: "Indonesia", since: 2026, skills: ["Mangrove", "Reforestasi"], location: DEFAULT_BASE };
  const p = await profileFor(id);
  return { name: p.name, region: p.region, since: p.since, skills: p.skills, location: p.location };
}

const taskInclude = { proposal: { include: programInclude } } as const;
type TaskRow = Awaited<ReturnType<typeof prisma.fieldUpdate.findFirstOrThrow<{ include: typeof taskInclude }>>>;

function toTask(f: TaskRow, from: LatLng): TaskView {
  const program = toProgram(f.proposal);
  const ageDays = (Date.now() - f.capturedAt.getTime()) / 86_400_000;
  const priority: Priority = program.status === "perlu-perhatian" || ageDays > 4 ? "tinggi" : ageDays > 2 ? "sedang" : "rendah";
  return {
    id: f.id,
    programId: f.proposalId,
    activityId: f.mediaUrl ? f.id : undefined,
    title: f.title || f.caption,
    distanceKm: Math.round(distanceMeters(from, [program.lat, program.lng]) / 100) / 10,
    deadline: new Date(f.capturedAt.getTime() + 3 * 86_400_000).toISOString(),
    priority,
    reportedCount: f.count,
    unit: f.unit || "unit",
    checklist: CHECKLIST[program.sector] ?? DEFAULT_CHECKLIST,
    status: "baru",
    program,
  };
}

/** Tugas aktif: milik verifikator tertentu, atau semua tugas sebuah program (untuk jadwal komunitas). Terdekat dulu. */
export async function listTasks(filter: { verifierId?: string; programId?: string } = {}): Promise<TaskView[]> {
  let verifierId = filter.verifierId;
  if (!verifierId && !filter.programId) {
    const viewer = await getViewer();
    if (viewer?.role === "FIELD_VERIFIER") verifierId = viewer.userId;
  }
  const [rows, from] = await Promise.all([
    prisma.fieldUpdate.findMany({ where: { verifierStatus: "PENDING", assignedToId: verifierId ?? { not: null }, ...(filter.programId ? { proposalId: filter.programId } : {}) }, include: taskInclude }),
    verifierId ? profileFor(verifierId).then((p) => p.location) : Promise.resolve(DEFAULT_BASE),
  ]);
  return rows.map((r) => toTask(r, from)).sort((a, b) => a.distanceKm - b.distanceKm);
}

export async function getTask(id: string, verifierId?: string): Promise<TaskView | null> {
  let resolved = verifierId;
  if (!resolved) {
    const viewer = await getViewer();
    resolved = viewer?.role === "FIELD_VERIFIER" ? viewer.userId : undefined;
  }
  const row = await prisma.fieldUpdate.findUnique({ where: { id }, include: taskInclude });
  // Tugas yang sudah diperiksa tetap dikembalikan: halaman dimuat ulang tepat setelah hasil dikirim.
  if (!row) return null;
  const from = row.assignedToId ? (await profileFor(row.assignedToId)).location : resolved ? (await profileFor(resolved)).location : DEFAULT_BASE;
  return { ...toTask(row, from), reviewed: row.verifierStatus !== "PENDING" };
}

/** ID tugas tertunda untuk generateStaticParams. */
export async function listTaskIds(): Promise<string[]> {
  const rows = await prisma.fieldUpdate.findMany({ where: { verifierStatus: "PENDING", assignedToId: { not: null } }, select: { id: true } });
  return rows.map((r) => r.id);
}

export async function listVerificationHistory(verifierName?: string): Promise<VerificationRecord[]> {
  const name = verifierName ?? (await getViewer())?.name ?? "";
  const rows = await prisma.fieldUpdate.findMany({ where: { verifiedBy: name, verifierStatus: { not: "PENDING" } }, include: { proposal: { select: { title: true } } }, orderBy: { verifiedAt: "desc" } });
  return rows.map((r) => ({
    id: r.id,
    program: r.proposal.title,
    at: (r.verifiedAt ?? r.capturedAt).toISOString(),
    result: r.verifierStatus === "VERIFIED" ? "terverifikasi" : "perlu-perbaikan",
    minutes: 35 + (r.id.charCodeAt(r.id.length - 1) % 30),
  }));
}

/** Verifikator aktif + beban tugasnya. */
export async function listVerifiers(): Promise<Verifier[]> {
  "use cache";
  cacheTag(DATA_TAG);
  const users = await prisma.user.findMany({ where: { role: "FIELD_VERIFIER", isActive: true }, select: { id: true, name: true } });
  return Promise.all(users.map(async (u) => {
    const p = await profileFor(u.id, u.name);
    return { id: u.id, name: u.name, region: p.region, skills: p.skills, base: p.location, load: p.load };
  }));
}

/** Laporan yang perlu diperiksa tapi belum punya verifikator. */
export async function listOpenChecks(): Promise<OpenCheckView[]> {
  "use cache";
  cacheTag(DATA_TAG);
  const rows = await prisma.fieldUpdate.findMany({ where: { verifierStatus: "PENDING", assignedToId: null }, include: taskInclude, orderBy: { capturedAt: "asc" } });
  return rows.map((r) => {
    const t = toTask(r, [-2.5, 118]);
    return { id: r.id, programId: r.proposalId, title: t.title, reported: r.capturedAt.toISOString(), priority: t.priority, skill: SKILL[t.program.sector] ?? "Mangrove", program: t.program };
  });
}

export async function listAssignments(): Promise<Assignment[]> {
  "use cache";
  cacheTag(DATA_TAG);
  const rows = await prisma.fieldUpdate.findMany({ where: { verifierStatus: "PENDING", assignedToId: { not: null } }, include: taskInclude, orderBy: { capturedAt: "desc" } });
  const names = new Map((await prisma.user.findMany({ where: { id: { in: rows.map((r) => r.assignedToId!) } }, select: { id: true, name: true } })).map((u) => [u.id, u.name]));
  return rows.map((r) => ({ id: r.id, title: r.title || r.caption, program: toProgram(r.proposal), verifier: names.get(r.assignedToId!) ?? "-", deadline: new Date(r.capturedAt.getTime() + 3 * 86_400_000).toISOString() }));
}

/** Nama verifikator yang ditugaskan untuk program tertentu (dipakai komunitas). */
export async function getProgramVerifier(programId: string): Promise<string | null> {
  const row = await prisma.fieldUpdate.findFirst({ where: { proposalId: programId, verifierStatus: "PENDING", assignedToId: { not: null } }, orderBy: { capturedAt: "desc" }, select: { assignedToId: true } });
  if (!row?.assignedToId) return null;
  const user = await prisma.user.findUnique({ where: { id: row.assignedToId }, select: { name: true } });
  return user?.name ?? null;
}
