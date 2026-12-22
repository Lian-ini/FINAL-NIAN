import type { Metadata } from "next";
import { getCompany } from "@/lib/data/accounts";
import { listActivities } from "@/lib/data/activities";
import { listPrograms } from "@/lib/data/programs";
import { PageHeader } from "../../components/shell/page-header";
import { KegiatanExplorer } from "../../components/domain/activity-explorer";

export const metadata: Metadata = { title: "Kegiatan Lapangan | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const company = await getCompany();
  const programs = await listPrograms({ funderOrgId: company.id });
  const activities = await listActivities({ programIds: programs.map((p) => p.id) });
  return (
    <>
      <PageHeader crumbs={[["Ringkasan", "/perusahaan"], ["Kegiatan Lapangan"]]} title="Kegiatan Lapangan" description="Peta dan linimasa semua kegiatan di portofolio Anda." />
      <KegiatanExplorer activities={activities} basePath="/perusahaan/kegiatan" />
    </>
  );
}
