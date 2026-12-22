import type { Metadata } from "next";
import { listAuditLog } from "@/lib/data/accounts";
import { PageHeader } from "../../components/shell/page-header";
import { AuditLog } from "../../components/admin/audit-log";

export const metadata: Metadata = { title: "Log Audit | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const entries = await listAuditLog();
  return (
    <>
      <PageHeader crumbs={[["Ringkasan", "/admin"], ["Log Audit"]]} title="Log Audit" description="Catatan semua tindakan penting: siapa, melakukan apa, kapan." />
      <AuditLog entries={entries} />
    </>
  );
}
