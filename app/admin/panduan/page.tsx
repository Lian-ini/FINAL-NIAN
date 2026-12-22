import type { Metadata } from "next";
import { PageHeader } from "../../components/shell/page-header";
import { GuideBook } from "../../components/admin/guide-book";

export const metadata: Metadata = { title: "Panduan | Jaga Lestari" };

export const instant = false;

export default function Page() {
  return (
    <>
      <PageHeader crumbs={[["Ringkasan", "/admin"], ["Panduan"]]} title="Panduan" description="Cara memakai setiap menu, per peran. Bagikan ke pengguna yang bingung." />
      <GuideBook />
    </>
  );
}
