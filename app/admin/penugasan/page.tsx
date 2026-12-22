import type { Metadata } from "next";
import { listAssignments, listOpenChecks, listVerifiers } from "@/lib/data/verification";
import { PageHeader } from "../../components/shell/page-header";
import { Assignments } from "../../components/admin/assignments";

export const metadata: Metadata = { title: "Penugasan Verifikator | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const [openChecks, assignments, verifiers] = await Promise.all([listOpenChecks(), listAssignments(), listVerifiers()]);
  return (
    <>
      <PageHeader crumbs={[["Ringkasan", "/admin"], ["Penugasan Verifikator"]]} title="Penugasan Verifikator" description="Kirim petugas ke lokasi yang laporannya perlu diperiksa. Sistem menyarankan yang paling cocok." />
      <Assignments openChecks={openChecks} assignments={assignments} verifiers={verifiers} />
    </>
  );
}
