"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { Role, VerificationTier } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { DATA_TAG } from "@/lib/data/db";
import { requireRole } from "@/lib/rbac";
import type { ActionResult } from "./platform";

const fail = (error: unknown): ActionResult<never> => ({ success: false, error: error instanceof Error ? error.message : "Permintaan gagal diproses" });

export async function setOrganizationStatus(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.SUPER_ADMIN]);
  try {
    const data = z.object({ id: z.string(), status: z.enum(["aktif", "menunggu", "ditangguhkan"]), reason: z.string().max(2000).optional() }).parse(input);
    if (data.id === actor.organizationId) throw new Error("Tidak bisa mengubah status organisasi sendiri");
    const org = await prisma.organization.findUniqueOrThrow({ where: { id: data.id } });
    const verified = org.type === "CORPORATE" ? VerificationTier.CORP_VERIFIED : VerificationTier.TIER_1_GRASSROOTS;
    const verificationTier = data.status === "menunggu" ? VerificationTier.UNVERIFIED : data.status === "aktif" && org.verificationTier === VerificationTier.UNVERIFIED ? verified : org.verificationTier;
    await prisma.$transaction([
      prisma.organization.update({ where: { id: org.id }, data: { isActive: data.status !== "ditangguhkan", verificationTier } }),
      prisma.auditLog.create({ data: { userId: actor.id, organizationId: org.id, action: "ORGANIZATION_STATUS_CHANGED", entityType: "Organization", entityId: org.id, newValue: { label: org.name, status: data.status, reason: data.reason ?? null } } }),
    ]);
    updateTag(DATA_TAG);
    return { success: true, data: { id: org.id } };
  } catch (error) { return fail(error); }
}

export async function updateUserAccess(input: unknown): Promise<ActionResult<{ id: string }>> {
  const actor = await requireRole([Role.SUPER_ADMIN]);
  try {
    const data = z.object({ id: z.string(), role: z.enum(Role).optional(), active: z.boolean().optional() }).parse(input);
    if (data.id === actor.id) throw new Error("Tidak bisa mengubah akses akun sendiri");
    const user = await prisma.user.update({ where: { id: data.id }, data: { role: data.role, isActive: data.active } });
    await prisma.auditLog.create({ data: { userId: actor.id, organizationId: user.organizationId, action: "USER_ACCESS_CHANGED", entityType: "User", entityId: user.id, newValue: { label: user.name, role: user.role, active: user.isActive } } });
    updateTag(DATA_TAG);
    return { success: true, data: { id: user.id } };
  } catch (error) { return fail(error); }
}
