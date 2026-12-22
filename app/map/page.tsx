import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Header from "@/app/components/header";
import { ImpactMap } from "@/app/components/impact-map";
import { toProjectCollection } from "@/lib/map/build-features";

export const instant = false;

export const metadata: Metadata = {
  title: "Peta Dampak Iklim | Jaga Lestari",
  description: "Peta publik seluruh proyek iklim komunitas: mana yang butuh dana, sedang dikerjakan, dan sudah selesai.",
};

const PUBLIC_STATUSES = ["PUBLISHED", "FUNDED", "COMPLETED"] as const;

/** Halaman publik: siapa pun bisa melihat proyek demi transparansi, tanpa login. */
export default function MapPage() {
  return (
    <main className="min-h-screen bg-canvas text-ink">
      <Header />
      <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-6 sm:px-6 lg:px-8">
        <Suspense fallback={<p className="py-16 text-center text-sm text-muted">Memuat peta proyek…</p>}>
          <MapContent />
        </Suspense>
      </div>
    </main>
  );
}

async function loadProjects() {
  const proposals = await prisma.proposal.findMany({
    where: { status: { in: [...PUBLIC_STATUSES] }, organization: { isActive: true } },
    orderBy: [{ status: "asc" }, { title: "asc" }],
    select: {
      id: true, title: true, climateCategory: true, status: true, totalBudget: true, fundedAmount: true,
      estimatedCo2Ton: true, areaHectares: true, location: true, polygonGeoJson: true,
      organization: { select: { name: true } },
      fieldUpdates: { where: { isGpsValid: true, verifierStatus: "VERIFIED" }, orderBy: { capturedAt: "desc" }, select: { mediaUrl: true, caption: true, capturedAt: true } },
      dealRooms: { where: { status: "COMMITTED" }, select: { company: { select: { name: true } } } },
    },
  });
  return toProjectCollection(
    proposals.map(({ organization, dealRooms, ...proposal }) => ({
      ...proposal,
      orgName: organization.name,
      funders: [...new Set(dealRooms.map((deal) => deal.company.name))],
    })),
  );
}

async function MapContent() {
  await connection();
  const [session, data] = await Promise.all([auth(), loadProjects()]);
  const projects = data.features.map((feature) => feature.properties);
  const totalBudget = projects.reduce((sum, project) => sum + (project.totalBudget ?? 0), 0);
  const totalFunded = projects.reduce((sum, project) => sum + (project.fundedAmount ?? 0), 0);
  const totalHectares = projects.reduce((sum, project) => sum + (project.areaHectares ?? 0), 0);

  const stats = [
    ["Proyek terbuka", projects.length.toLocaleString("id-ID")],
    ["Total kebutuhan dana", `Rp ${(totalBudget / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 0 })} jt`],
    ["Dana terkumpul", `Rp ${(totalFunded / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 0 })} jt`],
    ["Total luas area", `${Math.round(totalHectares).toLocaleString("id-ID")} ha`],
  ] as const;

  return (
    <>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-widest text-neon">Peta transparansi publik</p>
          <h1 className="mt-2 text-balance text-3xl font-bold tracking-tight text-ink sm:text-4xl">Peta dampak iklim</h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Semua wilayah proyek ditandai sesuai tahapnya, dari yang masih butuh dana, sedang dikerjakan, sampai selesai. Klik wilayah di peta atau di daftar untuk melihat dana, pendana, dan bukti lapangan.
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:min-w-[560px]">
          {stats.map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-line bg-surface px-4 py-3">
              <dt className="text-[11px] font-semibold text-muted">{label}</dt>
              <dd className="mt-0.5 text-base font-bold text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-6">
        <ImpactMap initialData={data} allowRadiusFilter={session?.user?.role === "COMPANY_PIC"} />
      </div>
    </>
  );
}
