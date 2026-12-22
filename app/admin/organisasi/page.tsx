import type { Metadata } from "next";
import { listOrganizations } from "@/lib/data/accounts";
import { PageHeader } from "../../components/shell/page-header";
import { Organizations } from "../../components/admin/organizations";

export const metadata: Metadata = { title: "Organisasi | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const organizations = await listOrganizations();
  return (
    <>
      <PageHeader crumbs={[["Ringkasan", "/admin"], ["Organisasi"]]} title="Organisasi" description="Perusahaan dan komunitas yang terdaftar. Setujui yang baru, tangguhkan yang bermasalah." />
      <Organizations organizations={organizations} />
    </>
  );
}
