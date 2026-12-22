/**
 * Helper format untuk data demo. Semua waktu relatif dihitung terhadap DEMO_NOW (bukan `new Date()`)
 * supaya render server & klien identik (tanpa hydration mismatch) dan aman dengan cacheComponents.
 */
export const DEMO_NOW = Date.parse("2026-12-21T10:00:00+07:00");

export function idr(n: number): string {
  return `Rp ${Math.round(n).toLocaleString("id-ID")}`;
}

/** "Rp 1,2 M" / "Rp 480 jt" untuk ruang sempit. */
export function idrShort(n: number): string {
  if (n >= 1_000_000_000) return `Rp ${(n / 1_000_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} M`;
  if (n >= 1_000_000) return `Rp ${(n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 0 })} jt`;
  return idr(n);
}

export function num(n: number, digits = 0): string {
  return n.toLocaleString("id-ID", { maximumFractionDigits: digits, minimumFractionDigits: digits });
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function dateShort(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function dateTime(iso: string): string {
  // Zona WIB (+7) dipakai untuk semua data demo.
  const d = new Date(Date.parse(iso) + 7 * 3600_000);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()} · ${hh}.${mm}`;
}

export function relTime(iso: string): string {
  const diff = Math.max(0, DEMO_NOW - Date.parse(iso));
  const m = Math.round(diff / 60_000);
  if (m < 1) return "baru saja";
  if (m < 60) return `${m} menit lalu`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} jam lalu`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d} hari lalu`;
  return dateShort(iso);
}

/** Format nomor HP Indonesia saat diketik: 0812-3456-7890 */
export function maskPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 13);
  return digits.replace(/^(\d{4})(\d{0,4})(\d{0,5}).*/, (_, a: string, b: string, c: string) => [a, b, c].filter(Boolean).join("-"));
}

/** Format Rupiah saat diketik: "1500000" → "1.500.000" */
export function maskRupiah(raw: string): string {
  const digits = raw.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 15);
  return digits ? Number(digits).toLocaleString("id-ID") : "";
}

export function parseRupiah(masked: string): number {
  return Number(masked.replace(/\D/g, "")) || 0;
}

/** Jarak haversine dalam meter. */
export function distanceMeters(a: [number, number], b: [number, number]): number {
  const R = 6_371_000;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
