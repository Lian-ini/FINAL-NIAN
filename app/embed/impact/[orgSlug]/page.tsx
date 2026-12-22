import { Suspense, type CSSProperties } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ImpactMap } from "@/app/components/impact-map";
import { toProjectCollection } from "@/lib/map/build-features";

export const instant = false;

export default function PublicImpactEmbed(props: PageProps<"/embed/impact/[orgSlug]">) {
  return (
    <Suspense fallback={<main className="mx-auto max-w-3xl px-5 py-16 text-sm text-muted">Memuat…</main>}>
      <PublicImpactInner {...props} />
    </Suspense>
  );
}

async function PublicImpactInner({ params }: PageProps<"/embed/impact/[orgSlug]">) {
  await connection();
  const { orgSlug } = await params;
  const organization = await prisma.organization.findUnique({ where: { slug: orgSlug, type: "CORPORATE", isActive: true }, include: { embedWidget: true } });
  const widget = organization?.embedWidget;
  if (!organization || !widget) notFound();

  const deals = await prisma.dealRoom.findMany({
    where: { companyOrgId: organization.id, status: "COMMITTED", proposalId: { in: widget.selectedProposalIds } },
    include: {
      proposal: {
        include: { fieldUpdates: { where: { isGpsValid: true, verifierStatus: "VERIFIED" }, orderBy: { capturedAt: "desc" } } },
      },
    },
  });
  const data = toProjectCollection(
    deals.map(({ proposal }) => ({ ...proposal, funders: [organization.name] })),
    { hideBudget: !widget.showBudget },
  );

  return (
    <main className="min-h-screen bg-canvas p-3" style={{ "--embed-primary": widget.primaryColor } as CSSProperties}>
      <header className="mx-auto flex max-w-7xl items-center justify-between gap-3 py-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: widget.primaryColor }}>Climate impact</p>
          <h1 className="mt-1 text-xl font-bold text-ink">{organization.name}</h1>
        </div>
        <span className="rounded-full bg-surface px-3 py-2 text-xs font-bold">{deals.length} projects</span>
      </header>
      <div className="mx-auto max-w-7xl">
        <ImpactMap initialData={data} readOnly />
      </div>
    </main>
  );
}
