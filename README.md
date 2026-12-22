# Jaga Lestari — Climate Impact Funding Platform (Prototipe Lomba)

Platform B2B *climate matchmaking*: mempertemukan proposal lingkungan komunitas akar rumput dengan mandat CSR/ESG perusahaan melalui **skor matching ter­bobot**, **peta dampak geospasial PostGIS**, **escrow berbasis milestone**, dan **laporan ESG otomatis (POJK 51 / GRI 305)**.

Landing page menampilkan **10 proyek komunitas dari database** (seed demo) dengan filter kategori, badge status pendanaan (butuh dana / berjalan / selesai), progres komitmen, dan metrik platform yang dihitung langsung dari database (partial prerender + streaming).

Stack: Next.js 16 (App Router, Turbopack) · Prisma 6 · PostgreSQL + PostGIS · NextAuth v5 (JWT) · MapLibre GL · Turf.js · Tailwind CSS 4 · Zod. Target deploy: **Vercel (frontend) + Supabase (database)**.

---

## 1. Cara menjalankan (lokal)

Prasyarat: Node.js 20+, Docker.

```bash
cp .env.example .env          # sesuaikan DATABASE_URL / DIRECT_URL / AUTH_SECRET
docker compose up -d          # PostgreSQL + PostGIS di :5432
npm install                   # postinstall menjalankan prisma generate
npx prisma migrate deploy     # terapkan migration (termasuk ekstensi PostGIS)
npm run db:seed               # data demo lengkap (idempoten, aman diulang)
npm run dev                   # http://localhost:3000
```

Verifikasi cepat:

```bash
npm run lint && npm run typecheck && npm run build
```

### Akun demo (password semua: `JagaLestari2026!`)

| Email | Role | Akses utama |
|---|---|---|
| `admin@demo.jagalestari.id` | SUPER_ADMIN | Antrian KYB/KYC, nonaktifkan org, reversal ledger (`/admin/verifications`) |
| `verifier@demo.jagalestari.id` | FIELD_VERIFIER | Validasi bukti lapangan GPS + review pencairan |
| `nusantara-energi@demo.jagalestari.id` | COMPANY_PIC | Mandat mangrove Sumsel, situs Plaju, Deal Room committed, laporan ESG |
| `gresik-manufaktur@demo.jagalestari.id` | COMPANY_PIC | Mandat reforestasi Gresik, situs Pabrik Gresik |
| `pesisir-banyuasin@demo.jagalestari.id` | COMMUNITY_ADMIN | Proposal mangrove Rp480jt (FUNDED, termin 1 cair) |
| `forum-hijau-gresik@demo.jagalestari.id` | COMMUNITY_ADMIN | Proposal reforestasi Gresik |
| `lestari-sumsel@demo.jagalestari.id` | COMMUNITY_ADMIN | Proposal sabuk hijau Sumsel |
| `segara-lestari@`, `bank-sampah-palembang@`, `peduli-hutan-kapuas@`, `surya-sembalun@`, `citarum-harum-bandung@`, `tani-gambut-siak@`, `bina-pesisir-demak@` (sufiks `@demo.jagalestari.id`) | COMMUNITY_ADMIN | 7 proyek showcase tambahan (total **10 proyek**: 8 butuh dana, 1 berjalan/FUNDED, 1 selesai) |

> Data demo bersifat simulasi (escrow = ledger simulasi, invoice virtual account belum terhubung payment gateway). Jangan gunakan akun demo di production.

---

## 2. Fitur per modul (dengan CRUD)

### Modul 1 — Onboarding, profil organisasi & KYB/KYC bertingkat
- **Create**: registrasi organisasi (`COMMUNITY`/`CORPORATE`) via `/register`; unggah dokumen legalitas (KTP ketua, surat domisili, akta/SK, NPWP, NIB, surat tugas PIC) — divalidasi signature file (PDF/JPG/PNG) dan disimpan privat di `.private-uploads/`, hanya bisa dibuka role pemilik/admin.
- **Read**: profil publik komunitas `/organizations/[slug]` (badge tier, portofolio proyek, total estimasi CO₂e); antrean verifikasi di `/admin/verifications`.
- **Update**: SUPER_ADMIN menyetujui/menolak dokumen sekaligus menaikkan tier — Komunitas: `UNVERIFIED → TIER_1_GRASSROOTS → TIER_2_INSTITUTIONAL`; Perusahaan: `UNVERIFIED → CORP_VERIFIED`.
- **Delete (soft)**: nonaktifkan organisasi (`isActive=false`); histori proyek tetap ada untuk audit.

### Modul 2 — Corporate ESG Mandate & Geo-Preference
- **Create**: mandat (kategori iklim, target SDG, rentang ticket size, target ton CO₂e, tier komunitas minimum) + situs operasional (lat/lng, tipe FACTORY/OFFICE/MINING_CONCESSION/BRANCH, radius Ring 1 & Ring 2). Geometri PostGIS (`geom`) dibuat otomatis.
- **Read**: daftar mandat + situs di dashboard perusahaan, status (`ACTIVE/PAUSED/FULFILLED`), jumlah proposal termatch.
- **Update**: edit mandat/situs memicu **hitung ulang skor matching otomatis**; pause/aktifkan kembali mandat.
- **Delete**: hapus situs operasional (skor dihitung ulang); arsipkan mandat (pause) — dilarang bila sudah ada deal committed.

### Modul 3 — Proposal Builder, RAB & Auto-Impact Calculator
- **Wizard 3 langkah**: (1) judul, ringkasan + **AI Proposal Polisher** (struktur Masalah→Intervensi→Dampak→Keberlanjutan + skor kelengkapan ESG, rule-based tanpa API eksternal) dan poligon lahan (preset wilayah / GeoJSON, luas ha terhitung via Turf); (2) kategori, SDG, unit/bibit, durasi → **estimasi karbon live** (mangrove 14 t/ha/thn, reforestasi 8,5, energi 0,72, waste 1,8, air 0,6 × luas × durasi, vs estimasi per-unit); (3) **RAB terstruktur dinamis** (kategori BIBIT_MATERIAL/UPAH_LOKAL/LOGISTIK/MONITORING/ADMIN, subtotal otomatis, ADMIN maks 10%) dan **termin 2–3** (preset 40/35/25 atau 60/40, total harus 100%).
- **Read**: kartu proposal di dashboard (progres pendanaan %, status, alasan skor match); profil publik komunitas.
- **Update**: draft bisa diedit penuh (`updateProposalDraft`); proposal terbit/didanai terkunci (RAB & KPI read-only).
- **Delete**: hard-delete hanya untuk DRAFT; proposal PUBLISHED tanpa komitmen hanya bisa di-*withdraw*.

### Modul 4 — Smart Matchmaking & Deal Room
- **Scoring berbobot** (dihitung ulang otomatis saat mandat/proposal/situs berubah): kedekatan spasial ke situs operasional **35%** (Ring 1/2 via PostGIS `ST_DistanceSphere`), tema SDG + kategori **30%**, ticket size **20%**, tier verifikasi **15%** — lengkap dengan label alasan ("92% match — 61 km dari Pabrik … (Ring 2)").
- **Deal Room**: perusahaan membuka deal room dari rekomendasi (Request Pitch) → chat B2B + lampiran MoU (URL) → status `INQUIRY → PITCH_SCHEDULED → TERM_SHEET_SENT → COMMITTED` (atau `CANCELLED` dengan alasan). Komitmen dana memeriksa **sisa anggaran proposal** dalam transaksi Serializable (anti-overfunding untuk co-funding multi-perusahaan) dan mencatat deposit + fee platform 5% ke ledger.
- **Co-funding**: beberapa perusahaan dapat berkomitmen ke satu proposal; `fundedAmount` bertambah per komitmen, proposal berstatus `FUNDED` saat penuh.

### Modul 5 — Live Geospatial Impact Map & verifikasi lapangan
- **Dual-mode**: Discovery (proyek butuh dana) vs Live Impact (sudah didanai/committed) + filter kategori + **overlay zona rawan banjir rob** (demo). **Penanda status**: poligon & pin titik (centroid) berwarna per status — amber = butuh dana, hijau = sedang berjalan, biru = selesai — lengkap dengan panel legenda; pin tetap terlihat saat zoom out.
- **Poligon GeoJSON** per proyek (bukan titik) dengan geometri PostGIS; gambar poligon langsung di peta (luas ha terhitung).
- **Side-drawer**: klik poligon → dana dibutuhkan, progres terkomitmen %, estimasi CO₂e, badge perusahaan penyandang dana, galeri bukti lapangan terverifikasi.
- **Spatial radius search**: perusahaan memasukkan koordinat + radius km → proyek dalam radius (PostGIS `ST_DWithin`) — hanya role COMPANY_PIC.
- **Geotagged field updates**: foto wajib EXIF GPS + timestamp asli, harus ≤500 m dari poligon, perceptual-hash anti-duplikat; FIELD_VERIFIER memvalidasi/menolak.

### Modul 6 — Milestone escrow & ledger
- Pencairan bertahap per termin: komunitas mengajukan nominal + kuitansi + bukti GPS terverifikasi → FIELD_VERIFIER/COMPANY_PIC menyetujui (ledger DISBURSEMENT + termin DISBURSED + termin berikut READY) atau meminta revisi (kembali READY_FOR_CLAIM).
- **Ledger immutable**: koreksi hanya via jurnal pembalik oleh SUPER_ADMIN. Saldo escrow per deal room dihitung dari seluruh jurnal (deposit − fee − disbursement ± reversal) sebelum pencairan disetujui.

### Modul 7 — ESG reporting & white-label widget
- Dashboard laporan (`/corporate/reports`): total tersalurkan, estimasi CO₂e, biaya/ton, jumlah proyek + tabel rincian per proyek.
- **Unduh CSV** berformat jurnal ledger (acuan POJK 51/GRI 305) dan **Cetak/Simpan PDF** via dialog cetak browser.
- **Widget embed**: perusahaan memilih proyek yang didanainya, mengatur warna & visibilitas anggaran → terbit API key + halaman publik `/embed/impact/[orgSlug]` (peta read-only) yang bisa di-`<iframe>` ke website perusahaan.

### RBAC & audit
4 role: `SUPER_ADMIN`, `COMMUNITY_ADMIN`, `COMPANY_PIC`, `FIELD_VERIFIER` — ditegakkan di server action (`requireRole`) dan di setiap query (filter `organizationId` milik actor). Perubahan penting tercatat di `AuditLog` (user, aksi, nilai lama/baru).

---

## 3. Skrip demo lomba (±8 menit)

1. **Landing** (`/`) — narasi masalah & solusi, klik *Explore / Partner*.
2. **Login sebagai komunitas** (`pesisir-banyuasin@…`) — lihat proposal FUNDED + progres 100%, termin 2 READY_FOR_CLAIM. **Buat draft baru** di Proposal Builder: preset poligon → tulis ringkasan kasar → **AI Polisher** → langkah 2 (estimasi karbon live berubah) → langkah 3 (tambah baris RAB, ADMIN >10% ditolak) → simpan → **Terbitkan**.
3. **Login sebagai perusahaan** (`nusantara-energi@…`) — mandat + situs Plaju; kartu rekomendasi menunjukkan proposal baru dengan % match & alasan. Klik **Request Pitch** → Deal Room: kirim pesan → Jadwalkan presentasi → Kirim term sheet → **Commit** (sebagian, mis. Rp200jt) — kembali ke dashboard: progres proposal naik (co-funding).
4. **Peta** (`/map`) — toggle Discovery/Live Impact, aktifkan layer banjir rob, klik poligon (muncul badge penyandang dana + foto), lalu radius search dari koordinat Plaju.
5. **Login verifier** — validasi bukti lapangan GPS yang pending; **login komunitas** ajukan pencairan termin dengan bukti terverifikasi → verifier/perusahaan menyetujui → cek ledger di Deal Room.
6. **Laporan ESG** — login perusahaan → `/corporate/reports`: unduh CSV, cetak PDF, simpan widget → buka `/embed/impact/nusantara-energi` (tampilan white-label untuk website klien).
7. **Admin** — `/admin/verifications`: setujui dokumen KYB pending (tier naik), lihat organisasi & buat reversal ledger sebagai bukti immutable audit trail.

---

## 4. Deploy: Supabase + Vercel

### 4.1 Supabase (database)
1. Buat project di [supabase.com](https://supabase.com), region **Southeast Asia (Singapore)**. Simpan database password-nya.
2. Klik **Connect**, lalu salin dua connection string (ganti `[YOUR-PASSWORD]`; password yang mengandung simbol harus di-URL-encode):
   - `DATABASE_URL` → **Transaction pooler** (port `6543`), tambahkan `?pgbouncer=true&connection_limit=1&sslmode=require`.
   - `DIRECT_URL` → **Session pooler** (port `5432`), tambahkan `?sslmode=require`. Jangan pakai "Direct connection": hanya IPv6.
3. Buat tabel dan isi data demo **sekali** dari komputer lokal:

```bash
export DATABASE_URL="<session pooler, port 5432>"
export DIRECT_URL="$DATABASE_URL"
npx prisma migrate deploy
npx prisma db seed
unset DATABASE_URL DIRECT_URL
```

### 4.2 Vercel (aplikasi)
1. **Add New → Project**, lalu import repository GitHub ini. Vercel otomatis memakai script `vercel-build` (generate, migrate, build).
2. Isi Environment Variables sebelum menekan Deploy:

| Variable | Nilai |
|---|---|
| `DATABASE_URL` | Transaction pooler (port 6543) |
| `DIRECT_URL` | Session pooler (port 5432) |
| `AUTH_SECRET` | hasil `openssl rand -base64 32` |
| `NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS` | `true` untuk tombol akun demo, `false` untuk menyembunyikan |

3. Deploy. Region fungsi sudah diset ke Singapore di `vercel.json`.

> Kata sandi akun demo tertulis di kode, termasuk super admin. Siapa pun yang tahu alamat situs bisa masuk dan mengubah data. Setelah penjurian, ganti kata sandinya atau hapus akun demo.

### 4.3 Keterbatasan prototipe (sampaikan apa adanya ke juri)
- **Unggahan** disimpan di database (maks. 4 MB per berkas). Cukup untuk prototipe; untuk skala besar pindahkan ke object storage.
- **Email** belum ada: undangan dan reset sandi memakai kata sandi sementara yang diteruskan manual.
- **Escrow & invoice** masih simulasi ledger (referensi `DEP-/FEE-/DIS-…`); integrasi payment gateway/VA + pajak menyusul pada fase scale.
- **AI Polisher** rule-based lokal (tanpa provider LLM) agar demo tidak bergantung API key; dapat diganti panggilan LLM dengan prompt yang sama.
- Reminder WhatsApp/email & background worker digantikan hitung-ulang matching sinkron (memadai untuk skala prototipe).
