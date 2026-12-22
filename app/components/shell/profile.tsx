"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ChevronRight, HelpCircle, Languages, LogOut, MessageCircle, Type } from "lucide-react";
import { logoutAction } from "@/actions/auth";
import type { Area } from "@/lib/areas";
import { SHELL } from "./nav-config";
import { initials, useShellUser } from "./dashboard-shell";

// Toko kecil untuk preferensi "huruf besar" (berlaku di seluruh halaman, tersimpan di localStorage).
const fontListeners = new Set<() => void>();
const subscribeFont = (l: () => void) => { fontListeners.add(l); return () => fontListeners.delete(l); };
const isBig = () => document.documentElement.style.fontSize === "112.5%";
function setBig(on: boolean) {
  document.documentElement.style.fontSize = on ? "112.5%" : "";
  try { localStorage.setItem("eg_font_big", on ? "1" : "0"); } catch { /* abaikan */ }
  fontListeners.forEach((l) => l());
}

/** Halaman profil sederhana untuk peran seluler (komunitas & verifikator). */
export function ProfilePage({ role, details }: { role: Area; details: Array<[string, string]> }) {
  const cfg = SHELL[role];
  const user = useShellUser();
  const name = user?.name ?? "Pengguna";
  const big = useSyncExternalStore(subscribeFont, isBig, () => false);

  const rows = [
    { icon: Type, label: big ? "Huruf normal" : "Perbesar huruf", onClick: () => setBig(!big) },
    { icon: Languages, label: "Bahasa: Indonesia", onClick: undefined },
    { icon: MessageCircle, label: "Bantuan lewat WhatsApp", href: "https://wa.me/6281200000000?text=Halo%20Jaga Lestari%2C%20saya%20butuh%20bantuan" },
    { icon: HelpCircle, label: "Pertanyaan umum", href: "/#faq" },
  ];

  return (
    <div className="grid gap-5">
      <div className="flex items-center gap-4">
        <span className="grid size-16 place-items-center rounded-full bg-leaf font-display text-2xl font-bold text-white">{initials(name)}</span>
        <div className="min-w-0"><h1 className="font-display text-2xl font-bold text-deep">{name}</h1><p className="text-deep-2">{user?.org} · {cfg.roleLabel}</p></div>
      </div>
      <dl className="grid gap-0 overflow-hidden rounded-[22px] border border-edge bg-white">
        {details.map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-b border-edge px-5 py-4 last:border-0"><dt className="text-deep-2">{k}</dt><dd className="text-right font-semibold text-deep">{v}</dd></div>)}
      </dl>
      <ul className="overflow-hidden rounded-[22px] border border-edge bg-white">
        {rows.map(({ icon: Icon, label, href, onClick }) => {
          const inner = <><Icon className="size-6 text-leaf" aria-hidden /><span className="flex-1 text-lg text-deep">{label}</span>{(href || onClick) && <ChevronRight className="size-5 text-mute" aria-hidden />}</>;
          const cls = "flex min-h-16 w-full items-center gap-4 border-b border-edge px-5 text-left last:border-0";
          return <li key={label}>{href ? <Link href={href} className={cls}>{inner}</Link> : <button type="button" onClick={onClick} disabled={!onClick} className={cls}>{inner}</button>}</li>;
        })}
      </ul>
      <form action={logoutAction}><button type="submit" className="w-full flex min-h-14 items-center justify-center gap-2 rounded-full border-2 border-bad/30 text-lg font-semibold text-bad"><LogOut className="size-5" aria-hidden /> Keluar</button></form>
    </div>
  );
}
