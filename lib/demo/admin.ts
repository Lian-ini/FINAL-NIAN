/**
 * FIXTURE data contoh (fiktif) untuk Super Admin. Semua angka ilustrasi.
 * Dibaca hanya lewat `lib/data/admin.ts`.
 */
import type { AdminUser, AuditEntry, OpenCheck, Org, Verifier } from "../domain/types";
import { CANDIDATES, PROGRAMS } from "./data";

export const ORGS: Org[] = [
  { id: "o-1", name: "PT Nusantara Energi Hijau", type: "Perusahaan", region: "Jakarta", joinedAt: "2026-02-11T10:00:00+07:00", status: "aktif", docs: "NIB, NPWP, Akta lengkap", contact: "Dewi Lestari", programs: 7 },
  { id: "o-2", name: "PT Samudra Pangan Lestari", type: "Perusahaan", region: "Surabaya", joinedAt: "2026-04-02T10:00:00+07:00", status: "aktif", docs: "NIB, NPWP, Akta lengkap", contact: "Hendra Gunawan", programs: 1 },
  { id: "o-3", name: "PT Arunika Semen Indonesia", type: "Perusahaan", region: "Gresik", joinedAt: "2026-12-19T14:20:00+07:00", status: "menunggu", docs: "NPWP belum diunggah", contact: "Yudha Prasetyo", programs: 0 },
  ...PROGRAMS.map((p, i): Org => ({ id: `o-k${i}`, name: p.community, type: "Komunitas", region: `${p.regency}, ${p.province}`, joinedAt: p.startedAt, status: p.status === "perlu-perhatian" && p.id === "derawan" ? "ditangguhkan" : "aktif", docs: i % 3 === 0 ? "SK Desa + surat pendamping" : "Akta kelompok", contact: p.leader, programs: 1 })),
  ...CANDIDATES.slice(0, 3).map((c, i): Org => ({ id: `o-c${i}`, name: c.community, type: "Komunitas", region: c.location, joinedAt: `2026-12-${18 + i}T09:00:00+07:00`, status: "menunggu", docs: c.legal ? "Akta kelompok" : "Belum berbadan hukum · lewat mitra pendamping", contact: "Ketua kelompok", programs: 0 })),
];

export const USERS: AdminUser[] = [
  { id: "u-1", name: "Jaga Lestari Super Admin", email: "admin@demo.jagalestari.id", role: "Super Admin", org: "Jaga Lestari", lastActive: "2026-12-21T09:55:00+07:00", active: true },
  { id: "u-2", name: "Dewi Lestari", email: "dewi.lestari@nusantaraenergihijau.co.id", role: "Perusahaan", org: "PT Nusantara Energi Hijau", lastActive: "2026-12-21T09:20:00+07:00", active: true },
  { id: "u-3", name: "Bagus Wicaksono", email: "bagus.w@nusantaraenergihijau.co.id", role: "Perusahaan", org: "PT Nusantara Energi Hijau", lastActive: "2026-12-20T16:00:00+07:00", active: true },
  { id: "u-4", name: "Ibu Sutini", email: "sutini.bedono@gmail.com", role: "Komunitas", org: "Kelompok Tani Mangrove Bedono", lastActive: "2026-12-21T08:02:00+07:00", active: true },
  { id: "u-5", name: "Pak Haris Daeng", email: "haris.tongke@gmail.com", role: "Komunitas", org: "Kelompok Pesisir Tongke-Tongke", lastActive: "2026-12-19T11:00:00+07:00", active: true },
  { id: "u-6", name: "Rizky Pratama", email: "rizky.p@verifikator.jagalestari.id", role: "Verifikator", org: "Jawa Tengah & Sulsel", lastActive: "2026-12-21T07:45:00+07:00", active: true },
  { id: "u-7", name: "Andi Saputra", email: "andi.s@verifikator.jagalestari.id", role: "Verifikator", org: "Kalimantan Timur", lastActive: "2026-12-20T09:10:00+07:00", active: true },
  { id: "u-8", name: "Yuliana Nenobais", email: "yuliana.n@verifikator.jagalestari.id", role: "Verifikator", org: "NTT & NTB", lastActive: "2026-12-19T10:30:00+07:00", active: true },
  { id: "u-9", name: "Pak Rusdi", email: "rusdi.derawan@gmail.com", role: "Komunitas", org: "Kelompok Nelayan Penyu Derawan", lastActive: "2026-12-17T13:00:00+07:00", active: false },
];

export const VERIFIERS: Verifier[] = [
  { id: "u-6", name: "Rizky Pratama", region: "Jawa Tengah & Sulsel", skills: ["Mangrove", "Reforestasi", "Pertanian"], load: 3, base: [-6.9667, 110.4167] },
  { id: "u-7", name: "Andi Saputra", region: "Kalimantan Timur", skills: ["Reforestasi", "Laut"], load: 1, base: [2.15, 117.5] },
  { id: "u-8", name: "Yuliana Nenobais", region: "NTT & NTB", skills: ["Sampah", "Energi", "Laut"], load: 2, base: [-10.17, 123.6] },
];

/** Kegiatan yang perlu diperiksa tapi belum punya verifikator. */
export const UNASSIGNED: OpenCheck[] = [
  { id: "a-1", programId: "sembalun", title: "Cek pemasangan 24 panel surya", reported: "2026-12-16T10:30:00+07:00", priority: "tinggi", skill: "Energi" },
  { id: "a-2", programId: "derawan", title: "Hitung ulang fragmen karang (selisih 18%)", reported: "2026-12-18T15:00:00+07:00", priority: "tinggi", skill: "Laut" },
  { id: "a-3", programId: "merasa", title: "Verifikasi penyulaman termin 2", reported: "2026-12-19T11:00:00+07:00", priority: "sedang", skill: "Reforestasi" },
  { id: "a-4", programId: "oesapa", title: "Cek fasilitas bank sampah", reported: "2026-12-20T08:00:00+07:00", priority: "rendah", skill: "Sampah" },
];

export const AUDIT: AuditEntry[] = [
  { id: "l-01", at: "2026-12-21T09:55:00+07:00", who: "Jaga Lestari Super Admin", role: "Super Admin", kind: "akun", action: "Masuk ke platform", target: "admin@demo.jagalestari.id" },
  { id: "l-02", at: "2026-12-21T08:00:00+07:00", who: "Ibu Sutini", role: "Komunitas", kind: "program", action: "Melaporkan penanaman 450 bibit", target: "Rehabilitasi Mangrove Bedono" },
  { id: "l-03", at: "2026-12-21T07:45:00+07:00", who: "Rizky Pratama", role: "Verifikator", kind: "verifikasi", action: "Memverifikasi penanaman lanjutan (Terverifikasi)", target: "Sabuk Hijau Pesisir Tongke-Tongke" },
  { id: "l-04", at: "2026-12-20T09:10:00+07:00", who: "Andi Saputra", role: "Verifikator", kind: "verifikasi", action: "Memverifikasi penyulaman (Terverifikasi)", target: "Reforestasi Hutan Kampung Merasa" },
  { id: "l-05", at: "2026-12-19T14:20:00+07:00", who: "Yudha Prasetyo", role: "Perusahaan", kind: "akun", action: "Mendaftarkan organisasi baru", target: "PT Arunika Semen Indonesia" },
  { id: "l-06", at: "2026-12-18T15:00:00+07:00", who: "Andi Saputra", role: "Verifikator", kind: "verifikasi", action: "Menandai Perlu Perbaikan: selisih 18%", target: "Transplantasi Karang Pulau Derawan" },
  { id: "l-07", at: "2026-12-18T15:30:00+07:00", who: "Jaga Lestari Super Admin", role: "Super Admin", kind: "akun", action: "Menangguhkan sementara organisasi", target: "Kelompok Nelayan Penyu Derawan" },
  { id: "l-08", at: "2026-12-15T13:00:00+07:00", who: "Bagus Wicaksono", role: "Perusahaan", kind: "dana", action: "Menyetujui pencairan Termin 1 Rp 150.000.000", target: "Kebun Bibit Desa Bonto" },
  { id: "l-09", at: "2026-12-12T10:00:00+07:00", who: "Jaga Lestari Super Admin", role: "Super Admin", kind: "pengaturan", action: "Mengubah batas selisih hitungan 15% → 10%", target: "Aturan verifikasi" },
  { id: "l-10", at: "2026-12-10T08:00:00+07:00", who: "Dewi Lestari", role: "Perusahaan", kind: "dana", action: "Menyetor dana ke escrow Rp 500.000.000", target: "Anggaran CSR 2026" },
  { id: "l-11", at: "2026-07-12T11:47:00+07:00", who: "Dewi Lestari", role: "Perusahaan", kind: "dana", action: "Menyetujui pencairan Termin 1 Rp 192.000.000", target: "Rehabilitasi Mangrove Bedono" },
];

