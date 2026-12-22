"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "./ui";

const links = [
  ["Cara Kerja", "/#kenapa"],
  ["Kegiatan", "/#kegiatan"],
  ["Untuk Komunitas", "/#peran"],
  ["Untuk CSR", "/#alur-dana"],
  ["Dampak", "/#dampak"],
  ["FAQ", "/#faq"],
] as const;

export function LandingNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`sticky top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${scrolled || open ? "bg-white/90 shadow-[0_1px_0_var(--color-edge)] backdrop-blur-xl" : "bg-white"}`}>
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-6 px-5 sm:px-8">
        <Logo />
        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
          {links.map(([label, href]) => (
            <Link key={href} href={href} className="rounded-full px-3.5 py-2 text-sm font-medium text-deep-2 transition hover:bg-tint hover:text-leaf-dark">{label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/login" className="text-sm font-medium text-deep-2 hover:text-leaf-dark">Masuk</Link>
          <Link href="/#demo" className="group inline-flex items-center gap-1.5 rounded-full bg-leaf px-5 py-2.5 text-sm font-semibold text-white shadow-cta transition hover:bg-leaf-dark">
            Ajukan Demo <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
        <button
          type="button"
          className="grid size-11 place-items-center rounded-full border border-edge text-deep lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="menu-seluler"
          aria-label={open ? "Tutup menu" : "Buka menu"}
        >
          {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        </button>
      </div>
      {open && (
        <nav id="menu-seluler" aria-label="Navigasi seluler" className="border-t border-edge bg-white px-5 pb-6 pt-2 lg:hidden">
          {links.map(([label, href]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className="block border-b border-edge py-4 font-display text-lg font-semibold text-deep">{label}</Link>
          ))}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link href="/login" className="rounded-full border border-leaf/40 py-3 text-center text-sm font-semibold text-deep">Masuk</Link>
            <Link href="/#demo" onClick={() => setOpen(false)} className="rounded-full bg-leaf py-3 text-center text-sm font-semibold text-white">Ajukan Demo</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
