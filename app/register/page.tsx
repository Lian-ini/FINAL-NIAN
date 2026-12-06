import type { Metadata } from "next";
import AuthForm from "../components/auth-form";

export const metadata: Metadata = {
  title: "Buat Akun | EcoGrant AI",
  description: "Buat akun EcoGrant AI dan kembangkan dampak proyek lingkunganmu.",
};

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
