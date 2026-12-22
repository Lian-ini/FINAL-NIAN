import { auth } from "@/auth";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type Actor = { id: string; role: Role; organizationId: string; teamRole: string | null };
export async function requireRole(roles: readonly Role[]): Promise<Actor> {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, role: true, organizationId: true, isActive: true, teamRole: true, organization: { select: { isActive: true } } } });
  if (!user?.isActive || !user.organization.isActive || !roles.includes(user.role)) throw new Error("Unauthorized");
  return { id: user.id, role: user.role, organizationId: user.organizationId, teamRole: user.teamRole };
}
