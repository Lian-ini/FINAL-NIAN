import type { Metadata } from "next";
import { getCommunity } from "@/lib/data/accounts";
import { ProfilePage } from "../../components/shell/profile";

export const metadata: Metadata = { title: "Profil | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const { profile, program: p } = await getCommunity();
  return (
    <ProfilePage
      role="komunitas"
      details={[["Nomor HP", profile.phone], ["Kelompok", p.community], ["Desa", `${p.village}, ${p.regency}`], ["Anggota", `${p.members} orang`], ["Badan hukum", "Lewat mitra pendamping"]]}
    />
  );
}
