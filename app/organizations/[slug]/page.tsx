import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Header from "@/app/components/header";

export const instant = false;
import { prisma } from "@/lib/prisma";

export default function OrganizationProfile(props: PageProps<"/organizations/[slug]">) {
  return <Suspense fallback={<main className="mx-auto max-w-3xl px-5 py-16 text-sm text-muted">Memuat…</main>}><OrganizationInner {...props} /></Suspense>;
}

async function OrganizationInner({ params }: PageProps<"/organizations/[slug]">) {
  await connection();
  const { slug } = await params;
  const organization = await prisma.organization.findUnique({ where: { slug, isActive: true, type: "COMMUNITY" }, include: { proposals: { where: { status: { in: ["PUBLISHED", "FUNDED", "COMPLETED"] } }, orderBy: { createdAt: "desc" } } } });
  if (!organization) notFound();
  const completed = organization.proposals.filter((proposal) => proposal.status === "COMPLETED");
  return <main className="min-h-screen bg-canvas text-ink"><Header /><article className="mx-auto max-w-5xl px-5 py-10"><header className="relative overflow-hidden rounded-3xl border border-neon/20 bg-tint bg-grid p-8 text-deep shadow-glow sm:p-12"><p className="text-xs font-bold uppercase tracking-widest text-lime">Community profile · {organization.verificationTier.replaceAll("_", " ")}</p><h1 className="mt-4 text-4xl font-bold">{organization.name}</h1><p className="mt-4 max-w-2xl leading-7 text-mute">{organization.description}</p><div className="mt-8 flex gap-8"><div><p className="text-2xl font-bold">{organization.proposals.length}</p><p className="text-xs text-mute">Proyek aktif</p></div><div><p className="text-2xl font-bold">{completed.length}</p><p className="text-xs text-mute">Proyek selesai</p></div><div><p className="text-2xl font-bold">{completed.reduce((sum, proposal) => sum + proposal.estimatedCo2Ton, 0).toLocaleString("id-ID")}</p><p className="text-xs text-mute">Ton estimasi CO₂e</p></div></div></header><section className="mt-10"><h2 className="text-2xl font-bold text-ink">Portofolio iklim</h2><div className="mt-5 grid gap-4 md:grid-cols-2">{organization.proposals.map((proposal)=><article key={proposal.id} className="rounded-2xl border border-line bg-surface p-6 shadow-panel"><p className="text-[10px] font-bold uppercase tracking-widest text-neon">{proposal.climateCategory.replaceAll("_", " ")}</p><h3 className="mt-3 text-xl font-bold text-ink">{proposal.title}</h3><p className="mt-2 text-sm leading-6 text-muted">{proposal.summary}</p><div className="mt-5 flex justify-between border-t pt-4 text-xs"><span>{proposal.areaHectares} ha · {proposal.estimatedCo2Ton} ton CO₂e</span><span className="font-bold">{proposal.status}</span></div></article>)}</div>{!organization.proposals.length&&<p className="mt-4 text-sm text-muted">Belum ada proyek yang dipublikasikan.</p>}</section></article></main>;
}
