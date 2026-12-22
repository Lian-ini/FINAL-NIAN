/** Siapa yang sedang membuka dashboard, dan organisasi mana yang datanya ditampilkan. */
import { cache } from "react";
import { connection } from "next/server";
import type { Role } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "../prisma";

export type Viewer = { userId: string; name: string; email: string; role: Role; orgId: string };

export const getViewer = cache(async (): Promise<Viewer | null> => {
  // Sesi (cookie + crypto NextAuth) selalu dibaca per permintaan, bukan saat prerender.
  await connection();
  const session = await auth();
  const u = session?.user;
  if (!u?.id) return null;
  return { userId: u.id, name: u.name ?? u.email ?? "Pengguna", email: u.email ?? "", role: u.role, orgId: u.organizationId };
});

/**
 * Organisasi yang datanya dipakai untuk area tertentu. Super admin yang "melihat sebagai"
 * perusahaan/komunitas diberi organisasi contoh pertama yang punya data.
 */
export const orgForArea = cache(async (area: "perusahaan" | "komunitas"): Promise<string | null> => {
  const viewer = await getViewer();
  if (!viewer) return null;
  if (viewer.role !== "SUPER_ADMIN") return viewer.orgId;
  const sample = area === "perusahaan"
    ? await prisma.dealRoom.findFirst({ where: { status: "COMMITTED" }, orderBy: { createdAt: "asc" }, select: { companyOrgId: true } }).then((d) => d?.companyOrgId)
    : await prisma.organization.findFirst({ where: { type: "COMMUNITY", proposals: { some: {} } }, orderBy: { slug: "asc" }, select: { id: true } }).then((o) => o?.id);
  return sample ?? null;
});
