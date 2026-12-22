-- AlterTable
ALTER TABLE "Organization" ADD COLUMN     "csrBudget" DECIMAL(18,2),
ADD COLUMN     "focusSectors" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "notificationPrefs" JSONB;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "teamRole" TEXT;

-- CreateTable
CREATE TABLE "StoredFile" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT,
    "mimeType" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "isPrivate" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoredFile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlatformSetting" (
    "id" TEXT NOT NULL DEFAULT 'platform',
    "data" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlatformSetting_pkey" PRIMARY KEY ("id")
);

