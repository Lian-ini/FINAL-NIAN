import { Suspense } from "react";
import { connection } from "next/server";
import { PageHeader } from "@/app/components/shell/page-header";
import { SkeletonTable } from "@/app/components/ui/states";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/rbac";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { VerificationQueue } from "./queue";
import { AdminOpsPanel } from "./ops-panel";

export const instant = false;

export default function VerificationPage() {
  return <Suspense fallback={<SkeletonTable rows={6} />}><VerificationInner /></Suspense>;
}

async function VerificationInner() {
  await connection();
  const actor = await requireRole([Role.SUPER_ADMIN]).catch(() => null);
  if (!actor) redirect("/login");
  const [documents, organizations, ledger] = await Promise.all([
    prisma.verificationDocument.findMany({ where: { status: "PENDING" }, include: { organization: true }, orderBy: { createdAt: "asc" } }),
    prisma.organization.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true, slug: true, type: true, verificationTier: true, isActive: true } }),
    prisma.escrowLedger.findMany({ orderBy: { createdAt: "desc" }, take: 12, include: { proposal: { select: { title: true } } } }),
  ]);
  return <><PageHeader crumbs={[["Ringkasan", "/admin"], ["Dokumen Legal"]]} title="Dokumen Legal (KYB/KYC)" description={`${documents.length} dokumen menunggu pemeriksaan. Data di halaman ini berasal dari database.`} /><VerificationQueue initialDocuments={documents.map((doc) => ({ id: doc.id, organization: doc.organization.name, type: doc.docType, url: `/api/verification-documents/${doc.id}`, organizationId: doc.organizationId }))} reviewerId={actor.id}/><AdminOpsPanel organizations={organizations.map((org)=>({id:org.id,name:org.name,slug:org.slug,type:org.type,tier:org.verificationTier,isActive:org.isActive}))} ledger={ledger.map((entry)=>({id:entry.id,type:entry.entryType,amount:entry.amount.toString(),referenceCode:entry.referenceCode,notes:entry.notes,proposalTitle:entry.proposal.title,createdAt:entry.createdAt.toISOString()}))}/></>;
}
