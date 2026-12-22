import type { Metadata } from "next";
import { getCommunity } from "@/lib/data/accounts";
import { ReportWizard } from "../../components/komunitas/report-wizard";

export const metadata: Metadata = { title: "Lapor Kegiatan | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const { profile, program } = await getCommunity();
  return <ReportWizard reporter={profile.name} proposalId={program.id} latitude={program.lat} longitude={program.lng} />;
}
