import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";

export async function GET(_request: Request, context: RouteContext<"/api/verification-documents/[documentId]">): Promise<Response> {
  const actor = await requireRole([Role.SUPER_ADMIN, Role.COMPANY_PIC, Role.COMMUNITY_ADMIN]);
  const { documentId } = await context.params;
  const document = await prisma.verificationDocument.findUnique({ where: { id: documentId } });
  if (!document || (actor.role !== Role.SUPER_ADMIN && document.organizationId !== actor.organizationId)) return new Response("Not found", { status: 404 });
  if (!/^[0-9a-f-]+\.(pdf|jpg|png)$/.test(document.fileUrl)) return new Response("Not found", { status: 404 });
  if (document.fileUrl.startsWith("/api/files/")) return Response.redirect(new URL(document.fileUrl, _request.url));
  const file = await readFile(join(process.cwd(), ".private-uploads", document.fileUrl));
  return new Response(file, { headers: { "Content-Type": document.mimeType, "Content-Disposition": "attachment", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" } });
}
