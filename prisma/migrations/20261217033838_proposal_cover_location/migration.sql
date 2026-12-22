-- DropIndex
DROP INDEX "OperationalSite_geom_gist";

-- DropIndex
DROP INDEX "Proposal_geom_gist";

-- AlterTable
ALTER TABLE "Proposal" ADD COLUMN     "coverImage" TEXT NOT NULL DEFAULT '/images/mangrove-project.jpg',
ADD COLUMN     "location" TEXT NOT NULL DEFAULT '';
