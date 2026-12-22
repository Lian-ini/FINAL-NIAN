/** Simpan gambar/PDF (data URL atau base64) ke database, kembalikan URL-nya. */
import { prisma } from "./prisma";

const SIGNATURE: Record<string, number[]> = { "image/jpeg": [0xff, 0xd8, 0xff], "image/png": [0x89, 0x50, 0x4e, 0x47], "image/webp": [0x52, 0x49, 0x46, 0x46], "application/pdf": [0x25, 0x50, 0x44, 0x46] };
export const MAX_FILE_BYTES = 4 * 1024 * 1024;

export async function storeFile(input: { data: Buffer; mimeType: string; organizationId: string; isPrivate?: boolean }) {
  const magic = SIGNATURE[input.mimeType];
  if (!magic || !magic.every((byte, i) => input.data[i] === byte)) throw new Error("Jenis berkas tidak didukung atau isinya tidak cocok");
  if (input.data.length > MAX_FILE_BYTES) throw new Error("Ukuran berkas maksimal 4 MB");
  const file = await prisma.storedFile.create({ data: { data: new Uint8Array(input.data), mimeType: input.mimeType, organizationId: input.organizationId, isPrivate: input.isPrivate ?? false }, select: { id: true } });
  return { id: file.id, url: `/api/files/${file.id}` };
}

export function fromDataUrl(value: string) {
  const match = value.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) throw new Error("Berkas tidak terbaca");
  return { mimeType: match[1]!, data: Buffer.from(match[2]!, "base64") };
}
