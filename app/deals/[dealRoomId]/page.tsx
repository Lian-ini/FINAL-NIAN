import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireRole } from "@/lib/rbac";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { DealRoomPanel } from "./panel";

export const instant = false;

export default async function DealRoomPage({ params }: PageProps<"/deals/[dealRoomId]">) {
  const actor = await requireRole([Role.COMPANY_PIC, Role.COMMUNITY_ADMIN]);
  const { dealRoomId } = await params;
  const deal = await prisma.dealRoom.findUnique({ where: { id: dealRoomId }, include: { proposal: true, company: true, community: true, messages: { orderBy: { createdAt: "asc" }, include: { sender: true } }, ledgerEntries: { orderBy: { createdAt: "asc" } } } });
  if (!deal) notFound();
  const isCompany = actor.role === Role.COMPANY_PIC && deal.companyOrgId === actor.organizationId;
  const isCommunity = actor.role === Role.COMMUNITY_ADMIN && deal.communityOrgId === actor.organizationId;
  if (!isCompany && !isCommunity) redirect("/dashboard");
  return <main className="min-h-screen bg-[#f7f8f2] px-5 py-8"><div className="mx-auto max-w-5xl"><Link href="/dashboard" className="text-sm font-bold text-[#21845a]">← Workspace</Link><header className="mt-6 flex flex-wrap items-start justify-between gap-4 rounded-2xl bg-[#123d32] p-6 text-white"><div><p className="text-xs font-bold uppercase tracking-widest text-[#b9db79]">B2B Deal Room</p><h1 className="mt-2 text-2xl font-bold">{deal.proposal.title}</h1><p className="mt-2 text-sm text-white/65">{deal.company.name} ↔ {deal.community.name}</p></div><span className="rounded-full bg-white/15 px-3 py-2 text-xs font-bold">{deal.status.replaceAll("_", " ")}</span></header><DealRoomPanel deal={{ id: deal.id, status: deal.status, amount: deal.committedAmount.toString(), isCompany, messages: deal.messages.map((message)=>({ id:message.id, sender:message.sender.name, own:message.senderId===actor.id, text:message.message, attachmentUrl:message.attachmentUrl, createdAt:message.createdAt.toISOString() })), ledger:deal.ledgerEntries.map((entry)=>({id:entry.id,type:entry.entryType,amount:entry.amount.toString(),referenceCode:entry.referenceCode,notes:entry.notes,createdAt:entry.createdAt.toISOString()})) }}/></div></main>;
}
