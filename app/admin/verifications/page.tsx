import Link from "next/link";
import { requireRole } from "@/lib/rbac";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { VerificationQueue } from "./queue";

export const instant = false;

export default async function VerificationPage() {
  const actor = await requireRole([Role.SUPER_ADMIN]);
  const documents = await prisma.verificationDocument.findMany({ where: { status: "PENDING" }, include: { organization: true }, orderBy: { createdAt: "asc" } });
  return <main className="min-h-screen bg-[#f7f8f2] px-5 py-8"><div className="mx-auto max-w-5xl"><Link href="/dashboard" className="text-sm font-bold text-[#21845a]">← Dashboard</Link><p className="mt-6 text-xs font-extrabold uppercase tracking-widest text-[#21845a]">Admin</p><h1 className="mt-2 text-3xl font-bold text-[#123d32]">Verifikasi KYB/KYC</h1><p className="mt-2 text-sm text-[#718077]">{documents.length} dokumen menunggu pemeriksaan.</p><VerificationQueue initialDocuments={documents.map((doc) => ({ id: doc.id, organization: doc.organization.name, type: doc.docType, url: `/api/verification-documents/${doc.id}`, organizationId: doc.organizationId }))} reviewerId={actor.id}/></div></main>;
}
