import type { Metadata } from "next";
import { listTeam } from "@/lib/data/accounts";
import { PageHeader } from "../../components/shell/page-header";
import { Team } from "../../components/perusahaan/team";

export const metadata: Metadata = { title: "Tim | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const members = await listTeam();
  return (
    <>
      <PageHeader crumbs={[["Ringkasan", "/perusahaan"], ["Tim"]]} title="Tim" description="Atur siapa yang bisa melihat, menyetujui, dan mengelola program." />
      <Team members={members} />
    </>
  );
}
