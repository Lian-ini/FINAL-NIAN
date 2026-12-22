import { Suspense } from "react";
import { connection } from "next/server";
import { AppShell } from "@/app/components/app-shell";
import { notFound, redirect } from "next/navigation";
import { requireRole } from "@/lib/rbac";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { DealRoomPanel } from "./panel";

export const instant = false;

export default function DealRoomPage(props: PageProps<"/deals/[dealRoomId]">) {
  return <Suspense fallback={<main className="mx-auto max-w-3xl px-5 py-16 text-sm text-muted">Memuat…</main>}><DealRoomInner {...props} /></Suspense>;
}

async function DealRoomInner({ params }: PageProps<"/deals/[dealRoomId]">) {
  await connection();
  const actor = await requireRole([Role.COMPANY_PIC, Role.COMMUNITY_ADMIN]).catch(() => null);
  if (!actor) redirect("/login");
  const { dealRoomId } = await params;
  const deal = await prisma.dealRoom.findUnique({ where: { id: dealRoomId }, include: { proposal: true, company: true, community: true, messages: { orderBy: { createdAt: "asc" }, include: { sender: true } }, ledgerEntries: { orderBy: { createdAt: "asc" } } } });
  if (!deal) notFound();
  const isCompany = actor.role === Role.COMPANY_PIC && deal.companyOrgId === actor.organizationId;
  const isCommunity = actor.role === Role.COMMUNITY_ADMIN && deal.communityOrgId === actor.organizationId;
  if (!isCompany && !isCommunity) redirect("/dashboard");
  return <AppShell active="deal"><header className="relative flex flex-wrap items-start justify-between gap-4 overflow-hidden rounded-3xl border border-neon/20 bg-tint bg-grid p-6 text-deep shadow-glow sm:p-8"><div><p className="text-xs font-bold uppercase tracking-widest text-lime">B2B Deal Room</p><h1 className="mt-2 text-2xl font-bold">{deal.proposal.title}</h1><p className="mt-2 text-sm text-mute">{deal.company.name} ↔ {deal.community.name}</p></div><span className="rounded-full bg-white/15 px-3 py-2 text-xs font-bold">{deal.status.replaceAll("_", " ")}</span></header><DealRoomPanel deal={{ id: deal.id, status: deal.status, amount: deal.committedAmount.toString(), isCompany, messages: deal.messages.map((message)=>({ id:message.id, sender:message.sender.name, own:message.senderId===actor.id, text:message.message, attachmentUrl:message.attachmentUrl, createdAt:message.createdAt.toISOString() })), ledger:deal.ledgerEntries.map((entry)=>({id:entry.id,type:entry.entryType,amount:entry.amount.toString(),referenceCode:entry.referenceCode,notes:entry.notes,createdAt:entry.createdAt.toISOString()})) }}/></AppShell>;
}
