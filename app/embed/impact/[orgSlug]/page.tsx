import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ImpactMap } from "@/app/components/impact-map";
import type { FeatureCollection, Polygon } from "geojson";

export const instant = false;

export default async function PublicImpactEmbed({ params }: PageProps<"/embed/impact/[orgSlug]">) {
  const { orgSlug } = await params;
  const organization = await prisma.organization.findUnique({ where: { slug: orgSlug, type: "CORPORATE", isActive: true }, include: { embedWidget: true } });
  if (!organization?.embedWidget) notFound();
  const deals = await prisma.dealRoom.findMany({ where: { companyOrgId: organization.id, status: "COMMITTED", proposalId: { in: organization.embedWidget.selectedProposalIds } }, include: { proposal: { include: { fieldUpdates: { where: { isGpsValid: true, verifierStatus: "VERIFIED" }, orderBy: { capturedAt: "desc" } } } } } });
  const features = deals.flatMap((deal) => {
    const geometry = deal.proposal.polygonGeoJson as unknown as Polygon;
    if (geometry.type !== "Polygon") return [];
    const properties = { id: deal.proposal.id, title: deal.proposal.title, climateCategory: deal.proposal.climateCategory, totalBudget: organization.embedWidget?.showBudget ? deal.proposal.totalBudget.toString() : "0", estimatedCo2Ton: deal.proposal.estimatedCo2Ton, status: deal.proposal.status, fieldUpdates: deal.proposal.fieldUpdates.map((update)=>({mediaUrl:update.mediaUrl,caption:update.caption,capturedAt:update.capturedAt.toISOString()})), funders: [organization.name] };
    return [{ type: "Feature" as const, geometry, properties }];
  });
  const data: FeatureCollection<Polygon, { id: string; title: string; climateCategory: string; totalBudget: string; estimatedCo2Ton: number; status: string; fieldUpdates?: {mediaUrl:string;caption:string;capturedAt:string}[]; funders?:string[] }> = { type: "FeatureCollection", features };
  return <main className="min-h-screen bg-[#f7f8f2] p-3" style={{ "--embed-primary": organization.embedWidget.primaryColor } as React.CSSProperties}><header className="mx-auto flex max-w-7xl items-center justify-between py-4"><div><p className="text-xs font-bold uppercase tracking-widest" style={{ color: organization.embedWidget.primaryColor }}>Climate impact</p><h1 className="mt-1 text-xl font-bold text-[#123d32]">{organization.name}</h1></div><span className="rounded-full bg-white px-3 py-2 text-xs font-bold">{deals.length} projects</span></header><div className="mx-auto max-w-7xl"><ImpactMap initialData={data} readOnly showBudget={organization.embedWidget.showBudget}/></div></main>;
}
