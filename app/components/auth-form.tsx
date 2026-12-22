"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ArrowRight, Building2, Sparkles, Users } from "lucide-react";
import { registerAction } from "@/actions/auth";
import { AuthLayout } from "./auth/auth-layout";
import { Button } from "./ui/button";
import { Field, PasswordInput, inputClass } from "./ui/inputs";

/**
 * Pendaftaran akun langsung ke database (registerOrganization) — perilaku lama dipertahankan.
 * Halaman masuk kini memakai LoginScreen; `mode="login"` tetap diterima demi kompatibilitas.
 */
export default function AuthForm({ mode = "register" }: { mode?: "login" | "register" }) {
  const [state, formAction, pending] = useActionState(registerAction, null);
  const [role, setRole] = useState<"community" | "organization">("community");
  if (mode === "login") return null;

  return (
    <AuthLayout quote="Setiap aksi iklim layak didanai." who="Jaga Lestari">
      <h1 className="font-display text-[34px] font-bold leading-tight tracking-[-.03em] text-deep">Buat akun</h1>
      <p className="mt-2 text-deep-2">Daftar cepat dengan email. Lengkapi profil setelah masuk.</p>

      <Link href="/onboarding" className="mt-5 flex items-center gap-3 rounded-2xl border border-leaf/30 bg-mint/50 p-4 text-sm text-deep transition hover:border-leaf">
        <Sparkles className="size-5 shrink-0 text-leaf" aria-hidden />
        <span><strong>Lebih suka dipandu?</strong> Ikuti pendaftaran langkah demi langkah (komunitas bisa pakai nomor HP).</span>
        <ArrowRight className="ml-auto size-4 shrink-0" aria-hidden />
      </Link>

      <form className="mt-6 grid gap-4 rounded-[24px] border border-edge bg-white p-5 shadow-card sm:p-7" action={formAction}>
        <fieldset className="grid gap-2">
          <legend className="mb-1 text-sm font-semibold text-deep">Daftar sebagai</legend>
          <div className="grid grid-cols-2 gap-3">
            {([
              { value: "community", label: "Komunitas", description: "Kelompok atau penggerak lokal", Icon: Users },
              { value: "organization", label: "Perusahaan / Instansi", description: "Lembaga atau mitra CSR", Icon: Building2 },
            ] as const).map(({ value, label, description, Icon }) => (
              <label key={value} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-leaf ${role === value ? "border-leaf bg-mint/50" : "border-edge hover:border-leaf/50"}`}>
                <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} className="sr-only" />
                <Icon className={`mt-0.5 size-5 shrink-0 ${role === value ? "text-leaf" : "text-mute"}`} aria-hidden />
                <span><span className="block text-sm font-semibold text-deep">{label}</span><span className="mt-0.5 block text-xs text-mute">{description}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Nama lengkap">{(a) => <input {...a} name="name" autoComplete="name" required placeholder="Nama Anda" className={inputClass()} />}</Field>
        <Field label={role === "community" ? "Nama komunitas" : "Nama perusahaan / instansi"}>
          {(a) => <input {...a} name="organizationName" autoComplete="organization" required placeholder={role === "community" ? "Contoh: Kelompok Tani Mangrove Bedono" : "Contoh: PT Nusantara Energi Hijau"} className={inputClass()} />}
        </Field>
        <Field label="Email">{(a) => <input {...a} name="email" type="email" autoComplete="email" required placeholder="nama@email.com" className={inputClass()} />}</Field>
        <Field label="Kata sandi" hint="Minimal 10 karakter">{(a) => <PasswordInput {...a} name="password" autoComplete="new-password" minLength={10} required placeholder="Minimal 10 karakter" />}</Field>
        <label className="flex items-start gap-3 text-sm leading-5 text-deep-2">
          <input type="checkbox" required className="mt-0.5 size-5 accent-[#16a34a]" />
          <span>Saya menyetujui Syarat Layanan dan Kebijakan Privasi.</span>
        </label>
        {state && !state.success && <p role="alert" className="rounded-2xl bg-bad-soft px-4 py-3 text-sm text-bad">{state.error}</p>}
        <Button type="submit" size="lg" block state={pending ? "loading" : "idle"}>Buat akun <ArrowRight className="size-5" aria-hidden /></Button>
      </form>
      <p className="mt-5 text-center text-sm text-deep-2">Sudah punya akun? <Link href="/login" className="font-semibold text-leaf-dark hover:underline">Masuk</Link></p>
    </AuthLayout>
  );
}
