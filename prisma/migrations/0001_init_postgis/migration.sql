CREATE EXTENSION IF NOT EXISTS postgis;

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('SUPER_ADMIN', 'COMMUNITY_ADMIN', 'COMPANY_PIC', 'FIELD_VERIFIER');

-- CreateEnum
CREATE TYPE "OrganizationType" AS ENUM ('COMMUNITY', 'CORPORATE');

-- CreateEnum
CREATE TYPE "VerificationTier" AS ENUM ('UNVERIFIED', 'TIER_1_GRASSROOTS', 'TIER_2_INSTITUTIONAL', 'CORP_VERIFIED');

-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('KTP_KETUA', 'SURAT_DOMISILI', 'AKTA_SK', 'NPWP', 'NIB', 'SURAT_TUGAS_PIC');

-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "SiteType" AS ENUM ('FACTORY', 'OFFICE', 'MINING_CONCESSION', 'BRANCH');

-- CreateEnum
CREATE TYPE "ClimateCategory" AS ENUM ('MANGROVE_BLUE_CARBON', 'REFORESTATION', 'RENEWABLE_ENERGY', 'WASTE_CIRCULAR', 'WATER_CONSERVATION');

-- CreateEnum
CREATE TYPE "MandateStatus" AS ENUM ('ACTIVE', 'PAUSED', 'FULFILLED');

-- CreateEnum
CREATE TYPE "ProposalStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'PUBLISHED', 'FUNDED', 'COMPLETED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "RABCategory" AS ENUM ('BIBIT_MATERIAL', 'UPAH_LOKAL', 'LOGISTIK', 'MONITORING', 'ADMIN');

-- CreateEnum
CREATE TYPE "MilestoneStatus" AS ENUM ('LOCKED', 'READY_FOR_CLAIM', 'UNDER_REVIEW', 'DISBURSED');

-- CreateEnum
CREATE TYPE "DealStatus" AS ENUM ('INQUIRY', 'PITCH_SCHEDULED', 'TERM_SHEET_SENT', 'COMMITTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "LedgerEntryType" AS ENUM ('DEPOSIT', 'DISBURSEMENT', 'PLATFORM_FEE', 'REVERSAL');

-- CreateEnum
CREATE TYPE "DisbursementStatus" AS ENUM ('PENDING_REVIEW', 'APPROVED', 'REJECTED_REVISION');

-- CreateEnum
CREATE TYPE "FieldVerificationStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'COMMUNITY_ADMIN',
    "organizationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Organization" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "type" "OrganizationType" NOT NULL,
    "verificationTier" "VerificationTier" NOT NULL DEFAULT 'UNVERIFIED',
    "description" TEXT NOT NULL DEFAULT '',
    "npwp" TEXT,
    "nib" TEXT,
    "skKemenkumham" TEXT,
    "bankAccountNumber" TEXT,
    "bankName" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Organization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VerificationDocument" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "docType" "DocumentType" NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL DEFAULT 'application/pdf',
    "status" "ReviewStatus" NOT NULL DEFAULT 'PENDING',
    "reviewerNotes" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VerificationDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OperationalSite" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "siteType" "SiteType" NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "geom" geometry(Point, 4326),
    "ring1RadiusKm" DOUBLE PRECISION NOT NULL DEFAULT 10,
    "ring2RadiusKm" DOUBLE PRECISION NOT NULL DEFAULT 50,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OperationalSite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CorporateMandate" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "sdgTargets" TEXT[],
    "climateCategory" "ClimateCategory" NOT NULL,
    "minBudget" DECIMAL(18,2) NOT NULL,
    "maxBudget" DECIMAL(18,2) NOT NULL,
    "targetCo2Ton" DOUBLE PRECISION NOT NULL,
    "minCommunityTier" "VerificationTier" NOT NULL DEFAULT 'UNVERIFIED',
    "status" "MandateStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CorporateMandate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Proposal" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "climateCategory" "ClimateCategory" NOT NULL,
    "sdgTargets" TEXT[],
    "status" "ProposalStatus" NOT NULL DEFAULT 'DRAFT',
    "totalBudget" DECIMAL(18,2) NOT NULL,
    "fundedAmount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "estimatedCo2Ton" DOUBLE PRECISION NOT NULL,
    "treeOrUnitCount" INTEGER NOT NULL,
    "durationMonths" INTEGER NOT NULL,
    "areaHectares" DOUBLE PRECISION NOT NULL,
    "polygonGeoJson" JSONB NOT NULL,
    "geom" geometry(Polygon, 4326),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Proposal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProposalRABItem" (
    "id" TEXT NOT NULL,
    "proposalId" TEXT NOT NULL,
    "category" "RABCategory" NOT NULL,
    "itemName" TEXT NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "unit" TEXT NOT NULL,
    "unitPrice" DECIMAL(18,2) NOT NULL,
    "subtotal" DECIMAL(18,2) NOT NULL,

    CONSTRAINT "ProposalRABItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProposalMilestone" (
    "id" TEXT NOT NULL,
    "proposalId" TEXT NOT NULL,
    "sequenceNumber" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "percentage" INTEGER NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "deliverables" TEXT NOT NULL,
    "status" "MilestoneStatus" NOT NULL DEFAULT 'LOCKED',

    CONSTRAINT "ProposalMilestone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MatchScore" (
    "id" TEXT NOT NULL,
    "mandateId" TEXT NOT NULL,
    "proposalId" TEXT NOT NULL,
    "totalScore" DOUBLE PRECISION NOT NULL,
    "geoScore" DOUBLE PRECISION NOT NULL,
    "thematicScore" DOUBLE PRECISION NOT NULL,
    "budgetScore" DOUBLE PRECISION NOT NULL,
    "tierScore" DOUBLE PRECISION NOT NULL,
    "distanceKm" DOUBLE PRECISION NOT NULL,
    "matchReason" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MatchScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DealRoom" (
    "id" TEXT NOT NULL,
    "mandateId" TEXT NOT NULL,
    "proposalId" TEXT NOT NULL,
    "companyOrgId" TEXT NOT NULL,
    "communityOrgId" TEXT NOT NULL,
    "status" "DealStatus" NOT NULL DEFAULT 'INQUIRY',
    "committedAmount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "cancellationReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DealRoom_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DealMessage" (
    "id" TEXT NOT NULL,
    "dealRoomId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "attachmentUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DealMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EscrowLedger" (
    "id" TEXT NOT NULL,
    "dealRoomId" TEXT NOT NULL,
    "proposalId" TEXT NOT NULL,
    "entryType" "LedgerEntryType" NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "referenceCode" TEXT NOT NULL,
    "notes" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EscrowLedger_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DisbursementRequest" (
    "id" TEXT NOT NULL,
    "milestoneId" TEXT NOT NULL,
    "proposalId" TEXT NOT NULL,
    "status" "DisbursementStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "actualExpense" DECIMAL(18,2) NOT NULL,
    "receiptUrls" TEXT[],
    "verifierNotes" TEXT,
    "reviewedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DisbursementRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FieldUpdate" (
    "id" TEXT NOT NULL,
    "proposalId" TEXT NOT NULL,
    "disbursementRequestId" TEXT,
    "mediaUrl" TEXT NOT NULL,
    "caption" TEXT NOT NULL,
    "capturedLat" DOUBLE PRECISION NOT NULL,
    "capturedLng" DOUBLE PRECISION NOT NULL,
    "capturedAt" TIMESTAMP(3) NOT NULL,
    "isGpsValid" BOOLEAN NOT NULL,
    "distanceFromSiteMeters" DOUBLE PRECISION NOT NULL,
    "perceptualHash" TEXT NOT NULL,
    "verifierStatus" "FieldVerificationStatus" NOT NULL DEFAULT 'PENDING',

    CONSTRAINT "FieldUpdate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmbedWidgetConfig" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "apiKey" TEXT NOT NULL,
    "primaryColor" TEXT NOT NULL DEFAULT '#21845a',
    "showBudget" BOOLEAN NOT NULL DEFAULT true,
    "selectedProposalIds" TEXT[],

    CONSTRAINT "EmbedWidgetConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "organizationId" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "oldValue" JSONB,
    "newValue" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Organization_slug_key" ON "Organization"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "ProposalMilestone_proposalId_sequenceNumber_key" ON "ProposalMilestone"("proposalId", "sequenceNumber");

-- CreateIndex
CREATE UNIQUE INDEX "MatchScore_mandateId_proposalId_key" ON "MatchScore"("mandateId", "proposalId");

-- CreateIndex
CREATE UNIQUE INDEX "EscrowLedger_referenceCode_key" ON "EscrowLedger"("referenceCode");

-- CreateIndex
CREATE UNIQUE INDEX "FieldUpdate_perceptualHash_key" ON "FieldUpdate"("perceptualHash");

-- CreateIndex
CREATE UNIQUE INDEX "EmbedWidgetConfig_organizationId_key" ON "EmbedWidgetConfig"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "EmbedWidgetConfig_apiKey_key" ON "EmbedWidgetConfig"("apiKey");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VerificationDocument" ADD CONSTRAINT "VerificationDocument_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OperationalSite" ADD CONSTRAINT "OperationalSite_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CorporateMandate" ADD CONSTRAINT "CorporateMandate_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Proposal" ADD CONSTRAINT "Proposal_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProposalRABItem" ADD CONSTRAINT "ProposalRABItem_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "Proposal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProposalMilestone" ADD CONSTRAINT "ProposalMilestone_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "Proposal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MatchScore" ADD CONSTRAINT "MatchScore_mandateId_fkey" FOREIGN KEY ("mandateId") REFERENCES "CorporateMandate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MatchScore" ADD CONSTRAINT "MatchScore_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "Proposal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DealRoom" ADD CONSTRAINT "DealRoom_mandateId_fkey" FOREIGN KEY ("mandateId") REFERENCES "CorporateMandate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DealRoom" ADD CONSTRAINT "DealRoom_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "Proposal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DealRoom" ADD CONSTRAINT "DealRoom_companyOrgId_fkey" FOREIGN KEY ("companyOrgId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DealRoom" ADD CONSTRAINT "DealRoom_communityOrgId_fkey" FOREIGN KEY ("communityOrgId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DealMessage" ADD CONSTRAINT "DealMessage_dealRoomId_fkey" FOREIGN KEY ("dealRoomId") REFERENCES "DealRoom"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DealMessage" ADD CONSTRAINT "DealMessage_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EscrowLedger" ADD CONSTRAINT "EscrowLedger_dealRoomId_fkey" FOREIGN KEY ("dealRoomId") REFERENCES "DealRoom"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EscrowLedger" ADD CONSTRAINT "EscrowLedger_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "Proposal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DisbursementRequest" ADD CONSTRAINT "DisbursementRequest_milestoneId_fkey" FOREIGN KEY ("milestoneId") REFERENCES "ProposalMilestone"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DisbursementRequest" ADD CONSTRAINT "DisbursementRequest_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "Proposal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DisbursementRequest" ADD CONSTRAINT "DisbursementRequest_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FieldUpdate" ADD CONSTRAINT "FieldUpdate_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "Proposal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmbedWidgetConfig" ADD CONSTRAINT "EmbedWidgetConfig_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;


CREATE INDEX "OperationalSite_geom_gist" ON "OperationalSite" USING GIST ("geom");
CREATE INDEX "Proposal_geom_gist" ON "Proposal" USING GIST ("geom");

CREATE FUNCTION reject_escrow_ledger_mutation() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'EscrowLedger is append-only; corrections require a REVERSAL entry';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "EscrowLedger_immutable"
BEFORE UPDATE OR DELETE ON "EscrowLedger"
FOR EACH ROW EXECUTE FUNCTION reject_escrow_ledger_mutation();
