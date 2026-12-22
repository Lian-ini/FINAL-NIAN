"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { Bell, Building2, ChevronsLeft, ChevronsRight, Eye, HelpCircle, LayoutGrid, LogOut, Menu, MessageCircle, Search, ShieldCheck, Sparkles, UserRound, Users } from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { AREA_HOME, type Area } from "@/lib/areas";
import type { Notice, SearchEntry } from "@/lib/domain/types";
import { DEMO_NOW, relTime } from "@/lib/format";
import { SproutMark } from "../ui/sprout";
import { Drawer } from "../ui/overlay";
import { CommandPalette } from "./command-palette";
import { GuidePanel, setGuideHidden, useGuideOpen } from "./guide-panel";
import { GUIDES } from "./guides";
import { SHELL, allItems, currentItem } from "./nav-config";

export type ShellUser = { name: string; email: string; org: string; isAdmin: boolean };

const UserCtx = createContext<ShellUser | null>(null);
/** Pengguna yang sedang masuk (dari sesi NextAuth). */
export const useShellUser = () => useContext(UserCtx);

const noop = () => () => {};
const TONE_DOT = { ok: "bg-ok", warn: "bg-warn", bad: "bg-bad", info: "bg-info" };
const AREA_ICON = { perusahaan: Building2, komunitas: Users, verifikator: ShieldCheck, admin: Sparkles } as const;
const HELP_WA = "https://wa.me/6281200000000?text=Halo%20Jaga Lestari%2C%20saya%20butuh%20bantuan";
export const initials = (n: string) => n.replace(/^(Ibu|Pak|Admin)\s+/, "").split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase();

function NoticeGroup({ title, items, read, onClose }: { title: string; items: Notice[]; read: boolean; onClose: () => void }) {
  if (!items.length) return null;
  return (
    <section className="px-3 py-3">
      <h3 className="px-2 pb-2 text-xs font-semibold uppercase tracking-[.14em] text-mute">{title}</h3>
      <ul className="grid gap-1">
        {items.map((n) => (
          <li key={n.id}>
            <Link href={n.href ?? "#"} onClick={onClose} className="flex gap-3 rounded-2xl p-3 hover:bg-tint">
              <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${read ? "bg-edge" : TONE_DOT[n.tone]}`} aria-hidden />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-deep">{n.title}</span>
                <span className="block text-sm text-deep-2">{n.body}</span>
                <span className="mt-0.5 block text-xs text-mute">{relTime(n.at)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Menu lengkap berkelompok dengan penjelasan tiap menu (dipakai di sidebar & laci seluler). */
function MenuList({ area, pathname, collapsed = false, big = false, onNavigate }: { area: Area; pathname: string; collapsed?: boolean; big?: boolean; onNavigate?: () => void }) {
  const cfg = SHELL[area];
  const active = currentItem(area, pathname);
  return (
    <div className="grid gap-4">
      {cfg.groups.map((g) => (
        <div key={g.title}>
          {!collapsed && <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[.14em] text-mute">{g.title}</p>}
          <ul className="grid gap-1">
            {g.items.map((item) => {
              const on = active?.href === item.href;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={on ? "page" : undefined}
                    title={collapsed ? `${item.label}: ${item.desc}` : undefined}
                    className={`relative flex min-h-11 items-start gap-3 rounded-xl px-3 py-2.5 transition ${collapsed ? "justify-center" : ""} ${on ? "bg-mint text-deep" : "text-deep-2 hover:bg-tint hover:text-deep"}`}
                  >
                    {on && <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-leaf" />}
                    <Icon className={`mt-0.5 size-5 shrink-0 ${on ? "text-leaf" : ""}`} aria-hidden />
                    {collapsed ? <span className="sr-only">{item.label}</span> : (
                      <span className="min-w-0">
                        <span className={`block font-semibold leading-5 ${big ? "text-base" : "text-[15px]"}`}>{item.label}</span>
                        <span className={`mt-0.5 block leading-snug text-mute ${big ? "text-sm" : "text-xs"}`}>{item.desc}</span>
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

function AreaSwitch({ area, onPick, grid = false }: { area: Area; onPick?: () => void; grid?: boolean }) {
  return (
    <div className={grid ? "mt-2 grid grid-cols-2 gap-2" : "grid"}>
      {(Object.keys(AREA_HOME) as Area[]).map((a) => {
        const Icon = AREA_ICON[a];
        const on = a === area;
        return grid ? (
          <Link key={a} href={AREA_HOME[a]} onClick={onPick} aria-current={on ? "true" : undefined} className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold ${on ? "bg-leaf text-white" : "bg-tint text-deep"}`}><Icon className="size-4" aria-hidden /> {SHELL[a].roleLabel}</Link>
        ) : (
          <Link key={a} role="menuitem" href={AREA_HOME[a]} onClick={onPick} aria-current={on ? "true" : undefined} className={`flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm hover:bg-tint ${on ? "font-semibold text-leaf-dark" : "text-deep"}`}><Icon className="size-4 text-leaf" aria-hidden /> {SHELL[a].roleLabel}</Link>
        );
      })}
    </div>
  );
}

function UserMenu({ area, user }: { area: Area; user: ShellUser }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const cfg = SHELL[area];
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", close);
    return () => { window.removeEventListener("mousedown", close); window.removeEventListener("keydown", close); };
  }, [open]);
  const profileHref = allItems(area).find((n) => n.label === "Profil" || n.label === "Pengaturan")?.href;
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="menu" aria-label={`Menu akun ${user.name}`} className="flex min-h-11 items-center gap-2 rounded-full p-1 hover:bg-tint lg:pr-3">
        <span className="grid size-9 place-items-center rounded-full bg-leaf font-display text-sm font-bold text-white">{initials(user.name)}</span>
        <span className="hidden text-left lg:block">
          <span className="block max-w-44 truncate text-sm font-semibold leading-4 text-deep">{user.name}</span>
          <span className="block max-w-44 truncate text-xs text-mute">{cfg.roleLabel}</span>
        </span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-12 z-50 w-72 rounded-2xl border border-edge bg-white p-2 shadow-float">
          <div className="px-3 py-2">
            <p className="text-sm font-semibold text-deep">{user.name}</p>
            <p className="truncate text-xs text-mute">{user.email}</p>
            <p className="mt-1 truncate text-xs text-deep-2">{user.org}</p>
          </div>
          <hr className="my-1 border-edge" />
          {profileHref && <Link role="menuitem" href={profileHref} onClick={() => setOpen(false)} className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm text-deep hover:bg-tint"><UserRound className="size-4 text-leaf" aria-hidden /> Profil & pengaturan</Link>}
          {user.isAdmin && (
            <>
              <p className="flex items-center gap-1.5 px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[.14em] text-mute"><Eye className="size-3.5" aria-hidden /> Lihat dashboard sebagai</p>
              <AreaSwitch area={area} onPick={() => setOpen(false)} />
              <hr className="my-1 border-edge" />
            </>
          )}
          <form action={logoutAction}>
            <button role="menuitem" type="submit" className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-sm text-bad hover:bg-bad-soft"><LogOut className="size-4" aria-hidden /> Keluar</button>
          </form>
        </div>
      )}
    </div>
  );
}

type ShellProps = { area: Area; user: ShellUser; notices: Notice[]; search: SearchEntry[]; children: React.ReactNode };

export function DashboardShell({ area, user, notices, search, children }: ShellProps) {
  const cfg = SHELL[area];
  const pathname = usePathname();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const [collapsed, setCollapsed] = useState(false);
  const [cmd, setCmd] = useState(false);
  const [menu, setMenu] = useState(false);
  const [notif, setNotif] = useState(false);
  const [read, setRead] = useState(false);
  const today = notices.filter((n) => DEMO_NOW - Date.parse(n.at) < 24 * 3600_000);
  const unread = read ? 0 : today.length;

  const item = currentItem(area, pathname);
  const guide = item ? GUIDES[item.href] : undefined;
  const guideOpen = useGuideOpen(item?.href);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- preferensi sidebar dari localStorage
      setCollapsed(localStorage.getItem("eg_sidebar") === "1");
      if (localStorage.getItem("eg_font_big") === "1") document.documentElement.style.fontSize = "112.5%";
    } catch { /* abaikan */ }
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setCmd((v) => !v); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const toggleSidebar = () => setCollapsed((v) => { try { localStorage.setItem("eg_sidebar", v ? "0" : "1"); } catch { /* abaikan */ } return !v; });

  // FAB disembunyikan di halaman aksi itu sendiri dan di alur langkah-demi-langkah
  const hideFab = !cfg.fab || pathname.startsWith(cfg.fab.href) || pathname.includes("/verifikasi/");

  return (
    <UserCtx.Provider value={user}>
      <div className="min-h-dvh bg-tint/50 lg:flex">
        <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:shadow-float">Lompat ke konten</a>

        {/* Sidebar desktop: menu berkelompok + penjelasan singkat tiap menu */}
        <motion.aside
          animate={{ width: collapsed ? 84 : 292 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-edge bg-white lg:flex"
          aria-label="Navigasi samping"
        >
          <div className={`flex h-[72px] shrink-0 items-center ${collapsed ? "justify-center" : "px-5"}`}>
            <Link href={AREA_HOME[area]} className="flex items-center gap-2.5" aria-label="Jaga Lestari, beranda dashboard">
              <SproutMark size={36} play={false} />
              {!collapsed && <span className="font-display text-lg font-bold tracking-[-.03em] text-deep">Jaga <span className="text-leaf">Lestari</span></span>}
            </Link>
          </div>
          {!collapsed && (
            <div className="mx-4 mb-3 rounded-2xl bg-mint/60 px-3.5 py-3">
              <p className="text-xs font-semibold text-leaf-dark">Masuk sebagai {cfg.roleLabel}</p>
              <p className="mt-0.5 text-xs leading-snug text-deep-2">{cfg.roleHint}</p>
            </div>
          )}
          <nav className="flex-1 overflow-y-auto px-3 pb-3" aria-label="Menu utama">
            <MenuList area={area} pathname={pathname} collapsed={collapsed} />
          </nav>
          <div className="grid gap-1 border-t border-edge p-3">
            {!collapsed && (
              <a href={HELP_WA} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-deep-2 hover:bg-tint hover:text-deep">
                <MessageCircle className="size-5 text-leaf" aria-hidden /> Butuh bantuan? Chat kami
              </a>
            )}
            <button type="button" onClick={toggleSidebar} aria-label={collapsed ? "Lebarkan menu" : "Ciutkan menu"} className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm text-mute hover:bg-tint hover:text-deep ${collapsed ? "justify-center" : ""}`}>
              {collapsed ? <ChevronsRight className="size-5" aria-hidden /> : <><ChevronsLeft className="size-5" aria-hidden /> Ciutkan menu</>}
            </button>
          </div>
        </motion.aside>

        <div className="min-w-0 flex-1">
          {/* Bar atas */}
          <header className="sticky top-0 z-40 border-b border-edge bg-white/90 backdrop-blur-xl">
            <div className="flex h-16 items-center gap-2 px-3 sm:px-6 lg:h-[72px] lg:px-8">
              <button type="button" onClick={() => setMenu(true)} className="flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-edge px-3 text-sm font-semibold text-deep lg:hidden" aria-label="Buka menu lengkap">
                <Menu className="size-5" aria-hidden /> Menu
              </button>
              <button type="button" onClick={() => setCmd(true)} className="ml-auto flex h-11 items-center gap-2 rounded-full border border-edge bg-white px-3 text-sm text-mute transition hover:border-leaf/50 lg:ml-0 lg:w-[340px] lg:px-4" aria-label="Cari menu, program, atau kegiatan (Ctrl+K)">
                <Search className="size-[18px]" aria-hidden />
                <span className="hidden lg:inline">Cari menu, program, kegiatan…</span>
                <kbd className="ml-auto hidden rounded-md border border-edge px-1.5 text-[11px] lg:inline">⌘K</kbd>
              </button>
              <div className="flex items-center gap-1 lg:ml-auto">
                {guide && item && (
                  <button type="button" onClick={() => setGuideHidden(item.href, guideOpen)} aria-pressed={guideOpen} className={`flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold transition ${guideOpen ? "bg-info-soft text-info-ink" : "text-deep-2 hover:bg-tint"}`}>
                    <HelpCircle className="size-5" aria-hidden /> <span className="hidden sm:inline">Bantuan</span><span className="sr-only sm:hidden">Bantuan</span>
                  </button>
                )}
                <button type="button" onClick={() => setNotif(true)} aria-label={`Notifikasi${unread ? `, ${unread} belum dibaca` : ""}`} className="relative grid size-11 place-items-center rounded-full text-deep-2 hover:bg-tint">
                  <Bell className="size-5" aria-hidden />
                  {unread > 0 && <span className="num absolute right-1.5 top-1.5 grid size-[18px] place-items-center rounded-full bg-bad text-[10px] font-bold text-white">{unread}</span>}
                </button>
                <UserMenu area={area} user={user} />
              </div>
            </div>
          </header>

          <main id="konten" className={`mx-auto w-full px-4 pb-32 pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8 ${cfg.mobileFirst ? "max-w-3xl" : "max-w-[1320px]"}`}>
            {guide && item && <GuidePanel guideKey={item.href} title={item.label} guide={guide} big={cfg.mobileFirst} />}
            {children}
          </main>
        </div>

        {/* Navigasi bawah seluler (maks. 5); menu lainnya ada di tombol "Menu" */}
        <nav aria-label="Menu cepat" className="fixed inset-x-0 bottom-0 z-40 border-t border-edge bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
          <ul className="mx-auto grid max-w-lg grid-cols-5">
            {cfg.mobile.map((it) => {
              const on = item?.href === it.href;
              const Icon = it.icon;
              return (
                <li key={it.href}>
                  <Link href={it.href} aria-current={on ? "page" : undefined} className={`relative flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${on ? "text-leaf-dark" : "text-mute"}`}>
                    {on && <motion.span layoutId="bottom-active" className="absolute top-0 h-1 w-10 rounded-b-full bg-leaf" />}
                    <Icon className="size-6" aria-hidden />
                    {it.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Tombol aksi utama mengambang */}
        {!hideFab && cfg.fab && (
          <Link href={cfg.fab.href} className={`fixed bottom-[88px] right-4 z-40 flex h-14 items-center gap-2 rounded-full bg-leaf px-5 font-semibold text-white shadow-cta transition hover:-translate-y-0.5 hover:bg-leaf-dark active:scale-[.98] ${cfg.mobileFirst ? "" : "lg:hidden"} lg:bottom-8 lg:right-8`}>
            <cfg.fab.icon className="size-6" aria-hidden /> {cfg.fab.label}
          </Link>
        )}

        {/* Laci menu lengkap (seluler): semua menu + penjelasannya */}
        <Drawer open={menu} onClose={() => setMenu(false)} title="Menu" side="left">
          <div className="p-4">
            <div className="mb-4 rounded-2xl bg-mint/60 p-4">
              <p className="font-semibold text-deep">{user.name}</p>
              <p className="text-sm text-deep-2">{cfg.roleLabel} · {user.org}</p>
              <p className="mt-2 text-sm text-deep-2">{cfg.roleHint}</p>
            </div>
            <MenuList area={area} pathname={pathname} big onNavigate={() => setMenu(false)} />
            {user.isAdmin && (
              <div className="mt-4 rounded-2xl border border-edge p-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[.14em] text-mute"><LayoutGrid className="size-3.5" aria-hidden /> Lihat dashboard sebagai</p>
                <AreaSwitch area={area} grid onPick={() => setMenu(false)} />
              </div>
            )}
            <a href={HELP_WA} target="_blank" rel="noreferrer" className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full border border-edge font-semibold text-deep"><MessageCircle className="size-5 text-leaf" aria-hidden /> Butuh bantuan? Chat kami</a>
            <form action={logoutAction} className="mt-2">
              <button type="submit" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full font-semibold text-bad hover:bg-bad-soft"><LogOut className="size-5" aria-hidden /> Keluar</button>
            </form>
          </div>
        </Drawer>

        {mounted && <CommandPalette area={area} entries={search} open={cmd} onClose={() => setCmd(false)} />}
        <Drawer open={notif} onClose={() => setNotif(false)} title="Notifikasi">
          <div className="flex justify-end px-5 pt-3"><button type="button" onClick={() => setRead(true)} className="min-h-9 text-sm font-semibold text-leaf-dark hover:underline">Tandai semua dibaca</button></div>
          <NoticeGroup title="Hari ini" items={today} read={read} onClose={() => setNotif(false)} />
          <NoticeGroup title="Minggu ini" items={notices.filter((n) => !today.includes(n))} read={read} onClose={() => setNotif(false)} />
        </Drawer>
      </div>
    </UserCtx.Provider>
  );
}
