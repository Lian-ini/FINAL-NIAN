/** Aturan bisnis murni (tanpa I/O): bisa diuji terpisah dan dipakai server maupun klien. */
import { distanceMeters } from "../format";
import type { ActivityView, OpenCheckView, Program, VerifyStatus, Verifier } from "./types";

/** Agregat portofolio. Semua angka dari data contoh adalah ilustrasi. */
export function portfolioTotals(programs: Program[]) {
  const sum = (k: "budget" | "disbursed" | "seedlings" | "co2" | "beneficiaries" | "hectares") => programs.reduce((acc, p) => acc + p[k], 0);
  return {
    allocated: sum("budget"),
    disbursed: sum("disbursed"),
    active: programs.filter((p) => p.status !== "selesai").length,
    seedlings: sum("seedlings"),
    co2: sum("co2"),
    beneficiaries: sum("beneficiaries"),
    hectares: sum("hectares"),
  };
}

const VERIFY_ORDER: VerifyStatus[] = ["dilaporkan", "ditinjau", "perlu-perbaikan", "terverifikasi"];

/** Jejak audit standar sebuah kegiatan: Dilaporkan → Ditinjau AI → Dikunjungi → Terverifikasi → Dana dicairkan. */
export function activityTimeline(a: ActivityView) {
  const reached = VERIFY_ORDER.indexOf(a.status);
  const verified = a.status === "terverifikasi";
  return [
    { label: "Dilaporkan", who: a.reportedBy, at: a.at, done: true },
    { label: "Ditinjau AI", who: "Jaga Lestari · cek geotag & duplikasi foto", at: new Date(Date.parse(a.at) + 20 * 60_000).toISOString(), done: reached >= 1 },
    { label: "Dikunjungi verifikator", who: a.verifier ?? "Menunggu jadwal", at: a.verifiedAt, done: reached >= 2 },
    { label: a.status === "perlu-perbaikan" ? "Perlu perbaikan" : "Terverifikasi", who: a.verifier ?? "-", at: a.verifiedAt, done: reached >= 2, issue: a.status === "perlu-perbaikan" },
    { label: "Dana dicairkan", who: a.program.funder, at: verified ? new Date(Date.parse(a.verifiedAt ?? a.at) + 26 * 3600_000).toISOString() : undefined, done: verified && a.program.stage >= 4 },
  ];
}

/** Aturan verifikasi default. TODO(backend): baca dari pengaturan platform (/admin/pengaturan). */
export const CHECKIN_RADIUS_M = 500;
export const MAX_COUNT_GAP_PERCENT = 10;

/** Selisih hitungan (dalam persen) antara laporan komunitas dan hitungan verifikator. */
export function countGapPercent(reported: number, counted: number) {
  return reported > 0 ? (Math.abs(reported - counted) / reported) * 100 : 0;
}

/** Urutan verifikator yang disarankan: keahlian cocok dulu, lalu terdekat, lalu beban tugas paling ringan. */
export function rankVerifiers(check: OpenCheckView, verifiers: Verifier[]) {
  return verifiers
    .map((v) => ({ v, km: distanceMeters(v.base, [check.program.lat, check.program.lng]) / 1000, fit: v.skills.includes(check.skill) }))
    .sort((a, b) => Number(b.fit) - Number(a.fit) || a.km - b.km || a.v.load - b.v.load);
}
