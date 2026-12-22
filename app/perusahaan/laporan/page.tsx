import type { Metadata } from "next";
import { getCompany } from "@/lib/data/accounts";
import { listPrograms } from "@/lib/data/programs";
import { PageHeader } from "../../components/shell/page-header";
import { ReportBuilder } from "../../components/perusahaan/report-builder";

export const metadata: Metadata = { title: "Laporan ESG | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const company = await getCompany();
  const programs = await listPrograms({ funderOrgId: company.id });
  return (
    <>
      <PageHeader crumbs={[["Ringkasan", "/perusahaan"], ["Laporan ESG"]]} title="Laporan ESG" description="Pilih periode, program, dan kerangka. Pratinjau berubah langsung, lalu ekspor ke PDF atau Excel." />
      <ReportBuilder company={company.name} programs={programs} />
    </>
  );
}
