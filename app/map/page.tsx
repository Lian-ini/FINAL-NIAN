import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ImpactMap } from "@/app/components/impact-map";
import type { FeatureCollection, Polygon } from "geojson";

export const instant = false;

export default async function MapPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const proposals = await prisma.proposal.findMany({ where: { status: { in: ["PUBLISHED", "FUNDED"] }, organization: { isActive: true } }, include: { fieldUpdates: { where: { isGpsValid: true, verifierStatus: "VERIFIED" }, orderBy: { capturedAt: "desc" } }, dealRooms: { where: { status: "COMMITTED" }, include: { company: true } } } });
  const features = proposals.flatMap((proposal) => {
    const geometry = proposal.polygonGeoJson as unknown as Polygon;
    if (geometry.type !== "Polygon") return [];
    return [{ type: "Feature" as const, geometry, properties: { id: proposal.id, title: proposal.title, climateCategory: proposal.climateCategory, totalBudget: proposal.totalBudget.toString(), estimatedCo2Ton: proposal.estimatedCo2Ton, status: proposal.status, fieldUpdates: proposal.fieldUpdates.map((update)=>({mediaUrl:update.mediaUrl,caption:update.caption,capturedAt:update.capturedAt.toISOString()})), funders: [...new Set(proposal.dealRooms.map((deal)=>deal.company.name))] } }];
  });
  const initialData: FeatureCollection<Polygon, { id: string; title: string; climateCategory: string; totalBudget: string; estimatedCo2Ton: number; status: string; fieldUpdates?: {mediaUrl:string;caption:string;capturedAt:string}[]; funders?:string[] }> = { type: "FeatureCollection", features };
  return <main className="min-h-screen bg-[#f7f8f2] px-5 py-8 text-[#18241f]"><div className="mx-auto max-w-7xl"><Link href="/dashboard" className="text-sm font-bold text-[#21845a]">← Kembali ke workspace</Link><div className="mb-6 mt-5 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-[#21845a]">Geospatial impact</p><h1 className="mt-2 text-3xl font-bold text-[#123d32]">Peta dampak iklim</h1><p className="mt-2 text-sm text-[#718077]">Jelajahi proyek aktif, lihat ringkasan, atau gambar area kerja dan hitung luasnya.</p></div><span className="rounded-full bg-[#dfeec6] px-3 py-2 text-xs font-bold text-[#315b43]">{proposals.length} proposal terbuka</span></div><ImpactMap initialData={initialData} allowRadiusFilter={session.user.role==="COMPANY_PIC"}/></div></main>;
}
