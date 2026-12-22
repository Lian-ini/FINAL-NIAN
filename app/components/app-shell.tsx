import Link from "next/link";
import { redirect } from "next/navigation";
import { BarChart3, FileSearch, LayoutDashboard, Leaf, LogOut, Map as MapIcon, type LucideIcon } from "lucide-react";
import { Role } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { logoutAction } from "@/actions/auth";

export type ShellSection = "dashboard" | "map" | "reports" | "admin" | "deal";

type NavItem = { key: ShellSection; label: string; href: string; Icon: LucideIcon; roles?: Role[] };

const NAV: NavItem[] = [
  { key: "dashboard", label: "Workspace", href: "/dashboard", Icon: LayoutDashboard },
  { key: "map", label: "Peta Dampak", href: "/map", Icon: MapIcon },
  { key: "reports", label: "Laporan ESG", href: "/corporate/reports", Icon: BarChart3, roles: [Role.COMPANY_PIC] },
  { key: "admin", label: "Verifikasi KYB", href: "/admin/verifications", Icon: FileSearch, roles: [Role.SUPER_ADMIN] },
];

export const ROLE_LABEL: Record<Role, string> = {
  COMMUNITY_ADMIN: "Komunitas",
  COMPANY_PIC: "Perusahaan",
  FIELD_VERIFIER: "Verifikator lapangan",
  SUPER_ADMIN: "Super admin",
};

function Brand() {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="Jaga Lestari home">
      <span className="grid size-9 place-items-center rounded-xl bg-neon text-on-accent shadow-glow">
        <Leaf className="size-[18px] -rotate-12 transition-transform group-hover:rotate-0" strokeWidth={2.5} />
      </span>
      <span className="text-[16px] font-extrabold tracking-[-0.04em] text-ink">Jaga <span className="text-neon">Lestari</span></span>
    </Link>
  );
}

function LogoutButton({ compact = false }: { compact?: boolean }) {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className={`flex items-center gap-2 rounded-xl border border-line text-xs font-bold text-ink-2 transition hover:border-red-400/60 hover:text-red-700 ${compact ? "p-2.5" : "w-full px-3 py-2.5"}`}
        aria-label="Keluar"
      >
        <LogOut className="size-4" />
        {!compact && "Keluar"}
      </button>
    </form>
  );
}

/** Kerangka halaman untuk semua peran yang sudah masuk: sidebar (desktop) + topbar (seluler). */
export async function AppShell({ active, children }: { active: ShellSection; children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const { organizationId, name } = session.user;
  const role = session.user.role as Role;
  const organization = await prisma.organization.findUnique({ where: { id: organizationId }, select: { name: true, verificationTier: true } });
  const items = NAV.filter((item) => !item.roles || item.roles.includes(role));

  return (
    <div className="min-h-screen bg-canvas text-ink lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-line bg-surface/60 p-5 lg:flex">
        <Brand />
        <nav className="mt-10 grid gap-1" aria-label="Navigasi aplikasi">
          <p className="mb-2 px-3 text-[10px] font-extrabold uppercase tracking-[.2em] text-muted">Menu</p>
          {items.map(({ key, label, href, Icon }) => {
            const current = key === active;
            return (
              <Link
                key={key}
                href={href}
                aria-current={current ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${current ? "bg-neon/10 text-neon shadow-[inset_2px_0_0_var(--color-neon)]" : "text-ink-2 hover:bg-surface-2 hover:text-ink"}`}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto grid gap-3">
          <div className="rounded-2xl border border-line bg-surface-2 p-4">
            <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-neon">{ROLE_LABEL[role]}</p>
            <p className="mt-1.5 truncate text-sm font-bold text-ink">{name}</p>
            <p className="truncate text-xs text-muted">{organization?.name}</p>
            {organization && <p className="mt-3 inline-flex rounded-full border border-line px-2 py-0.5 text-[10px] font-bold text-ink-2">{organization.verificationTier.replaceAll("_", " ")}</p>}
          </div>
          <LogoutButton />
        </div>
      </aside>

      <header className="glass sticky top-0 z-30 border-b border-line lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Brand />
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-neon/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-neon">{ROLE_LABEL[role]}</span>
            <LogoutButton compact />
          </div>
        </div>
        <nav className="flex gap-1.5 overflow-x-auto px-4 pb-3 [scrollbar-width:none]" aria-label="Navigasi aplikasi">
          {items.map(({ key, label, href, Icon }) => (
            <Link
              key={key}
              href={href}
              aria-current={key === active ? "page" : undefined}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${key === active ? "bg-neon text-on-accent" : "bg-surface-2 text-ink-2"}`}
            >
              <Icon className="size-3.5" />
              {label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="relative min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(60%_100%_at_50%_0%,rgb(57_233_145/.08),transparent)]" aria-hidden />
        <div className="relative mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

/** Judul halaman yang konsisten di dalam AppShell. */
export function PageHeading({ eyebrow, title, description, actions }: { eyebrow: string; title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-neon">{eyebrow}</p>
        <h1 className="mt-2 text-balance text-3xl font-bold tracking-[-.03em] text-ink sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

/** Kartu statistik ringkas. */
export function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-panel transition hover:border-neon/30">
      <div className="absolute -right-8 -top-8 size-24 rounded-full bg-neon/5 blur-2xl transition group-hover:bg-neon/15" aria-hidden />
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className="mt-3 font-mono text-3xl font-bold tracking-tight text-ink">{value}</p>
      {hint && <p className="mt-1 text-[11px] text-muted">{hint}</p>}
    </div>
  );
}
