/** Label & konstanta tampilan domain (tanpa data). */
import type { AuditKind, Priority, ProgramStatus, Sector } from "./types";

export const SECTORS: Record<Sector, { label: string; short: string; photo: string | null }> = {
  mangrove: { label: "Mangrove & Pesisir", short: "Mangrove", photo: "/images/mangrove-project.jpg" },
  reforestasi: { label: "Reforestasi", short: "Reforestasi", photo: "/images/forest-project.jpg" },
  energi: { label: "Energi Terbarukan Desa", short: "Energi Desa", photo: null },
  sampah: { label: "Pengelolaan Sampah", short: "Sampah", photo: "/images/waste-project.jpg" },
  laut: { label: "Konservasi Laut", short: "Laut", photo: null },
  pertanian: { label: "Pertanian Regeneratif", short: "Pertanian", photo: "/images/community.jpg" },
};

export const SECTOR_KEYS = Object.keys(SECTORS) as Sector[];

/** Tahapan milestone program (stepper di detail program). */
export const PROGRAM_STAGES = ["Proposal", "Disetujui", "Termin 1", "Verifikasi", "Termin 2", "Selesai"] as const;

export const STATUS_LABEL: Record<ProgramStatus, string> = {
  berjalan: "Berjalan",
  "perlu-perhatian": "Perlu perhatian",
  menunggu: "Menunggu dana",
  selesai: "Selesai",
};

export const PRIORITY: Record<Priority, { tone: "bad" | "warn" | "draft"; label: string }> = {
  tinggi: { tone: "bad", label: "Prioritas tinggi" },
  sedang: { tone: "warn", label: "Sedang" },
  rendah: { tone: "draft", label: "Rendah" },
};

export const AUDIT_LABEL: Record<AuditKind, string> = { akun: "Akun", dana: "Dana", verifikasi: "Verifikasi", program: "Program", pengaturan: "Pengaturan" };

/** Daftar periksa verifikator per sektor. */
export const DEFAULT_CHECKLIST = ["Kegiatan sesuai laporan?", "Lokasi sesuai titik program?", "Papan program terpasang?"];
export const CHECKLIST: Partial<Record<Sector, string[]>> = {
  mangrove: ["Jumlah bibit sesuai laporan?", "Kondisi tanaman sehat?", "Papan program terpasang?", "Ajir & tali pengaman terpasang?"],
  reforestasi: ["Jumlah bibit sesuai laporan?", "Tingkat hidup di atas 70%?", "Papan program terpasang?"],
  energi: ["Jumlah panel/unit sesuai laporan?", "Instalasi berfungsi?", "Papan program terpasang?"],
  sampah: ["Berat sampah sesuai catatan?", "Fasilitas pemilahan berfungsi?", "Papan program terpasang?"],
  laut: ["Jumlah fragmen/rak sesuai laporan?", "Kondisi karang sehat?", "Papan program terpasang?"],
  pertanian: ["Luas lahan sesuai proposal?", "Petani peserta hadir?", "Papan program terpasang?"],
};
