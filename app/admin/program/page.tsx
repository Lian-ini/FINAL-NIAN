import { Suspense } from "react";
import type { Metadata } from "next";
import { listPrograms } from "@/lib/data/programs";
import { PageHeader } from "../../components/shell/page-header";
import { AdminPrograms } from "../../components/admin/programs";
import { SkeletonTable } from "../../components/ui/states";

export const metadata: Metadata = { title: "Program | Jaga Lestari" };

type Props = { searchParams: Promise<{ q?: string }> };

export const instant = false;

export default function Page({ searchParams }: Props) {
  return (
    <>
      <PageHeader crumbs={[["Ringkasan", "/admin"], ["Program"]]} title="Program" description="Semua program dari semua pendana, lengkap dengan tahap dan progresnya." />
      <Suspense fallback={<SkeletonTable />}>
        <ProgramList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

/** `?q=` dipakai pencarian ⌘K untuk membuka daftar yang sudah tersaring. */
async function ProgramList({ searchParams }: Props) {
  const [{ q = "" }, programs] = await Promise.all([searchParams, listPrograms()]);
  return <AdminPrograms programs={programs} initialQuery={q} />;
}
