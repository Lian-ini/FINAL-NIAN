import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const file = await prisma.storedFile.findUnique({ where: { id } });
  if (!file) return new Response("Tidak ditemukan", { status: 404 });
  if (file.isPrivate) {
    const actor = await requireRole(["SUPER_ADMIN", "COMPANY_PIC", "COMMUNITY_ADMIN"]).catch(() => null);
    if (!actor || (actor.role !== "SUPER_ADMIN" && actor.organizationId !== file.organizationId)) return new Response("Tidak berwenang", { status: 403 });
  }
  return new Response(new Uint8Array(file.data), {
    headers: { "Content-Type": file.mimeType, "X-Content-Type-Options": "nosniff", "Cache-Control": file.isPrivate ? "private, no-store" : "public, max-age=31536000, immutable" },
  });
}
