import type { Metadata } from "next";
import { getCompany } from "@/lib/data/accounts";
import { listDisbursements } from "@/lib/data/finance";
import { listPrograms } from "@/lib/data/programs";
import { PageHeader } from "../../components/shell/page-header";
import { Disbursements } from "../../components/perusahaan/disbursements";

export const metadata: Metadata = { title: "Pencairan Dana | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const programs = await listPrograms({ funderOrgId: (await getCompany()).id });
  const disbursements = await listDisbursements({ programIds: programs.map((p) => p.id) });
  return (
    <>
      <PageHeader crumbs={[["Ringkasan", "/perusahaan"], ["Pencairan Dana"]]} title="Pencairan Dana" description="Setujui pencairan per milestone setelah bukti lapangan terverifikasi." />
      <Disbursements disbursements={disbursements} />
    </>
  );
}
