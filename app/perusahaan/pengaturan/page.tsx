import type { Metadata } from "next";
import { getCompany, getCompanyPreferences } from "@/lib/data/accounts";
import { PageHeader } from "../../components/shell/page-header";
import { CompanySettings } from "../../components/perusahaan/settings";

export const metadata: Metadata = { title: "Pengaturan | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const company = await getCompany();
  const preferences = await getCompanyPreferences(company.id);
  return (
    <>
      <PageHeader crumbs={[["Ringkasan", "/perusahaan"], ["Pengaturan"]]} title="Pengaturan" description="Profil perusahaan, fokus CSR, dan notifikasi." />
      <CompanySettings company={company} preferences={preferences} />
    </>
  );
}
