"use server";

import { signIn } from "@/auth";
import { registerOrganization, type ActionResult } from "@/actions/platform";
import { redirect } from "next/navigation";

export async function loginAction(_previous: ActionResult<never> | null, formData: FormData): Promise<ActionResult<never>> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  try { await signIn("credentials", { email, password, redirect: false }); }
  catch { return { success: false, error: "Email atau kata sandi tidak valid." }; }
  redirect("/dashboard");
}

export async function registerAction(_previous: ActionResult<never> | null, formData: FormData): Promise<ActionResult<never>> {
  const name = String(formData.get("name") ?? "");
  const organizationName = String(formData.get("organizationName") ?? "");
  const type = formData.get("role") === "community" ? "COMMUNITY" : "CORPORATE";
  const slug = organizationName.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const response = await registerOrganization({ name: organizationName, slug, email: formData.get("email"), password: formData.get("password"), personName: name, type });
  if (!response.success) return response;
  try { await signIn("credentials", { email: formData.get("email"), password: formData.get("password"), redirect: false }); }
  catch { return { success: false, error: "Pendaftaran berhasil, tetapi masuk otomatis gagal. Silakan masuk dengan akun baru." }; }
  redirect("/dashboard");
}
