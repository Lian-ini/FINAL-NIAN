"use server";

import { signIn, signOut } from "@/auth";
import { registerOrganization, type ActionResult } from "@/actions/platform";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AREA_HOME, homeForRole } from "@/lib/areas";

/** Halaman tujuan setelah masuk: `next` (bila aman & internal) atau dashboard sesuai peran. */
async function destinationFor(email: string, next: FormDataEntryValue | null) {
  const user = await prisma.user.findUnique({ where: { email }, select: { role: true } });
  const home = user ? homeForRole(user.role) : "/dashboard";
  const target = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : null;
  // Hanya ikuti `next` bila masih di area milik peran ini (super admin boleh semua).
  if (target && user && (user.role === "SUPER_ADMIN" || Object.values(AREA_HOME).every((h) => !target.startsWith(h) || target.startsWith(home)))) return target;
  return home;
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/" });
}

export async function loginAction(_previous: ActionResult<never> | null, formData: FormData): Promise<ActionResult<never>> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  try { await signIn("credentials", { email, password, redirect: false }); }
  catch { return { success: false, error: "Email atau kata sandi salah. Periksa lagi, lalu coba masuk." }; }
  redirect(await destinationFor(email, formData.get("next")));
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
  redirect(await destinationFor(String(formData.get("email") ?? ""), null));
}
