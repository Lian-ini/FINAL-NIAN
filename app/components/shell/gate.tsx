import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AREA_HOME, AREA_ROLES, homeForRole, type Area } from "@/lib/areas";
import { listNotices } from "@/lib/data/accounts";
import { searchIndex } from "@/lib/data/search";
import { orgForArea } from "@/lib/data/viewer";
import { DashboardShell } from "./dashboard-shell";
import { Skeleton } from "../ui/states";

/**
 * Penjaga area dashboard (server): wajib masuk, dan peran akun harus cocok dengan area.
 * Peran lain diarahkan ke dashboard miliknya sendiri. Super admin boleh membuka semua area.
 */
export async function Gate({ area, children }: { area: Area; children: React.ReactNode }) {
  // Sesi selalu per permintaan (cookie + crypto di auth): jangan diprerender.
  await connection();
  const session = await auth();
  if (!session?.user) redirect(`/login?next=${encodeURIComponent(AREA_HOME[area])}`);
  const { role, organizationId, name, email } = session.user;
  if (!AREA_ROLES[area].includes(role)) redirect(homeForRole(role));

  const dataOrgId = role === "SUPER_ADMIN" ? null : organizationId;
  const [org, notices, search] = await Promise.all([
    dataOrgId ? prisma.organization.findUnique({ where: { id: dataOrgId }, select: { name: true } }).catch(() => null) : null,
    listNotices(dataOrgId),
    searchIndex(area, dataOrgId ?? (area === "perusahaan" || area === "komunitas" ? await orgForArea(area) : null)),
  ]);

  return (
    <DashboardShell
      area={area}
      notices={notices}
      search={search}
      user={{
        name: name ?? email ?? "Pengguna",
        email: email ?? "",
        org: role === "SUPER_ADMIN" ? "Pengelola platform Jaga Lestari" : org?.name ?? "Organisasi Anda",
        isAdmin: role === "SUPER_ADMIN",
      }}
    >
      {children}
    </DashboardShell>
  );
}

/** Kerangka tampilan selagi sesi diperiksa (tanpa spinner kosong). */
export function ShellFallback() {
  return (
    <div className="min-h-dvh bg-tint/50 lg:flex" role="status" aria-label="Memuat dashboard">
      <div className="hidden w-[292px] shrink-0 border-r border-edge bg-white p-5 lg:block">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="mt-6 h-16 w-full" />
        <div className="mt-6 grid gap-3">{Array.from({ length: 7 }, (_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
      </div>
      <div className="flex-1">
        <div className="h-16 border-b border-edge bg-white lg:h-[72px]" />
        <div className="mx-auto grid max-w-[1320px] gap-4 px-4 pt-8 sm:px-6 lg:px-8">
          <Skeleton className="h-10 w-72" />
          <Skeleton className="h-32 w-full rounded-[22px]" />
          <div className="grid gap-4 sm:grid-cols-3"><Skeleton className="h-36" /><Skeleton className="h-36" /><Skeleton className="h-36" /></div>
        </div>
      </div>
    </div>
  );
}
