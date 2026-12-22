/**
 * Seed data dashboard Jaga Lestari: program, kegiatan lapangan, termin dana, kandidat inisiatif,
 * verifikator, dan log audit. Data contoh (fiktif) diambil dari lib/demo, lalu DISIMPAN ke database
 * sehingga seluruh dashboard membaca dari Postgres. Idempoten: aman dijalankan berulang.
 */
import { ClimateCategory, DealStatus, LedgerEntryType, MandateStatus, MilestoneStatus, OrganizationType, Prisma, PrismaClient, ProposalStatus, Role, VerificationTier, FieldVerificationStatus } from "@prisma/client";
import { ACTIVITIES, CANDIDATES, DISBURSEMENTS, PROGRAMS, TASKS, VERIFIER } from "../lib/demo/data";
import { AUDIT, UNASSIGNED, USERS, VERIFIERS } from "../lib/demo/admin";
import type { Sector } from "../lib/domain/types";

const SECTOR_CATEGORY: Record<Sector, ClimateCategory> = {
  mangrove: ClimateCategory.MANGROVE_BLUE_CARBON,
  reforestasi: ClimateCategory.REFORESTATION,
  energi: ClimateCategory.RENEWABLE_ENERGY,
  sampah: ClimateCategory.WASTE_CIRCULAR,
  laut: ClimateCategory.OCEAN_CONSERVATION,
  pertanian: ClimateCategory.REGENERATIVE_AGRICULTURE,
};

const DOMAIN = "@demo.jagalestari.id";

/** Poligon persegi di sekitar titik program, luasnya mengikuti hektar (minimal ±4 ha). */
export function squareAround(lat: number, lng: number, hectares: number) {
  const half = Math.max(Math.sqrt(Math.max(hectares, 4) * 10_000) / 2, 100) / 111_320;
  const dLng = half / Math.cos((lat * Math.PI) / 180);
  return { type: "Polygon", coordinates: [[[lng - dLng, lat - half], [lng + dLng, lat - half], [lng + dLng, lat + half], [lng - dLng, lat + half], [lng - dLng, lat - half]]] };
}

const CANDIDATE_GEO: Record<string, { lat: number; lng: number; village: string; regency: string; province: string }> = {
  "c-1": { lat: -6.905, lng: 110.505, village: "Desa Timbulsloko, Sayung", regency: "Demak", province: "Jawa Tengah" },
  "c-2": { lat: -8.475, lng: 123.48, village: "Desa Lamalera", regency: "Lembata", province: "Nusa Tenggara Timur" },
  "c-3": { lat: -8.7, lng: 117.42, village: "Dusun Tepal, Batulanteh", regency: "Sumbawa", province: "Nusa Tenggara Barat" },
  "c-4": { lat: -8.05, lng: 112.3, village: "Desa Sumberasri, Nglegok", regency: "Blitar", province: "Jawa Timur" },
};

const MILESTONE_STATUS = { dicairkan: MilestoneStatus.DISBURSED, "siap-dicairkan": MilestoneStatus.READY_FOR_CLAIM, "menunggu-verifikasi": MilestoneStatus.UNDER_REVIEW, dijadwalkan: MilestoneStatus.LOCKED } as const;
const FIELD_STATUS = { terverifikasi: FieldVerificationStatus.VERIFIED, "perlu-perbaikan": FieldVerificationStatus.REJECTED, ditinjau: FieldVerificationStatus.PENDING, dilaporkan: FieldVerificationStatus.PENDING } as const;

async function setGeom(prisma: PrismaClient, id: string, polygon: object) {
  await prisma.$executeRaw(Prisma.sql`UPDATE "Proposal" SET "geom"=ST_SetSRID(ST_GeomFromGeoJSON(${JSON.stringify(polygon)}),4326) WHERE "id"=${id}`);
}

export async function seedDashboard(prisma: PrismaClient, passwordHash: string) {
  // ── Organisasi platform, perusahaan, verifikator ──────────────────────
  const platform = await prisma.organization.upsert({ where: { slug: "jaga-lestari" }, update: {}, create: { slug: "jaga-lestari", name: "Jaga Lestari", type: OrganizationType.CORPORATE, verificationTier: VerificationTier.CORP_VERIFIED, description: "Pengelola platform Jaga Lestari." } });
  await prisma.user.update({ where: { email: `admin${DOMAIN}` }, data: { organizationId: platform.id, name: "Jaga Lestari Super Admin" } });

  const companies = {
    "PT Nusantara Energi Hijau": await prisma.organization.update({ where: { slug: "nusantara-energi" }, data: { name: "PT Nusantara Energi Hijau", contactName: "Dewi Lestari", phone: "021-5550-1200" } }),
    "PT Samudra Pangan Lestari": await prisma.organization.upsert({ where: { slug: "samudra-pangan" }, update: {}, create: { slug: "samudra-pangan", name: "PT Samudra Pangan Lestari", type: OrganizationType.CORPORATE, verificationTier: VerificationTier.CORP_VERIFIED, contactName: "Hendra Gunawan", description: "Produsen pangan laut dengan program pesisir bersih." } }),
  };
  await prisma.user.update({ where: { email: `nusantara-energi${DOMAIN}` }, data: { name: "Dewi Lestari" } });
  await prisma.user.upsert({ where: { email: `samudra-pangan${DOMAIN}` }, update: { passwordHash }, create: { email: `samudra-pangan${DOMAIN}`, passwordHash, name: "Hendra Gunawan", role: Role.COMPANY_PIC, organizationId: companies["PT Samudra Pangan Lestari"].id } });
  for (const [i, u] of USERS.filter((x) => x.role === "Perusahaan" && x.name !== "Dewi Lestari").entries()) {
    await prisma.user.upsert({ where: { email: u.email }, update: {}, create: { email: u.email, passwordHash, name: u.name, role: Role.COMPANY_PIC, organizationId: companies["PT Nusantara Energi Hijau"].id, isActive: i < 2 } });
  }

  const mandates: Record<string, string> = {};
  for (const [name, org] of Object.entries(companies)) {
    const id = `jl-mandate-${org.slug}`;
    await prisma.corporateMandate.upsert({ where: { id }, update: {}, create: { id, organizationId: org.id, title: `Program CSR ${new Date().getFullYear()} ${name}`, sdgTargets: ["SDG 13", "SDG 14", "SDG 15"], climateCategory: ClimateCategory.MANGROVE_BLUE_CARBON, minBudget: 100_000_000, maxBudget: name.includes("Nusantara") ? 3_200_000_000 : 600_000_000, targetCo2Ton: 1000, minCommunityTier: VerificationTier.UNVERIFIED, status: MandateStatus.ACTIVE } });
    mandates[name] = id;
  }

  const verifierIds: Record<string, string> = {};
  for (const v of VERIFIERS) {
    const email = v.name === VERIFIER.name ? `verifier${DOMAIN}` : `${v.name.split(" ")[0]!.toLowerCase()}.verifikator${DOMAIN}`;
    const user = await prisma.user.upsert({ where: { email }, update: { name: v.name, organizationId: platform.id }, create: { email, passwordHash, name: v.name, role: Role.FIELD_VERIFIER, organizationId: platform.id } });
    verifierIds[v.name] = user.id;
  }

  // ── Program (proposal yang sudah didanai) ─────────────────────────────
  for (const p of PROGRAMS) {
    const org = await prisma.organization.upsert({
      where: { slug: `jl-${p.id}` },
      update: { contactName: p.leader, memberCount: p.members },
      create: { slug: `jl-${p.id}`, name: p.community, type: OrganizationType.COMMUNITY, verificationTier: VerificationTier.TIER_1_GRASSROOTS, contactName: p.leader, memberCount: p.members, phone: "0812-0000-0000", description: p.title, createdAt: new Date(p.startedAt), isActive: p.id !== "derawan" },
    });
    const polygon = squareAround(p.lat, p.lng, p.hectares);
    const id = `jl-${p.id}`;
    const status = p.status === "selesai" ? ProposalStatus.COMPLETED : ProposalStatus.FUNDED;
    await prisma.proposal.upsert({
      where: { id },
      update: { status },
      create: {
        id, organizationId: org.id, title: p.title, summary: `${p.title} oleh ${p.community}.`, climateCategory: SECTOR_CATEGORY[p.sector], sdgTargets: ["SDG 13"], status,
        location: `${p.village}, ${p.regency}`, village: p.village, regency: p.regency, province: p.province, latitude: p.lat, longitude: p.lng, beneficiaries: p.beneficiaries,
        coverImage: p.photo ?? "", totalBudget: p.budget, fundedAmount: p.budget, estimatedCo2Ton: p.co2, treeOrUnitCount: p.seedlings, durationMonths: 18, areaHectares: Math.max(p.hectares, 1),
        polygonGeoJson: polygon, createdAt: new Date(p.startedAt),
      },
    });
    await setGeom(prisma, id, polygon);
    const company = companies[p.funder as keyof typeof companies];
    const dealId = `jl-deal-${p.id}`;
    await prisma.dealRoom.upsert({ where: { id: dealId }, update: {}, create: { id: dealId, mandateId: mandates[p.funder]!, proposalId: id, companyOrgId: company.id, communityOrgId: org.id, status: DealStatus.COMMITTED, committedAmount: p.budget, createdAt: new Date(p.startedAt) } });
    await prisma.escrowLedger.upsert({ where: { referenceCode: `JL-DEP-${p.id}` }, update: {}, create: { dealRoomId: dealId, proposalId: id, entryType: LedgerEntryType.DEPOSIT, amount: p.budget, referenceCode: `JL-DEP-${p.id}`, notes: `Setoran escrow ${p.funder}`, createdAt: new Date(p.startedAt) } });

    // Dua termin: dari fixture pencairan bila ada, selebihnya diturunkan dari tahap program.
    const rows = DISBURSEMENTS.filter((d) => d.programId === p.id);
    for (const seq of [1, 2]) {
      const row = rows.find((d) => d.termin.startsWith(`Termin ${seq}`));
      const amount = row?.amount ?? Math.round(p.budget * (seq === 1 ? 0.6 : 0.4));
      const derived = p.status === "selesai" || p.stage >= (seq === 1 ? 2 : 5) ? MilestoneStatus.DISBURSED : seq === 2 && p.stage >= 3 ? MilestoneStatus.UNDER_REVIEW : MilestoneStatus.LOCKED;
      const msStatus = row ? MILESTONE_STATUS[row.status] : derived;
      const title = row?.termin.split(" · ")[1] ?? (seq === 1 ? "Persiapan & penanaman" : "Pemeliharaan & laporan akhir");
      const releasedAt = msStatus === MilestoneStatus.DISBURSED ? new Date(row?.date ?? p.startedAt) : null;
      const ms = await prisma.proposalMilestone.upsert({
        where: { proposalId_sequenceNumber: { proposalId: id, sequenceNumber: seq } },
        update: {},
        create: { proposalId: id, sequenceNumber: seq, title, percentage: seq === 1 ? 60 : 40, amount, deliverables: title, status: msStatus, releasedAt },
      });
      if (releasedAt) await prisma.escrowLedger.upsert({ where: { referenceCode: `JL-DIS-${p.id}-${seq}` }, update: {}, create: { dealRoomId: dealId, proposalId: id, entryType: LedgerEntryType.DISBURSEMENT, amount: ms.amount, referenceCode: `JL-DIS-${p.id}-${seq}`, notes: `Termin ${seq} · ${title}`, createdAt: releasedAt } });
    }
  }

  // ── Kegiatan lapangan & tugas verifikasi ──────────────────────────────
  const rizky = verifierIds[VERIFIER.name]!;
  const fieldRows = [
    ...ACTIVITIES.map((a) => ({ ...a, assigned: a.status === "ditinjau" ? rizky : null })),
    ...TASKS.filter((t) => !t.activityId).map((t) => {
      const p = PROGRAMS.find((x) => x.id === t.programId)!;
      return { id: `task-${t.id}`, programId: t.programId, type: "Verifikasi" as const, title: t.title, at: new Date(Date.parse(t.deadline) - 2 * 86_400_000).toISOString(), photos: [], lat: p.lat, lng: p.lng, count: t.reportedCount, unit: t.unit, status: "dilaporkan" as const, reportedBy: p.leader, verifier: undefined, verifiedAt: undefined, note: undefined, assigned: rizky };
    }),
    ...UNASSIGNED.filter((u) => !ACTIVITIES.some((a) => a.programId === u.programId && a.status === "dilaporkan")).map((u) => {
      const p = PROGRAMS.find((x) => x.id === u.programId)!;
      return { id: `open-${u.id}`, programId: u.programId, type: "Perawatan" as const, title: u.title, at: u.reported, photos: [], lat: p.lat, lng: p.lng, count: 0, unit: "", status: "dilaporkan" as const, reportedBy: p.leader, verifier: undefined, verifiedAt: undefined, note: undefined, assigned: null };
    }),
  ];
  for (const a of fieldRows) {
    const id = `jl-${a.id}`;
    await prisma.fieldUpdate.upsert({
      where: { id },
      update: {},
      create: {
        id, proposalId: `jl-${a.programId}`, mediaUrl: a.photos[0] ?? "", extraMedia: a.photos.slice(1), caption: a.title, title: a.title, activityType: a.type,
        capturedLat: a.lat, capturedLng: a.lng, capturedAt: new Date(a.at), createdAt: new Date(a.at), isGpsValid: true, distanceFromSiteMeters: 0, perceptualHash: id,
        verifierStatus: FIELD_STATUS[a.status], count: a.count, unit: a.unit, reportedBy: a.reportedBy, verifiedBy: a.verifier ?? null, verifiedAt: a.verifiedAt ? new Date(a.verifiedAt) : null, note: a.note ?? null, assignedToId: a.assigned,
      },
    });
  }

  // ── Kandidat inisiatif (proposal terbit, belum didanai) ───────────────
  for (const c of CANDIDATES) {
    const geo = CANDIDATE_GEO[c.id]!;
    const org = await prisma.organization.upsert({ where: { slug: `jl-${c.id}` }, update: {}, create: { slug: `jl-${c.id}`, name: c.community, type: OrganizationType.COMMUNITY, verificationTier: c.legal ? VerificationTier.TIER_1_GRASSROOTS : VerificationTier.UNVERIFIED, memberCount: c.members, contactName: "Ketua kelompok", description: c.summary, createdAt: new Date(`${c.since}-03-01`) } });
    const id = `jl-${c.id}`;
    const polygon = squareAround(geo.lat, geo.lng, 10);
    await prisma.proposal.upsert({
      where: { id },
      update: {},
      create: { id, organizationId: org.id, title: c.title, summary: c.summary, climateCategory: SECTOR_CATEGORY[c.sector], sdgTargets: ["SDG 13"], status: ProposalStatus.PUBLISHED, location: `${geo.village}, ${geo.regency}`, village: geo.village, regency: geo.regency, province: geo.province, latitude: geo.lat, longitude: geo.lng, beneficiaries: c.members * 4, coverImage: c.photo ?? "", totalBudget: c.need, estimatedCo2Ton: Math.round(c.need / 2_000_000), treeOrUnitCount: 0, durationMonths: 12, areaHectares: 10, polygonGeoJson: polygon, milestones: { create: [{ sequenceNumber: 1, title: "Persiapan & pelaksanaan", percentage: 60, amount: Math.round(c.need * 0.6), deliverables: "Laporan pelaksanaan" }, { sequenceNumber: 2, title: "Pemeliharaan & laporan akhir", percentage: 40, amount: Math.round(c.need * 0.4), deliverables: "Laporan akhir" }] } },
    });
    await setGeom(prisma, id, polygon);
  }

  // ── Akun komunitas contoh (Bedono) ────────────────────────────────────
  const bedono = await prisma.organization.findUniqueOrThrow({ where: { slug: "jl-bedono" } });
  await prisma.organization.update({ where: { id: bedono.id }, data: { phone: "0812-2345-6789" } });
  await prisma.user.upsert({ where: { email: `bedono${DOMAIN}` }, update: { passwordHash }, create: { email: `bedono${DOMAIN}`, passwordHash, name: "Ibu Sutini", role: Role.COMMUNITY_ADMIN, organizationId: bedono.id } });

  // ── Log audit ─────────────────────────────────────────────────────────
  const users = await prisma.user.findMany({ select: { id: true, name: true, organizationId: true } });
  const admin = users.find((u) => u.name.includes("Super Admin"))!;
  for (const l of AUDIT) {
    const who = users.find((u) => u.name === l.who) ?? admin;
    const id = `jl-audit-${l.id}`;
    await prisma.auditLog.upsert({ where: { id }, update: {}, create: { id, userId: who.id, organizationId: who.organizationId, action: l.action, entityType: l.kind, entityId: l.target, newValue: { label: l.target }, createdAt: new Date(l.at) } });
  }
}
