/**
 * Model domain Jaga Lestari (tanpa data). Dipakai bersama oleh server & klien.
 * Bentuk "…View" = entitas + relasi yang sudah digabung oleh lapisan data (lib/data),
 * jadi komponen UI tidak perlu mencari relasi sendiri.
 */

export type Sector = "mangrove" | "reforestasi" | "energi" | "sampah" | "laut" | "pertanian";
export type ProgramStatus = "berjalan" | "perlu-perhatian" | "menunggu" | "selesai";
export type LatLng = [number, number];

export type Program = {
  id: string;
  title: string;
  community: string;
  leader: string;
  village: string;
  regency: string;
  province: string;
  lat: number;
  lng: number;
  sector: Sector;
  funder: string;
  budget: number;
  disbursed: number;
  spent: number;
  progress: number;
  /** Indeks PROGRAM_STAGES. */
  stage: number;
  status: ProgramStatus;
  seedlings: number;
  hectares: number;
  co2: number;
  beneficiaries: number;
  members: number;
  photo: string | null;
  lastActivity: string;
  lastActivityAt: string;
  startedAt: string;
};

/* ── Kegiatan lapangan ─────────────────────────────────────────────── */

export type ActivityType = "Penanaman" | "Pembibitan" | "Perawatan" | "Pelatihan" | "Pembersihan" | "Patroli" | "Instalasi" | "Verifikasi";
export type VerifyStatus = "terverifikasi" | "ditinjau" | "perlu-perbaikan" | "dilaporkan";

export type Activity = {
  id: string;
  programId: string;
  type: ActivityType;
  title: string;
  at: string;
  photos: string[];
  lat: number;
  lng: number;
  count: number;
  unit: string;
  status: VerifyStatus;
  reportedBy: string;
  verifier?: string;
  verifiedAt?: string;
  note?: string;
};

export type ActivityView = Activity & { program: Program };

/** Item feed "aktivitas terbaru" (laporan, verifikasi, pencairan). */
export type FeedItem = { id: string; text: string; at: string; kind: "lapor" | "verif" | "dana"; href: string; sector: Sector; status?: string };

/* ── Dana ──────────────────────────────────────────────────────────── */

export type DisbursementStatus = "dicairkan" | "siap-dicairkan" | "menunggu-verifikasi" | "dijadwalkan";

export type Disbursement = {
  id: string;
  programId: string;
  termin: string;
  amount: number;
  status: DisbursementStatus;
  evidence: number;
  verifier?: string;
  date: string;
};

/** Bukti foto yang ditautkan ke sebuah pencairan. */
export type EvidenceRef = { activityId: string; title: string; photo: string };
export type DisbursementView = Disbursement & { bank: string | null; program: Program; evidenceItems: EvidenceRef[] };

export type MoneyItem = { id: string; kind: "masuk" | "keluar"; label: string; amount: number; at: string; receipt?: boolean };

/* ── Perusahaan & komunitas ────────────────────────────────────────── */

export type Company = { id: string; name: string; short: string; user: string; role: string; budget: number };
export type TeamRole = "Admin" | "Approver" | "Viewer";
export type TeamMember = { id: string; name: string; email: string; role: TeamRole; status: "aktif" | "diundang" };

export type CommunityProfile = { name: string; group: string; phone: string; programId: string };

export type Candidate = {
  id: string;
  title: string;
  community: string;
  location: string;
  sector: Sector;
  need: number;
  score: number;
  reasons: string[];
  members: number;
  since: number;
  legal: boolean;
  photo: string | null;
  summary: string;
};

/* ── Verifikasi ────────────────────────────────────────────────────── */

export type Priority = "tinggi" | "sedang" | "rendah";

export type VerifierProfile = { name: string; region: string; since: number; skills: string[]; location: LatLng };

export type Task = {
  id: string;
  programId: string;
  activityId?: string;
  title: string;
  distanceKm: number;
  deadline: string;
  priority: Priority;
  reportedCount: number;
  unit: string;
  checklist: string[];
  status: "baru" | "berjalan" | "selesai";
};

export type TaskView = Task & { program: Program; reviewed?: boolean };

export type VerificationRecord = { id: string; program: string; at: string; result: "terverifikasi" | "perlu-perbaikan"; minutes: number };

/* ── Notifikasi ────────────────────────────────────────────────────── */

export type Tone = "ok" | "warn" | "bad" | "info";
export type Notice = { id: string; title: string; body: string; at: string; tone: Tone; href?: string };

/* ── Super admin ───────────────────────────────────────────────────── */

export type OrgStatus = "aktif" | "menunggu" | "ditangguhkan";
export type Org = { id: string; name: string; type: "Perusahaan" | "Komunitas"; region: string; joinedAt: string; status: OrgStatus; docs: string; contact: string; programs: number };

export type PlatformRole = "Super Admin" | "Perusahaan" | "Komunitas" | "Verifikator";
export type AdminUser = { id: string; name: string; email: string; role: PlatformRole; org: string; lastActive: string; active: boolean };

export type Verifier = { id: string; name: string; region: string; skills: string[]; load: number; base: LatLng };

/** Laporan yang perlu dicek tapi belum punya verifikator. */
export type OpenCheck = { id: string; programId: string; title: string; reported: string; priority: Priority; skill: string };
export type OpenCheckView = OpenCheck & { program: Program };
export type Assignment = { id: string; title: string; program: Program; verifier: string; deadline?: string };

export type AuditKind = "akun" | "dana" | "verifikasi" | "program" | "pengaturan";
export type AuditEntry = { id: string; at: string; who: string; role: string; kind: AuditKind; action: string; target: string };

/* ── Pencarian global (⌘K) ─────────────────────────────────────────── */

export type SearchEntry = { id: string; label: string; hint: string; href: string; group: "Program" | "Kegiatan" };
