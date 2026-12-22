import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Prisma, PrismaClient, OrganizationType, Role, VerificationTier, SiteType, ClimateCategory, ProposalStatus, MandateStatus, RABCategory, LedgerEntryType, DealStatus, ReviewStatus, DocumentType, MilestoneStatus, DisbursementStatus, FieldVerificationStatus } from "@prisma/client";
import { hash } from "bcryptjs";
import { seedDashboard } from "./seed-dashboard";

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(6371 * 2 * Math.asin(Math.sqrt(a)) * 10) / 10;
}

const prisma = new PrismaClient();
const mangrove = { type: "Polygon", coordinates: [[[104.7825, -2.4372], [104.7875, -2.4372], [104.7875, -2.4328], [104.7825, -2.4328], [104.7825, -2.4372]]] };
const gresik = { type: "Polygon", coordinates: [[[112.6226, -7.1772], [112.6274, -7.1772], [112.6274, -7.1728], [112.6226, -7.1728], [112.6226, -7.1772]]] };
const southSumatra = { type: "Polygon", coordinates: [[[104.7325, -2.4672], [104.7375, -2.4672], [104.7375, -2.4628], [104.7325, -2.4628], [104.7325, -2.4672]]] };

async function main(): Promise<void> {
  const passwordHash = await hash("JagaLestari2026!", 12);
  // Rebranding: akun demo lama (@demo.jagalestari.id) dipindah ke domain baru, kata sandi diperbarui.
  await prisma.$executeRaw`UPDATE "User" SET "email" = replace("email", '@demo.jagalestari.id', '@demo.jagalestari.id') WHERE "email" LIKE '%@demo.jagalestari.id'`;
  await prisma.user.updateMany({ where: { email: { endsWith: "@demo.jagalestari.id" } }, data: { passwordHash } });
  const companyData = [
    { name: "Nusantara Energi Bersih", slug: "nusantara-energi", description: "Perusahaan energi dengan fokus transisi energi dan restorasi pesisir." },
    { name: "Gresik Manufaktur Hijau", slug: "gresik-manufaktur", description: "Manufaktur berkomitmen pada ekonomi sirkular dan aksi iklim lokal." },
  ];
  for (const company of companyData) {
    const org = await prisma.organization.upsert({ where: { slug: company.slug }, update: {}, create: { ...company, type: OrganizationType.CORPORATE, verificationTier: VerificationTier.CORP_VERIFIED } });
    await prisma.user.upsert({ where: { email: `${company.slug}@demo.jagalestari.id` }, update: {}, create: { email: `${company.slug}@demo.jagalestari.id`, passwordHash, name: `${company.name} PIC`, role: Role.COMPANY_PIC, organizationId: org.id } });
  }
  const communities = [
    { name: "Koperasi Pesisir Banyuasin", slug: "pesisir-banyuasin", category: ClimateCategory.MANGROVE_BLUE_CARBON, polygon: mangrove, title: "Pemulihan Mangrove Muara Banyuasin", summary: "Penanaman dan pemeliharaan mangrove berbasis kelompok pesisir Banyuasin.", lat: -2.435, lng: 104.785 },
    { name: "Forum Hijau Gresik", slug: "forum-hijau-gresik", category: ClimateCategory.REFORESTATION, polygon: gresik, title: "Koridor Pohon Pesisir Gresik", summary: "Pemulihan koridor hijau dengan bibit lokal dan pemantauan warga.", lat: -7.175, lng: 112.625 },
    { name: "Lestari Sumsel", slug: "lestari-sumsel", category: ClimateCategory.MANGROVE_BLUE_CARBON, polygon: southSumatra, title: "Sabuk Hijau Sumatra Selatan", summary: "Restorasi habitat pesisir dan penguatan penghidupan komunitas lokal.", lat: -2.465, lng: 104.735 },
  ];
  for (const community of communities) {
    const org = await prisma.organization.upsert({ where: { slug: community.slug }, update: {}, create: { name: community.name, slug: community.slug, description: community.summary, type: OrganizationType.COMMUNITY, verificationTier: VerificationTier.TIER_1_GRASSROOTS } });
    await prisma.user.upsert({ where: { email: `${community.slug}@demo.jagalestari.id` }, update: {}, create: { email: `${community.slug}@demo.jagalestari.id`, passwordHash, name: `Admin ${community.name}`, role: Role.COMMUNITY_ADMIN, organizationId: org.id } });
    const proposal = await prisma.proposal.upsert({ where: { id: `demo-${community.slug}` }, update: {}, create: { id: `demo-${community.slug}`, organizationId: org.id, title: community.title, summary: community.summary, climateCategory: community.category, sdgTargets: ["SDG 13", "SDG 14"], status: ProposalStatus.PUBLISHED, totalBudget: 480000000, estimatedCo2Ton: community.category === ClimateCategory.MANGROVE_BLUE_CARBON ? 504 : 306, treeOrUnitCount: 18000, durationMonths: 18, areaHectares: 24, polygonGeoJson: community.polygon, rabItems: { create: [{ category: RABCategory.BIBIT_MATERIAL, itemName: "Bibit lokal", quantity: 18000, unit: "bibit", unitPrice: 8000, subtotal: 144000000 }, { category: RABCategory.UPAH_LOKAL, itemName: "Upah penanaman dan pemeliharaan", quantity: 18, unit: "bulan", unitPrice: 12000000, subtotal: 216000000 }, { category: RABCategory.LOGISTIK, itemName: "Pengiriman dan logistik lapangan", quantity: 1, unit: "paket", unitPrice: 60000000, subtotal: 60000000 }, { category: RABCategory.MONITORING, itemName: "Monitoring lapangan", quantity: 12, unit: "kunjungan", unitPrice: 5000000, subtotal: 60000000 }] }, milestones: { create: [{ sequenceNumber: 1, title: "Penanaman dan persiapan", percentage: 60, amount: 288000000, deliverables: "Persiapan lahan, bibit, dan laporan penanaman", status: "READY_FOR_CLAIM" }, { sequenceNumber: 2, title: "Pemeliharaan dan evaluasi", percentage: 40, amount: 192000000, deliverables: "Pemeliharaan, survival rate, dan laporan akhir", status: "LOCKED" }] } } });
    await prisma.$executeRaw(Prisma.sql`UPDATE "Proposal" SET "geom"=ST_SetSRID(ST_GeomFromGeoJSON(${JSON.stringify(community.polygon)}),4326) WHERE "id"=${proposal.id}`);
  }
  const energy = await prisma.organization.findUniqueOrThrow({ where: { slug: "nusantara-energi" } });
  const factory = await prisma.organization.findUniqueOrThrow({ where: { slug: "gresik-manufaktur" } });
  await prisma.operationalSite.upsert({ where: { id: "site-plaju" }, update: {}, create: { id: "site-plaju", organizationId: energy.id, name: "Kantor Operasional Plaju", siteType: SiteType.FACTORY, latitude: -2.98, longitude: 104.78, ring1RadiusKm: 25, ring2RadiusKm: 100 } });
  await prisma.operationalSite.upsert({ where: { id: "site-gresik" }, update: {}, create: { id: "site-gresik", organizationId: factory.id, name: "Pabrik Gresik", siteType: SiteType.FACTORY, latitude: -7.16, longitude: 112.65, ring1RadiusKm: 10, ring2RadiusKm: 50 } });
  await prisma.$executeRaw(Prisma.sql`UPDATE "OperationalSite" SET "geom"=ST_SetSRID(ST_MakePoint("longitude","latitude"),4326) WHERE "id" IN ('site-plaju','site-gresik')`);
  await prisma.corporateMandate.upsert({ where: { id: "mandate-mangrove" }, update: {}, create: { id: "mandate-mangrove", organizationId: energy.id, title: "Restorasi pesisir Sumatra Selatan", sdgTargets: ["SDG 13", "SDG 14"], climateCategory: ClimateCategory.MANGROVE_BLUE_CARBON, minBudget: 100000000, maxBudget: 1000000000, targetCo2Ton: 500, minCommunityTier: VerificationTier.TIER_1_GRASSROOTS, status: MandateStatus.ACTIVE } });
  await prisma.user.upsert({ where: { email: "admin@demo.jagalestari.id" }, update: {}, create: { email: "admin@demo.jagalestari.id", passwordHash, name: "Jaga Lestari Super Admin", role: Role.SUPER_ADMIN, organizationId: energy.id } });
  await prisma.user.upsert({ where: { email: "verifier@demo.jagalestari.id" }, update: {}, create: { email: "verifier@demo.jagalestari.id", passwordHash, name: "Field Verifier Sumsel", role: Role.FIELD_VERIFIER, organizationId: (await prisma.organization.findUniqueOrThrow({ where: { slug: "pesisir-banyuasin" } })).id } });

  // --- Extended demo scenario: second mandate, committed deal, escrow, disbursed milestone ---
  await prisma.corporateMandate.upsert({ where: { id: "mandate-gresik" }, update: {}, create: { id: "mandate-gresik", organizationId: factory.id, title: "Penghijauan & koridor hijau Gresik", sdgTargets: ["SDG 13", "SDG 15"], climateCategory: ClimateCategory.REFORESTATION, minBudget: 100000000, maxBudget: 600000000, targetCo2Ton: 300, minCommunityTier: VerificationTier.TIER_1_GRASSROOTS, status: MandateStatus.ACTIVE } });

  const banyuasinOrg = await prisma.organization.findUniqueOrThrow({ where: { slug: "pesisir-banyuasin" } });
  const banyuasinProposal = await prisma.proposal.findUniqueOrThrow({ where: { id: "demo-pesisir-banyuasin" } });
  const verifier = await prisma.user.findUniqueOrThrow({ where: { email: "verifier@demo.jagalestari.id" } });

  await prisma.dealRoom.upsert({
    where: { id: "demo-deal-banyuasin" },
    update: { status: DealStatus.COMMITTED, committedAmount: 480000000 },
    create: { id: "demo-deal-banyuasin", mandateId: "mandate-mangrove", proposalId: banyuasinProposal.id, companyOrgId: energy.id, communityOrgId: banyuasinOrg.id, status: DealStatus.COMMITTED, committedAmount: 480000000 },
  });
  await prisma.proposal.update({ where: { id: banyuasinProposal.id }, data: { fundedAmount: 480000000, status: ProposalStatus.FUNDED } });
  await prisma.escrowLedger.upsert({ where: { referenceCode: "DEP-DEMO-BANYUASIN-001" }, update: {}, create: { dealRoomId: "demo-deal-banyuasin", proposalId: banyuasinProposal.id, entryType: LedgerEntryType.DEPOSIT, amount: 480000000, referenceCode: "DEP-DEMO-BANYUASIN-001", notes: "Simulated gross escrow deposit; invoice issued" } });
  await prisma.escrowLedger.upsert({ where: { referenceCode: "FEE-DEMO-BANYUASIN-001" }, update: {}, create: { dealRoomId: "demo-deal-banyuasin", proposalId: banyuasinProposal.id, entryType: LedgerEntryType.PLATFORM_FEE, amount: 24000000, referenceCode: "FEE-DEMO-BANYUASIN-001", notes: "5% platform fee deducted from escrow" } });
  await prisma.escrowLedger.upsert({ where: { referenceCode: "DIS-DEMO-BANYUASIN-001" }, update: {}, create: { dealRoomId: "demo-deal-banyuasin", proposalId: banyuasinProposal.id, entryType: LedgerEntryType.DISBURSEMENT, amount: 288000000, referenceCode: "DIS-DEMO-BANYUASIN-001", notes: "Milestone 1 disbursement" } });

  const milestone1 = await prisma.proposalMilestone.findFirstOrThrow({ where: { proposalId: banyuasinProposal.id, sequenceNumber: 1 } });
  const milestone2 = await prisma.proposalMilestone.findFirstOrThrow({ where: { proposalId: banyuasinProposal.id, sequenceNumber: 2 } });
  await prisma.proposalMilestone.update({ where: { id: milestone1.id }, data: { status: MilestoneStatus.DISBURSED } });
  await prisma.proposalMilestone.update({ where: { id: milestone2.id }, data: { status: MilestoneStatus.READY_FOR_CLAIM } });

  let disbursement = await prisma.disbursementRequest.findFirst({ where: { milestoneId: milestone1.id, actualExpense: 288000000 } });
  if (!disbursement) {
    disbursement = await prisma.disbursementRequest.create({ data: { milestoneId: milestone1.id, proposalId: banyuasinProposal.id, status: DisbursementStatus.APPROVED, actualExpense: 288000000, receiptUrls: ["https://example.invalid/receipt-demo-banyuasin-1.pdf"], verifierNotes: "Bukti foto geotag dan berita acara termin 1 disetujui. (Demo seed)", reviewedById: verifier.id } });
  }
  await prisma.fieldUpdate.upsert({
    where: { perceptualHash: "deadb33f00000001" },
    update: { disbursementRequestId: disbursement.id, verifierStatus: FieldVerificationStatus.VERIFIED },
    create: { proposalId: banyuasinProposal.id, disbursementRequestId: disbursement.id, mediaUrl: "/images/mangrove-project.jpg", caption: "Penanaman mangrove termin 1 — Muara Banyuasin (demo)", capturedLat: -2.435, capturedLng: 104.785, capturedAt: new Date(Date.now() - 30 * 24 * 3600 * 1000), isGpsValid: true, distanceFromSiteMeters: 0, perceptualHash: "deadb33f00000001", verifierStatus: FieldVerificationStatus.VERIFIED },
  });

  // Demo match scores (mirrors the weighted formula: geo 35 + thematic 30 + budget 20 + tier 15)
  const centroids: Record<string, { lat: number; lng: number }> = {
    "demo-pesisir-banyuasin": { lat: -2.435, lng: 104.785 },
    "demo-lestari-sumsel": { lat: -2.465, lng: 104.735 },
    "demo-forum-hijau-gresik": { lat: -7.175, lng: 112.625 },
  };
  const demoMatches: Array<{ mandateId: string; proposalId: string; siteName: string; distanceKm: number; total: number; geo: number; thematic: number; budget: number; tier: number; aligned: boolean }> = [
    { mandateId: "mandate-mangrove", proposalId: "demo-pesisir-banyuasin", siteName: "Kantor Operasional Plaju", distanceKm: haversineKm(-2.98, 104.78, -2.435, 104.785), total: 92, geo: 25, thematic: 30, budget: 20, tier: 15, aligned: true },
    { mandateId: "mandate-mangrove", proposalId: "demo-lestari-sumsel", siteName: "Kantor Operasional Plaju", distanceKm: haversineKm(-2.98, 104.78, -2.465, 104.735), total: 84, geo: 25, thematic: 22, budget: 20, tier: 15, aligned: true },
    { mandateId: "mandate-mangrove", proposalId: "demo-forum-hijau-gresik", siteName: "Kantor Operasional Plaju", distanceKm: haversineKm(-2.98, 104.78, -7.175, 112.625), total: 38, geo: 10, thematic: 8, budget: 20, tier: 15, aligned: false },
    { mandateId: "mandate-gresik", proposalId: "demo-forum-hijau-gresik", siteName: "Pabrik Gresik", distanceKm: haversineKm(-7.16, 112.65, centroids["demo-forum-hijau-gresik"].lat, centroids["demo-forum-hijau-gresik"].lng), total: 88, geo: 35, thematic: 30, budget: 20, tier: 15, aligned: true },
    { mandateId: "mandate-gresik", proposalId: "demo-pesisir-banyuasin", siteName: "Pabrik Gresik", distanceKm: haversineKm(-7.16, 112.65, -2.435, 104.785), total: 33, geo: 10, thematic: 8, budget: 20, tier: 15, aligned: false },
  ];
  for (const match of demoMatches) {
    const reason = `${match.total}% match — ${match.distanceKm.toFixed(1)} km from ${match.siteName} (${match.distanceKm <= 25 ? "Ring 1" : match.distanceKm <= 100 ? "Ring 2" : "outside Ring 2"}); ${match.aligned ? "climate category aligned" : "related climate project"}`;
    await prisma.matchScore.upsert({
      where: { mandateId_proposalId: { mandateId: match.mandateId, proposalId: match.proposalId } },
      update: { totalScore: match.total, geoScore: match.geo, thematicScore: match.thematic, budgetScore: match.budget, tierScore: match.tier, distanceKm: match.distanceKm, matchReason: reason },
      create: { mandateId: match.mandateId, proposalId: match.proposalId, totalScore: match.total, geoScore: match.geo, thematicScore: match.thematic, budgetScore: match.budget, tierScore: match.tier, distanceKm: match.distanceKm, matchReason: reason },
    });
  }

  // Pending KYB/KYC demo documents for the super-admin queue (local files only; harmless elsewhere)
  const demoDocs: Array<{ id: string; file: string; organizationId: string; docType: DocumentType }> = [
    { id: "demo-doc-ktp-banyuasin", file: "11111111-1111-1111-1111-111111111111.pdf", organizationId: banyuasinOrg.id, docType: DocumentType.KTP_KETUA },
    { id: "demo-doc-domisili-banyuasin", file: "22222222-2222-2222-2222-222222222222.pdf", organizationId: banyuasinOrg.id, docType: DocumentType.SURAT_DOMISILI },
    { id: "demo-doc-tugas-pic", file: "33333333-3333-3333-3333-333333333333.pdf", organizationId: energy.id, docType: DocumentType.SURAT_TUGAS_PIC },
  ];
  try {
    const dir = join(process.cwd(), ".private-uploads");
    await mkdir(dir, { recursive: true });
    for (const doc of demoDocs) await writeFile(join(dir, doc.file), "%PDF-1.4\n% Jaga Lestari demo verification document (local seed)\n%%EOF", { flag: "w" });
  } catch { /* non-fatal: document rows still seed for Supabase/Vercel */ }
  for (const doc of demoDocs) {
    await prisma.verificationDocument.upsert({ where: { id: doc.id }, update: {}, create: { id: doc.id, organizationId: doc.organizationId, docType: doc.docType, fileUrl: doc.file, mimeType: "application/pdf", status: ReviewStatus.PENDING } });
  }

  // --- Landing showcase: cover images + locations for the original 3 proposals ---
  await prisma.proposal.updateMany({ where: { id: "demo-pesisir-banyuasin" }, data: { coverImage: "/images/mangrove-project.jpg", location: "Banyuasin, Sumatra Selatan" } });
  await prisma.proposal.updateMany({ where: { id: "demo-forum-hijau-gresik" }, data: { coverImage: "/images/forest-project.jpg", location: "Gresik, Jawa Timur" } });
  await prisma.proposal.updateMany({ where: { id: "demo-lestari-sumsel" }, data: { coverImage: "/images/final-forest.jpg", location: "Ogan Ilir, Sumatra Selatan" } });

  // --- 7 additional showcase communities/projects (10 total for landing + map) ---
  const showcase: Array<{
    orgName: string; slug: string; title: string; summary: string; category: ClimateCategory;
    location: string; coverImage: string; budget: number; co2: number; units: number; months: number; hectares: number;
    status: ProposalStatus; funded: number; rect: [number, number, number, number];
  }> = [
    { orgName: "Kelompok Nelayan Segara Lestari", slug: "segara-lestari", title: "Restorasi Mangrove Segara Anakan", summary: "Penanaman dan perlindungan nursery mangrove di laguna Segara Anakan bersama kelompok nelayan Cilacap.", category: ClimateCategory.MANGROVE_BLUE_CARBON, location: "Cilacap, Jawa Tengah", coverImage: "/images/mangrove-hero.jpg", budget: 320000000, co2: 336, units: 12000, months: 18, hectares: 16, status: ProposalStatus.PUBLISHED, funded: 0, rect: [108.71, -7.73, 108.73, -7.71] },
    { orgName: "Bank Sampah Bersih Palembang", slug: "bank-sampah-palembang", title: "Bank Sampah Komunitas 16 Ilir", summary: "Pengelolaan bank sampah kelurahan: pemilahan, tabungan sampah warga, dan kemitraan pengepul daur ulang.", category: ClimateCategory.WASTE_CIRCULAR, location: "Palembang, Sumatra Selatan", coverImage: "/images/waste-project.jpg", budget: 145000000, co2: 54, units: 450, months: 12, hectares: 0.8, status: ProposalStatus.PUBLISHED, funded: 0, rect: [104.768, -2.992, 104.772, -2.988] },
    { orgName: "Masyarakat Peduli Hutan Kapuas", slug: "peduli-hutan-kapuas", title: "Konservasi Hutan Komunitas Kapuas", summary: "Perlindungan hutan komunitas dan patroli warga di kawasan penyangga hutan Kalimantan Tengah.", category: ClimateCategory.REFORESTATION, location: "Kapuas, Kalimantan Tengah", coverImage: "/images/forest-project.jpg", budget: 890000000, co2: 1020, units: 45000, months: 24, hectares: 120, status: ProposalStatus.PUBLISHED, funded: 0, rect: [114.03, -1.57, 114.07, -1.53] },
    { orgName: "Koperasi Energi Surya Sembalun", slug: "surya-sembalun", title: "PLTS Komunal Desa Sembalun", summary: "Instalasi pembangkit listrik tenaga surya komunal untuk 60 rumah tangga dan balai desa di kaki Rinjani.", category: ClimateCategory.RENEWABLE_ENERGY, location: "Lombok Timur, NTB", coverImage: "/images/community.jpg", budget: 540000000, co2: 96, units: 60, months: 12, hectares: 0.4, status: ProposalStatus.PUBLISHED, funded: 0, rect: [116.526, -8.444, 116.534, -8.436] },
    { orgName: "Komunitas Citarum Harum Bandung", slug: "citarum-harum-bandung", title: "Revitalisasi Sungai Citarum Hulu", summary: "Pembersihan sungai, penanaman riparian, dan edukasi masyarakat bantaran sungai di hulu Citarum.", category: ClimateCategory.WATER_CONSERVATION, location: "Bandung, Jawa Barat", coverImage: "/images/final-forest.jpg", budget: 275000000, co2: 41, units: 8000, months: 12, hectares: 6, status: ProposalStatus.PUBLISHED, funded: 0, rect: [107.612, -6.928, 107.628, -6.912] },
    { orgName: "Kelompok Tani Gambut Siak", slug: "tani-gambut-siak", title: "Restorasi Gambut Siak Berbasis Masyarakat", summary: "Pembasahan kembali (rewetting) gambut dan penanaman jenis lokal untuk mencegah kebakaran lahan.", category: ClimateCategory.REFORESTATION, location: "Siak, Riau", coverImage: "/images/forest-project.jpg", budget: 610000000, co2: 684, units: 25000, months: 24, hectares: 80, status: ProposalStatus.PUBLISHED, funded: 0, rect: [102.02, 0.96, 102.08, 1.02] },
    { orgName: "Kelompok Tani Bina Pesisir Demak", slug: "bina-pesisir-demak", title: "Mangrove Demak Tahan Rob (Selesai 2025)", summary: "Rehabilitasi mangrove pesisir Demak yang selesai dilaksanakan; contoh proyek tuntas untuk referensi dampak.", category: ClimateCategory.MANGROVE_BLUE_CARBON, location: "Demak, Jawa Tengah", coverImage: "/images/mangrove-project.jpg", budget: 390000000, co2: 420, units: 15000, months: 18, hectares: 20, status: ProposalStatus.COMPLETED, funded: 390000000, rect: [110.405, -6.835, 110.435, -6.805] },
  ];
  for (const item of showcase) {
    const org = await prisma.organization.upsert({ where: { slug: item.slug }, update: {}, create: { name: item.orgName, slug: item.slug, description: item.summary, type: OrganizationType.COMMUNITY, verificationTier: VerificationTier.TIER_1_GRASSROOTS } });
    await prisma.user.upsert({ where: { email: `${item.slug}@demo.jagalestari.id` }, update: {}, create: { email: `${item.slug}@demo.jagalestari.id`, passwordHash, name: `Admin ${item.orgName}`, role: Role.COMMUNITY_ADMIN, organizationId: org.id } });
    const [minLng, minLat, maxLng, maxLat] = item.rect;
    const polygon = { type: "Polygon", coordinates: [[[minLng, minLat], [maxLng, minLat], [maxLng, maxLat], [minLng, maxLat], [minLng, minLat]]] };
    const bibit = Math.round(item.budget * 0.45);
    const upah = Math.round(item.budget * 0.4);
    const logistik = Math.round(item.budget * 0.1);
    const monitoring = item.budget - bibit - upah - logistik;
    const proposal = await prisma.proposal.upsert({
      where: { id: `demo-${item.slug}` },
      update: { coverImage: item.coverImage, location: item.location },
      create: {
        id: `demo-${item.slug}`, organizationId: org.id, title: item.title, summary: item.summary,
        climateCategory: item.category, sdgTargets: ["SDG 13", "SDG 14"], status: item.status,
        totalBudget: item.budget, fundedAmount: item.funded, estimatedCo2Ton: item.co2,
        treeOrUnitCount: item.units, durationMonths: item.months, areaHectares: item.hectares,
        location: item.location, coverImage: item.coverImage, polygonGeoJson: polygon,
        rabItems: { create: [
          { category: RABCategory.BIBIT_MATERIAL, itemName: "Material & bibit utama", quantity: item.units, unit: "unit", unitPrice: Math.round(bibit / item.units), subtotal: bibit },
          { category: RABCategory.UPAH_LOKAL, itemName: "Upah tenaga kerja lokal", quantity: item.months, unit: "bulan", unitPrice: Math.round(upah / item.months), subtotal: upah },
          { category: RABCategory.LOGISTIK, itemName: "Logistik lapangan", quantity: 1, unit: "paket", unitPrice: logistik, subtotal: logistik },
          { category: RABCategory.MONITORING, itemName: "Monitoring & verifikasi", quantity: 6, unit: "kunjungan", unitPrice: Math.round(monitoring / 6), subtotal: monitoring },
        ] },
        milestones: { create: [
          { sequenceNumber: 1, title: "Fase persiapan & eksekusi utama", percentage: 60, amount: Math.round(item.budget * 0.6), deliverables: "Persiapan, eksekusi utama, dan bukti foto geotag", status: item.status === ProposalStatus.COMPLETED ? MilestoneStatus.DISBURSED : MilestoneStatus.READY_FOR_CLAIM },
          { sequenceNumber: 2, title: "Pemeliharaan & laporan akhir", percentage: 40, amount: item.budget - Math.round(item.budget * 0.6), deliverables: "Pemeliharaan, monitoring, dan laporan akhir", status: item.status === ProposalStatus.COMPLETED ? MilestoneStatus.DISBURSED : MilestoneStatus.LOCKED },
        ] },
      },
    });
    await prisma.$executeRaw(Prisma.sql`UPDATE "Proposal" SET "geom"=ST_SetSRID(ST_GeomFromGeoJSON(${JSON.stringify(polygon)}),4326) WHERE "id"=${proposal.id}`);
  }
  try {
    const { recalculateMatchesForMandate } = await import("../lib/matchmaking");
    await recalculateMatchesForMandate("mandate-mangrove");
    await recalculateMatchesForMandate("mandate-gresik");
  } catch { /* matching will recalculate on next mandate/proposal save */ }

  await seedDashboard(prisma, passwordHash);
  const counts = {
    organizations: await prisma.organization.count(),
    users: await prisma.user.count(),
    proposals: await prisma.proposal.count(),
    mandates: await prisma.corporateMandate.count(),
    deals: await prisma.dealRoom.count(),
    ledgerEntries: await prisma.escrowLedger.count(),
  };
  console.log("Seed selesai:", counts);
  console.log("Akun demo (password JagaLestari2026!): admin@, verifier@, nusantara-energi@, bedono@, samudra-pangan@demo.jagalestari.id");
}

main().finally(async () => prisma.$disconnect());
