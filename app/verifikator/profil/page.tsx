import type { Metadata } from "next";
import { getVerifierProfile } from "@/lib/data/verification";
import { ProfilePage } from "../../components/shell/profile";

export const metadata: Metadata = { title: "Profil | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const v = await getVerifierProfile();
  return <ProfilePage role="verifikator" details={[["Wilayah kerja", v.region], ["Keahlian", v.skills.join(", ")], ["Verifikator sejak", String(v.since)], ["Status identitas", "Terverifikasi"]]} />;
}
