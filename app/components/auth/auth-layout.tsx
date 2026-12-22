import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BadgeCheck } from "lucide-react";
import { Logo } from "../landing/ui";

/** Tata letak split untuk masuk / daftar / onboarding: foto mangrove yang tenang + kartu form putih. */
export function AuthLayout({ children, quote = "Dana CSR yang sampai ke kampung penanam mangrove.", who = "Ibu Sutini, Kelompok Tani Mangrove Bedono, Demak" }: { children: React.ReactNode; quote?: string; who?: string }) {
  return (
    <main className="grid min-h-dvh bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <aside className="relative hidden overflow-hidden lg:block">
        <Image src="/images/mangrove-hero.jpg" alt="Warga menanam bibit mangrove di pesisir Demak pada siang hari" fill preload sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-deep/70 via-deep/10 to-transparent" />
        <div className="absolute left-8 top-8 rounded-2xl bg-white/95 px-4 py-2.5 shadow-card"><Logo /></div>
        <div className="absolute inset-x-8 bottom-8 grid gap-4 xl:inset-x-12 xl:bottom-12">
          <div className="inline-flex w-fit items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-float">
            <span className="relative flex size-2.5"><span className="absolute inset-0 animate-ping rounded-full bg-leaf/60 motion-reduce:hidden" /><span className="relative size-2.5 rounded-full bg-leaf" /></span>
            <p className="text-sm text-deep"><strong className="num font-display text-base">1.284</strong> kegiatan terverifikasi bulan ini</p>
            <span className="rounded-full border border-edge px-1.5 text-[10px] font-semibold uppercase text-mute">ilustrasi</span>
          </div>
          <blockquote className="max-w-lg">
            <p className="font-display text-3xl font-bold leading-tight tracking-[-.02em] text-white xl:text-4xl">“{quote}”</p>
            <footer className="mt-3 flex items-center gap-2 text-sm text-white/90"><BadgeCheck className="size-4" aria-hidden /> {who}</footer>
          </blockquote>
        </div>
      </aside>

      <section className="flex min-h-dvh flex-col bg-gradient-to-b from-tint/60 to-white px-5 py-5 sm:px-10">
        <div className="flex items-center justify-between">
          <div className="lg:hidden"><Logo /></div>
          <Link href="/" className="ml-auto inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-deep-2 hover:text-leaf-dark"><ArrowLeft className="size-4" aria-hidden /> Beranda</Link>
        </div>
        <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center py-8">{children}</div>
        <p className="text-center text-xs text-mute">© 2026 Jaga Lestari · Kebijakan Privasi · Syarat Layanan</p>
      </section>
    </main>
  );
}
