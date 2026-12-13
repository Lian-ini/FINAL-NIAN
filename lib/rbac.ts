import { auth } from "@/auth";
import type { Role } from "@prisma/client";

export type Actor = { id: string; role: Role; organizationId: string };
export async function requireRole(roles: readonly Role[]): Promise<Actor> {
  const session = await auth();
  if (!session?.user || !roles.includes(session.user.role)) throw new Error("Unauthorized");
  return { id: session.user.id, role: session.user.role, organizationId: session.user.organizationId };
}
