"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Building2, Leaf, Users } from "lucide-react";
import LanguageSwitcher from "./language-switcher";

type AuthFormProps = {
  mode: "login" | "register";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const isRegister = mode === "register";
  const [message, setMessage] = useState("");
  const [role, setRole] = useState<"community" | "organization">("community");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const selectedRole = formData.get("role");
    setMessage(`Pendaftaran ${selectedRole === "community" ? "komunitas" : "instansi/perusahaan"} siap dikirim. Hubungkan autentikasi backend untuk melanjutkan.`);
  }

  return (
    <main className="grid min-h-screen bg-[#f7f8f2] lg:grid-cols-[1fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-[#123d32] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="absolute -right-28 top-24 size-96 rounded-full border border-white/10" />
        <div className="absolute -right-12 top-40 size-64 rounded-full border border-white/10" />
        <Link href="/" className="relative inline-flex w-fit items-center gap-2.5" aria-label="EcoGrant AI home">
          <span className="grid size-10 place-items-center rounded-xl bg-[#b9db79] text-[#123d32]"><Leaf className="size-5" /></span>
          <span className="text-lg font-extrabold tracking-tight">EcoGrant <span className="text-[#b9db79]">AI</span></span>
        </Link>
        <div className="relative max-w-lg pb-8">
          <p className="mb-5 text-xs font-extrabold uppercase tracking-[.2em] text-[#b9db79]">Climate action, connected</p>
          <h1 className="text-balance text-5xl font-bold leading-[1.08] tracking-[-.05em] xl:text-6xl">
            {isRegister ? "Make your next idea count." : "Welcome back to the work that matters."}
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-white/65">
            {isRegister
              ? "Find the people and funding that can help your environmental project grow."
              : "Pick up where you left off and keep building a more sustainable future."}
          </p>
          <div className="mt-10 flex items-center gap-3 text-sm font-semibold text-white/80">
            <span className="grid size-9 place-items-center rounded-full bg-white/10"><Leaf className="size-4 text-[#b9db79]" /></span>
            Community-led. Transparent. Measurable.
          </div>
        </div>
        <p className="relative text-xs text-white/40">© 2026 EcoGrant AI</p>
      </aside>

      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-14 xl:px-24">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-[#123d32] lg:hidden">
            <span className="grid size-8 place-items-center rounded-lg bg-[#123d32] text-[#b9db79]"><Leaf className="size-4" /></span>
            EcoGrant <span className="-ml-2 text-[#21845a]">AI</span>
          </Link>
          <div className="ml-auto flex items-center gap-4"><LanguageSwitcher /><Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-[#68766d] transition hover:text-[#21845a]">
            <ArrowLeft className="size-3.5" /> Kembali ke beranda
          </Link></div>
        </div>

        <div className={`mx-auto flex w-full ${isRegister ? "max-w-[460px]" : "max-w-[420px]"} flex-1 flex-col justify-center py-12`}>
          <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[.18em] text-[#21845a]">{isRegister ? "Mulai bersama kami" : "Senang bertemu lagi"}</p>
          <h2 className="text-3xl font-bold tracking-[-.045em] text-[#123d32] sm:text-[38px]">{isRegister ? "Buat akun" : "Masuk ke akun"}</h2>
          <p className="mt-3 text-sm leading-6 text-[#718077]">
            {isRegister ? "Daftar untuk mulai mengembangkan dampak proyekmu." : "Masukkan detail akun untuk melanjutkan."}
          </p>

          <form className="mt-8 grid gap-5" onSubmit={handleSubmit}>
            {isRegister && <fieldset className="grid gap-2.5">
              <legend className="mb-1 text-xs font-bold text-[#34483e]">Daftar sebagai</legend>
              <div className="grid grid-cols-2 gap-3">
                {([
                  { value: "community", label: "Komunitas", description: "Kelompok atau penggerak lokal", Icon: Users },
                  { value: "organization", label: "Instansi / Perusahaan", description: "Lembaga atau mitra CSR", Icon: Building2 },
                ] as const).map(({ value, label, description, Icon }) => (
                  <label key={value} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${role === value ? "border-[#21845a] bg-[#21845a]/[.05] ring-2 ring-[#21845a]/10" : "border-[#123d32]/12 bg-white hover:border-[#21845a]/40"}`}>
                    <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} className="sr-only" />
                    <Icon className={`mt-0.5 size-4 shrink-0 ${role === value ? "text-[#21845a]" : "text-[#839087]"}`} />
                    <span className="min-w-0"><span className="block text-xs font-bold leading-4 text-[#34483e]">{label}</span><span className="mt-1 block text-[10px] leading-4 text-[#87928a]">{description}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>}

            {isRegister && <div className="grid gap-2">
              <label htmlFor="name" className="text-xs font-bold text-[#34483e]">Nama lengkap</label>
              <input id="name" name="name" type="text" autoComplete="name" required placeholder="Nama kamu" className="h-12 rounded-xl border border-[#123d32]/12 bg-white px-4 text-sm text-[#18241f] outline-none transition placeholder:text-[#a1aaa3] focus:border-[#21845a] focus:ring-4 focus:ring-[#21845a]/10" />
            </div>}

            {isRegister && <div className="grid gap-2">
              <label htmlFor="organizationName" className="text-xs font-bold text-[#34483e]">{role === "community" ? "Nama komunitas" : "Nama instansi / perusahaan"}</label>
              <input id="organizationName" name="organizationName" type="text" autoComplete="organization" required placeholder={role === "community" ? "Contoh: Komunitas Hijau Bersama" : "Nama lembaga atau perusahaan"} className="h-12 rounded-xl border border-[#123d32]/12 bg-white px-4 text-sm text-[#18241f] outline-none transition placeholder:text-[#a1aaa3] focus:border-[#21845a] focus:ring-4 focus:ring-[#21845a]/10" />
            </div>}

            <div className="grid gap-2">
              <label htmlFor="email" className="text-xs font-bold text-[#34483e]">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" required placeholder="nama@email.com" className="h-12 rounded-xl border border-[#123d32]/12 bg-white px-4 text-sm text-[#18241f] outline-none transition placeholder:text-[#a1aaa3] focus:border-[#21845a] focus:ring-4 focus:ring-[#21845a]/10" />
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-bold text-[#34483e]">Kata sandi</label>
                {!isRegister && <span className="text-[11px] font-semibold text-[#21845a]">Lupa kata sandi?</span>}
              </div>
              <input id="password" name="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} minLength={8} required placeholder="Minimal 8 karakter" className="h-12 rounded-xl border border-[#123d32]/12 bg-white px-4 text-sm text-[#18241f] outline-none transition placeholder:text-[#a1aaa3] focus:border-[#21845a] focus:ring-4 focus:ring-[#21845a]/10" />
            </div>

            {isRegister && <label className="flex items-start gap-3 text-xs leading-5 text-[#718077]">
              <input type="checkbox" required className="mt-1 size-4 accent-[#21845a]" />
              <span>Saya menyetujui <span className="font-semibold text-[#21845a]">Syarat Layanan</span> dan <span className="font-semibold text-[#21845a]">Kebijakan Privasi</span>.</span>
            </label>}

            <button type="submit" className="group mt-1 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#21845a] px-5 text-sm font-bold text-white shadow-[0_10px_25px_rgba(33,132,90,.18)] transition hover:bg-[#176d49] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#21845a]">
              {isRegister ? "Buat akun" : "Masuk"}<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </button>
          </form>

          {message && <p role="status" className="mt-4 rounded-xl border border-[#21845a]/15 bg-[#eaf2e2] px-4 py-3 text-xs leading-5 text-[#315b43]">{message}</p>}

          <p className="mt-7 text-center text-sm text-[#718077]">
            {isRegister ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
            <Link href={isRegister ? "/login" : "/register"} className="font-bold text-[#21845a] hover:text-[#176d49]">
              {isRegister ? "Masuk" : "Daftar sekarang"}
            </Link>
          </p>
        </div>

        <p className="text-center text-[11px] text-[#98a29b]">Dengan melanjutkan, kamu ikut mendukung aksi iklim yang berdampak.</p>
      </section>
    </main>
  );
}
