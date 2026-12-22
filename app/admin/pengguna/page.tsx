import type { Metadata } from "next";
import { listOrganizations, listUsers } from "@/lib/data/accounts";
import { PageHeader } from "../../components/shell/page-header";
import { UsersTable } from "../../components/admin/users";

export const metadata: Metadata = { title: "Pengguna | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const [users, organizations] = await Promise.all([listUsers(), listOrganizations()]);
  return (
    <>
      <PageHeader crumbs={[["Ringkasan", "/admin"], ["Pengguna"]]} title="Pengguna" description="Semua akun orang di platform, perannya, dan kapan terakhir aktif." />
      <UsersTable users={users} organizations={organizations} />
    </>
  );
}
