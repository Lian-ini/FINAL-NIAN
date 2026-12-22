/** Aturan platform yang diatur super admin (tabel PlatformSetting). */
import { prisma } from "./prisma";
import { CHECKIN_RADIUS_M, MAX_COUNT_GAP_PERCENT } from "./domain/rules";

export type PlatformRules = { radius: number; gap: number; fee: number; signature: boolean };
export const DEFAULT_RULES: PlatformRules = { radius: CHECKIN_RADIUS_M, gap: MAX_COUNT_GAP_PERCENT, fee: 5, signature: true };

export async function getPlatformRules(): Promise<PlatformRules> {
  const row = await prisma.platformSetting.findUnique({ where: { id: "platform" } });
  return { ...DEFAULT_RULES, ...(row?.data as Partial<PlatformRules> | undefined) };
}
