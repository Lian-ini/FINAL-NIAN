"use client";

import { ArrowUpRight, Leaf, Menu, X } from "lucide-react";
import { useState } from "react";
import LanguageSwitcher from "./language-switcher";

const links = [
  ["How It Works", "#how-it-works"],
  ["Explore Projects", "#projects"],
  ["For Corporates", "#corporates"],
  ["For Communities", "#communities"],
  ["About Us", "#about"],
];

export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <a href="#top" className="group flex items-center gap-2.5" aria-label="EcoGrant AI home">
      <span className={`grid size-9 place-items-center rounded-[12px] ${inverse ? "bg-[#b9db79] text-[#123d32]" : "bg-[#123d32] text-[#b9db79]"}`}>
        <Leaf className="size-[19px] -rotate-12 transition-transform group-hover:rotate-0" strokeWidth={2.5} />
      </span>
      <span className={`text-[17px] font-extrabold tracking-[-0.04em] ${inverse ? "text-white" : "text-[#123d32]"}`}>
        EcoGrant <span className="text-[#21845a]">AI</span>
      </span>
    </a>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-[#123d32]/8 bg-[#f7f8f2]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-5 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {links.map(([label, href]) => (
            <a key={href} href={href} className="text-[13px] font-semibold text-[#506058] transition-colors hover:text-[#21845a]">{label}</a>
          ))}
        </nav>
        <div className="hidden items-center gap-5 lg:flex">
          <LanguageSwitcher />
          <a href="/login" className="text-[13px] font-semibold text-[#415047] hover:text-[#21845a]">Masuk</a>
          <a href="/register" className="group flex items-center gap-2 rounded-full bg-[#21845a] px-5 py-2.5 text-[13px] font-bold text-white shadow-[0_8px_25px_rgba(33,132,90,.22)] transition hover:-translate-y-0.5 hover:bg-[#176d49]">
            Get Started <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
        <div className="flex items-center gap-2 lg:hidden"><LanguageSwitcher /><button className="grid size-10 place-items-center rounded-full border border-[#123d32]/10" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button></div>
      </div>
      {open && (
        <nav className="border-t border-[#123d32]/8 bg-[#f7f8f2] px-5 pb-6 pt-3 lg:hidden" aria-label="Mobile navigation">
          {links.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="block border-b border-[#123d32]/8 py-3.5 text-sm font-semibold text-[#34483e]">{label}</a>
          ))}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <a href="/login" onClick={() => setOpen(false)} className="flex items-center justify-center rounded-full border border-[#123d32]/15 px-5 py-3 text-sm font-bold text-[#123d32]">Masuk</a>
            <a href="/register" onClick={() => setOpen(false)} className="flex items-center justify-center rounded-full bg-[#21845a] px-5 py-3 text-sm font-bold text-white">Daftar</a>
          </div>
        </nav>
      )}
    </header>
  );
}
