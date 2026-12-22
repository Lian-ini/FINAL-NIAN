import type { Metadata } from "next";
import { getCompany } from "@/lib/data/accounts";
import { listCandidates } from "@/lib/data/programs";
import { PageHeader } from "../../components/shell/page-header";
import { Discover } from "../../components/perusahaan/discover";

export const metadata: Metadata = { title: "Temukan Inisiatif | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const company = await getCompany();
  const candidates = await listCandidates(company.id || null);
  return (
    <>
      <PageHeader crumbs={[["Ringkasan", "/perusahaan"], ["Temukan Inisiatif"]]} title="Temukan Inisiatif" description="AI mencocokkan inisiatif lokal dengan fokus CSR, wilayah, dan anggaran Anda." />
      <Discover candidates={candidates} />
    </>
  );
}
