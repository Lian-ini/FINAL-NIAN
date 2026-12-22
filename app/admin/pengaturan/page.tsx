import type { Metadata } from "next";
import { PageHeader } from "../../components/shell/page-header";
import { connection } from "next/server";
import { getPlatformRules } from "@/lib/settings";
import { PlatformSettings } from "../../components/admin/platform-settings";

export const metadata: Metadata = { title: "Pengaturan | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  await connection();
  const rules = await getPlatformRules();
  return (
    <>
      <PageHeader crumbs={[["Ringkasan", "/admin"], ["Pengaturan"]]} title="Pengaturan" description="Aturan yang berlaku untuk seluruh platform." />
      <PlatformSettings initial={rules} />
    </>
  );
}
