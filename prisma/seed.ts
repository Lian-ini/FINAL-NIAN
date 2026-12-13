import { Prisma, PrismaClient, OrganizationType, Role, VerificationTier, SiteType, ClimateCategory, ProposalStatus, MandateStatus, RABCategory } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();
const mangrove = { type: "Polygon", coordinates: [[[104.7825, -2.4372], [104.7875, -2.4372], [104.7875, -2.4328], [104.7825, -2.4328], [104.7825, -2.4372]]] };
const gresik = { type: "Polygon", coordinates: [[[112.6226, -7.1772], [112.6274, -7.1772], [112.6274, -7.1728], [112.6226, -7.1728], [112.6226, -7.1772]]] };
const southSumatra = { type: "Polygon", coordinates: [[[104.7325, -2.4672], [104.7375, -2.4672], [104.7375, -2.4628], [104.7325, -2.4628], [104.7325, -2.4672]]] };

async function main(): Promise<void> {
  const passwordHash = await hash("EcoGrantDemo2026!", 12);
  const companyData = [
    { name: "Nusantara Energi Bersih", slug: "nusantara-energi", description: "Perusahaan energi dengan fokus transisi energi dan restorasi pesisir." },
    { name: "Gresik Manufaktur Hijau", slug: "gresik-manufaktur", description: "Manufaktur berkomitmen pada ekonomi sirkular dan aksi iklim lokal." },
  ];
  for (const company of companyData) {
    const org = await prisma.organization.upsert({ where: { slug: company.slug }, update: {}, create: { ...company, type: OrganizationType.CORPORATE, verificationTier: VerificationTier.CORP_VERIFIED } });
    await prisma.user.upsert({ where: { email: `${company.slug}@demo.ecogrant.id` }, update: {}, create: { email: `${company.slug}@demo.ecogrant.id`, passwordHash, name: `${company.name} PIC`, role: Role.COMPANY_PIC, organizationId: org.id } });
  }
  const communities = [
    { name: "Koperasi Pesisir Banyuasin", slug: "pesisir-banyuasin", category: ClimateCategory.MANGROVE_BLUE_CARBON, polygon: mangrove, title: "Pemulihan Mangrove Muara Banyuasin", summary: "Penanaman dan pemeliharaan mangrove berbasis kelompok pesisir Banyuasin.", lat: -2.435, lng: 104.785 },
    { name: "Forum Hijau Gresik", slug: "forum-hijau-gresik", category: ClimateCategory.REFORESTATION, polygon: gresik, title: "Koridor Pohon Pesisir Gresik", summary: "Pemulihan koridor hijau dengan bibit lokal dan pemantauan warga.", lat: -7.175, lng: 112.625 },
    { name: "Lestari Sumsel", slug: "lestari-sumsel", category: ClimateCategory.MANGROVE_BLUE_CARBON, polygon: southSumatra, title: "Sabuk Hijau Sumatra Selatan", summary: "Restorasi habitat pesisir dan penguatan penghidupan komunitas lokal.", lat: -2.465, lng: 104.735 },
  ];
  for (const community of communities) {
    const org = await prisma.organization.upsert({ where: { slug: community.slug }, update: {}, create: { name: community.name, slug: community.slug, description: community.summary, type: OrganizationType.COMMUNITY, verificationTier: VerificationTier.TIER_1_GRASSROOTS } });
    await prisma.user.upsert({ where: { email: `${community.slug}@demo.ecogrant.id` }, update: {}, create: { email: `${community.slug}@demo.ecogrant.id`, passwordHash, name: `Admin ${community.name}`, role: Role.COMMUNITY_ADMIN, organizationId: org.id } });
    const proposal = await prisma.proposal.upsert({ where: { id: `demo-${community.slug}` }, update: {}, create: { id: `demo-${community.slug}`, organizationId: org.id, title: community.title, summary: community.summary, climateCategory: community.category, sdgTargets: ["SDG 13", "SDG 14"], status: ProposalStatus.PUBLISHED, totalBudget: 480000000, estimatedCo2Ton: community.category === ClimateCategory.MANGROVE_BLUE_CARBON ? 504 : 306, treeOrUnitCount: 18000, durationMonths: 18, areaHectares: 24, polygonGeoJson: community.polygon, rabItems: { create: [{ category: RABCategory.BIBIT_MATERIAL, itemName: "Bibit lokal", quantity: 18000, unit: "bibit", unitPrice: 8000, subtotal: 144000000 }, { category: RABCategory.UPAH_LOKAL, itemName: "Upah penanaman dan pemeliharaan", quantity: 18, unit: "bulan", unitPrice: 12000000, subtotal: 216000000 }, { category: RABCategory.LOGISTIK, itemName: "Pengiriman dan logistik lapangan", quantity: 1, unit: "paket", unitPrice: 60000000, subtotal: 60000000 }, { category: RABCategory.MONITORING, itemName: "Monitoring lapangan", quantity: 12, unit: "kunjungan", unitPrice: 5000000, subtotal: 60000000 }] }, milestones: { create: [{ sequenceNumber: 1, title: "Penanaman dan persiapan", percentage: 60, amount: 288000000, deliverables: "Persiapan lahan, bibit, dan laporan penanaman", status: "READY_FOR_CLAIM" }, { sequenceNumber: 2, title: "Pemeliharaan dan evaluasi", percentage: 40, amount: 192000000, deliverables: "Pemeliharaan, survival rate, dan laporan akhir", status: "LOCKED" }] } } });
    await prisma.$executeRaw(Prisma.sql`UPDATE "Proposal" SET "geom"=ST_SetSRID(ST_GeomFromGeoJSON(${JSON.stringify(community.polygon)}),4326) WHERE "id"=${proposal.id}`);
  }
  const energy = await prisma.organization.findUniqueOrThrow({ where: { slug: "nusantara-energi" } });
  const factory = await prisma.organization.findUniqueOrThrow({ where: { slug: "gresik-manufaktur" } });
  await prisma.operationalSite.upsert({ where: { id: "site-plaju" }, update: {}, create: { id: "site-plaju", organizationId: energy.id, name: "Kantor Operasional Plaju", siteType: SiteType.FACTORY, latitude: -2.98, longitude: 104.78, ring1RadiusKm: 25, ring2RadiusKm: 100 } });
  await prisma.operationalSite.upsert({ where: { id: "site-gresik" }, update: {}, create: { id: "site-gresik", organizationId: factory.id, name: "Pabrik Gresik", siteType: SiteType.FACTORY, latitude: -7.16, longitude: 112.65, ring1RadiusKm: 10, ring2RadiusKm: 50 } });
  await prisma.$executeRaw(Prisma.sql`UPDATE "OperationalSite" SET "geom"=ST_SetSRID(ST_MakePoint("longitude","latitude"),4326) WHERE "id" IN ('site-plaju','site-gresik')`);
  await prisma.corporateMandate.upsert({ where: { id: "mandate-mangrove" }, update: {}, create: { id: "mandate-mangrove", organizationId: energy.id, title: "Restorasi pesisir Sumatra Selatan", sdgTargets: ["SDG 13", "SDG 14"], climateCategory: ClimateCategory.MANGROVE_BLUE_CARBON, minBudget: 100000000, maxBudget: 1000000000, targetCo2Ton: 500, minCommunityTier: VerificationTier.TIER_1_GRASSROOTS, status: MandateStatus.ACTIVE } });
  await prisma.user.upsert({ where: { email: "admin@demo.ecogrant.id" }, update: {}, create: { email: "admin@demo.ecogrant.id", passwordHash, name: "EcoGrant Super Admin", role: Role.SUPER_ADMIN, organizationId: energy.id } });
  await prisma.user.upsert({ where: { email: "verifier@demo.ecogrant.id" }, update: {}, create: { email: "verifier@demo.ecogrant.id", passwordHash, name: "Field Verifier Sumsel", role: Role.FIELD_VERIFIER, organizationId: (await prisma.organization.findUniqueOrThrow({ where: { slug: "pesisir-banyuasin" } })).id } });
}

main().finally(async () => prisma.$disconnect());
