import { Suspense } from "react";
import { SkeletonDetail } from "../../../components/ui/states";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Banknote } from "lucide-react";
import { listActivities } from "@/lib/data/activities";
import { getProgram, getProgramThread, listProgramIds } from "@/lib/data/programs";
import { PageHeader } from "../../../components/shell/page-header";
import { ButtonLink } from "../../../components/ui/button";
import { ProgramDetail } from "../../../components/perusahaan/program-detail";

export async function generateStaticParams() {
  return (await listProgramIds()).map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = await getProgram((await params).id);
  return { title: p ? `${p.title} | Jaga Lestari` : "Program tidak ditemukan" };
}

export const instant = false;

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<SkeletonDetail />}>
      <Inner params={params} />
    </Suspense>
  );
}

async function Inner({ params }: { params: Promise<{ id: string }> }) {
  const p = await getProgram((await params).id);
  if (!p) notFound();
  const activities = await listActivities({ programIds: [p.id] });
  const thread = await getProgramThread(p.id);
  return (
    <>
      <PageHeader crumbs={[["Portofolio", "/perusahaan/portofolio"], [p.community]]} title={p.title} action={<ButtonLink href="/perusahaan/pencairan" variant="outline"><Banknote className="size-5" aria-hidden /> Pencairan</ButtonLink>} />
      <ProgramDetail program={p} activities={activities} thread={thread} />
    </>
  );
}
