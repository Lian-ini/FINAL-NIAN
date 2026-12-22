import type { Metadata } from "next";
import { getCompany } from "@/lib/data/accounts";
import { listPrograms } from "@/lib/data/programs";
import { Sparkles } from "lucide-react";
import { PageHeader } from "../../components/shell/page-header";
import { ButtonLink } from "../../components/ui/button";
import { Portfolio } from "../../components/perusahaan/portfolio";

export const metadata: Metadata = { title: "Portofolio Program | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const programs = await listPrograms({ funderOrgId: (await getCompany()).id });
  return (
    <>
      <PageHeader crumbs={[["Ringkasan", "/perusahaan"], ["Portofolio Program"]]} title="Portofolio Program" description="Semua program yang Anda danai, progresnya, dan apa yang terjadi berikutnya." action={<ButtonLink href="/perusahaan/temukan"><Sparkles className="size-5" aria-hidden /> Tambah program</ButtonLink>} />
      <Portfolio programs={programs} />
    </>
  );
}
