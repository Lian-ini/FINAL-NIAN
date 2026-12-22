import type { Metadata } from "next";
import AuthForm from "../components/auth-form";

export const metadata: Metadata = {
  title: "Buat Akun | Jaga Lestari",
  description: "Buat akun Jaga Lestari dan kembangkan dampak proyek lingkunganmu.",
};

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
