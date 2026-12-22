"use client";

import { ArrowUpRight, Leaf, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import LanguageSwitcher from "./language-switcher";

const links = [
  ["How It Works", "/#how-it-works"],
  ["Explore Projects", "/#projects"],
  ["Impact Map", "/map"],
  ["For Corporates", "/#corporates"],
  ["For Communities", "/#communities"],
  ["About Us", "/#about"],
];

export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="Jaga Lestari home">
      <span className="grid size-9 place-items-center rounded-[12px] bg-neon text-on-accent shadow-glow">
        <Leaf className="size-[19px] -rotate-12 transition-transform group-hover:rotate-0" strokeWidth={2.5} />
      </span>
      <span className={`text-[17px] font-extrabold tracking-[-0.04em] ${inverse ? "text-white" : "text-ink"}`}>
        Jaga <span className="text-neon">Lestari</span>
      </span>
    </Link>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="glass sticky top-0 z-50 border-b border-line">
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-5 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {links.map(([label, href]) => (
            <a key={href} href={href} className="text-[13px] font-semibold text-ink-2 transition-colors hover:text-neon">{label}</a>
          ))}
        </nav>
        <div className="hidden items-center gap-5 lg:flex">
          <LanguageSwitcher />
          <a href="/login" className="text-[13px] font-semibold text-ink-2 hover:text-neon">Masuk</a>
          <a href="/register" className="group flex items-center gap-2 rounded-full bg-neon px-5 py-2.5 text-[13px] font-bold text-on-accent shadow-glow transition hover:-translate-y-0.5 hover:bg-neon-hi">
            Get Started <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
        <div className="flex items-center gap-2 lg:hidden"><LanguageSwitcher /><button className="grid size-10 place-items-center rounded-full border border-line" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button></div>
      </div>
      {open && (
        <nav className="border-t border-line bg-canvas px-5 pb-6 pt-3 lg:hidden" aria-label="Mobile navigation">
          {links.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="block border-b border-line py-3.5 text-sm font-semibold text-ink-2">{label}</a>
          ))}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <a href="/login" onClick={() => setOpen(false)} className="flex items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-bold text-ink">Masuk</a>
            <a href="/register" onClick={() => setOpen(false)} className="flex items-center justify-center rounded-full bg-neon px-5 py-3 text-sm font-bold text-on-accent">Daftar</a>
          </div>
        </nav>
      )}
    </header>
  );
}
