/**
 * Panduan singkat per halaman ("Cara pakai halaman ini").
 * Ditulis untuk orang awam: kalimat pendek, tanpa istilah teknis, langkah bernomor.
 * Kunci = href menu (lihat nav-config.ts). Halaman detail memakai panduan menu induknya.
 */
export type Guide = { what: string; steps: string[]; tip?: string };

export const GUIDES: Record<string, Guide> = {
  /* ── Perusahaan ── */
  "/perusahaan": {
    what: "Halaman pertama setelah masuk. Di sini terlihat berapa dana yang sudah Anda berikan, ke mana saja, dan apa yang perlu Anda kerjakan.",
    steps: ["Baca kotak hijau “Ringkasan AI” untuk kabar minggu ini.", "Kerjakan daftar “Butuh tindakan” dari atas ke bawah. Klik satu baris untuk membukanya.", "Lihat peta untuk mengetahui lokasi program. Klik titik untuk detailnya."],
    tip: "Angka di kartu bertanda “Ilustrasi” adalah data contoh.",
  },
  "/perusahaan/portofolio": {
    what: "Daftar semua program yang Anda danai, lengkap dengan progres dan sisa dana.",
    steps: ["Pakai saringan Sektor, Wilayah, atau Status untuk mencari program.", "Pilih tampilan Kartu (bergambar) atau Tabel (ringkas).", "Klik satu program untuk melihat tahapan, foto bukti, laporan verifikator, dan diskusi."],
    tip: "Program berwarna oranye artinya “Perlu perhatian”, misalnya laporan terlambat.",
  },
  "/perusahaan/temukan": {
    what: "AI mencarikan komunitas yang cocok dengan fokus CSR, wilayah, dan anggaran Anda.",
    steps: ["Lihat angka “% cocok”. Makin tinggi, makin sesuai.", "Baca “Kenapa cocok” untuk alasannya.", "Tekan “Simpan” untuk dipertimbangkan nanti, atau “Danai” untuk mengirim komitmen dana."],
    tip: "Dana tidak langsung dikirim. Uang disimpan dulu (escrow) dan cair bertahap setelah lapangan diperiksa.",
  },
  "/perusahaan/pencairan": {
    what: "Tempat menyetujui pembayaran ke komunitas. Pembayaran hanya bisa dilakukan setelah petugas memeriksa lokasi.",
    steps: ["Buka tab “Siap dicairkan”.", "Tekan “Tinjau & cairkan”, lalu periksa nominal, penerima, dan foto bukti.", "Centang kotak persetujuan, lalu tekan “Cairkan”."],
    tip: "Baris bergembok artinya masih menunggu pemeriksaan petugas, jadi belum bisa dicairkan.",
  },
  "/perusahaan/kegiatan": {
    what: "Semua laporan kegiatan dari lokasi program Anda: foto, jumlah bibit, dan status pemeriksaan.",
    steps: ["Saring berdasarkan sektor, provinsi, status, atau tanggal.", "Klik titik di peta atau kartu di daftar.", "Buka detail untuk melihat foto, lokasi GPS, dan jejak audit lengkap."],
  },
  "/perusahaan/laporan": {
    what: "Membuat laporan dampak (ESG) secara otomatis untuk direksi, auditor, atau laporan keberlanjutan.",
    steps: ["Pilih periode laporan.", "Centang program yang mau dimasukkan.", "Pilih kerangka (misalnya GRI atau SDGs). Pratinjau di kanan berubah langsung.", "Tekan “Ekspor PDF” atau “Ekspor Excel”."],
    tip: "Kerangka hanya mengatur format laporan, bukan sertifikasi.",
  },
  "/perusahaan/tim": {
    what: "Atur siapa saja dari perusahaan Anda yang boleh memakai aplikasi ini.",
    steps: ["Tekan “Undang anggota” dan isi email kantornya.", "Pilih peran: Admin (mengatur semua), Approver (boleh mencairkan dana), atau Viewer (hanya melihat).", "Ubah peran kapan saja dari daftar."],
  },
  "/perusahaan/pengaturan": {
    what: "Data perusahaan dan preferensi yang dipakai AI untuk mencarikan program.",
    steps: ["Periksa nama perusahaan dan anggaran tahunan.", "Pilih sektor fokus CSR Anda.", "Atur notifikasi, lalu tekan “Simpan perubahan”."],
  },

  /* ── Komunitas ── */
  "/komunitas": {
    what: "Halaman utama kelompok Anda. Lihat seberapa jauh program berjalan dan apa langkah berikutnya.",
    steps: ["Baca kotak hijau: persen selesai dan langkah berikutnya.", "Lihat kartu Dana: uang yang sudah diterima dan sisanya.", "Tekan tombol hijau “Lapor kegiatan” setiap selesai bekerja di lapangan."],
    tip: "Tidak ada sinyal? Tetap bisa melapor. Laporan terkirim sendiri saat ada sinyal.",
  },
  "/komunitas/lapor": {
    what: "Melaporkan kegiatan yang baru dikerjakan. Hanya 5 langkah pendek.",
    steps: ["Pilih jenis kegiatan, misalnya Penanaman.", "Ambil foto. Lokasi dan waktu tercatat sendiri.", "Isi jumlahnya dengan tombol − dan +.", "Tambahkan pesan suara atau tulisan (boleh dilewati).", "Periksa, lalu tekan “Kirim laporan”."],
    tip: "Isian tersimpan otomatis. Kalau aplikasi tertutup, lanjutkan saja nanti.",
  },
  "/komunitas/kegiatan": {
    what: "Semua laporan yang sudah Anda kirim, diurutkan per tanggal.",
    steps: ["Lihat label status: Sedang ditinjau, Terverifikasi, atau Perlu perbaikan.", "Tekan satu laporan untuk melihat detail dan catatan petugas."],
    tip: "“Perlu perbaikan” berarti ada yang harus dibenahi. Baca catatannya, lalu laporkan ulang.",
  },
  "/komunitas/dana": {
    what: "Catatan uang kelompok: yang diterima dari pendana dan yang sudah dipakai.",
    steps: ["Lihat sisa dana di kotak hijau.", "Untuk pengeluaran yang belum ada kwitansinya, tekan “Foto kwitansi”.", "Foto nota atau kwitansinya, lalu simpan."],
    tip: "Kwitansi yang lengkap membuat pencairan berikutnya lebih cepat.",
  },
  "/komunitas/ajukan": {
    what: "Minta dana untuk kegiatan baru. Jawab pertanyaan sederhana, AI menuliskan proposalnya.",
    steps: ["Pilih masalah di desa Anda dan ceritakan singkat.", "Pilih jenis kegiatan.", "Isi target dan jumlah warga yang ikut.", "Isi dana yang dibutuhkan.", "Periksa draf dari AI, ubah bila perlu, lalu kirim."],
    tip: "Boleh pakai bahasa sehari-hari. AI merapikannya.",
  },
  "/komunitas/jadwal": {
    what: "Kapan petugas pemeriksa (verifikator) datang ke lokasi Anda.",
    steps: ["Catat tanggal dan jamnya.", "Siapkan yang ada di daftar “Yang perlu disiapkan”.", "Ada pertanyaan? Tekan “Tanya lewat WhatsApp”."],
  },
  "/komunitas/laporan": {
    what: "Laporan perkembangan yang dibuat otomatis dari laporan kegiatan Anda.",
    steps: ["Periksa isinya.", "Tekan “Bagikan lewat WhatsApp” untuk mengirim ke pendana, atau “Simpan sebagai PDF”."],
  },
  "/komunitas/profil": {
    what: "Data kelompok Anda, pengaturan tampilan, dan bantuan.",
    steps: ["Huruf terlalu kecil? Tekan “Perbesar huruf”.", "Butuh bantuan? Tekan “Bantuan lewat WhatsApp”."],
  },

  /* ── Verifikator ── */
  "/verifikator": {
    what: "Daftar lokasi yang harus Anda periksa hari ini.",
    steps: ["Urutkan berdasarkan “Terdekat” atau “Tenggat terdekat”.", "Tekan “Mulai Navigasi” untuk membuka Google Maps.", "Sampai di lokasi, tekan “Verifikasi”."],
    tip: "Label merah “Prioritas tinggi” dikerjakan lebih dulu.",
  },
  "/verifikator/peta": {
    what: "Semua lokasi tugas di peta, dengan urutan rute yang paling hemat.",
    steps: ["Ikuti nomor urut 1, 2, 3 di daftar.", "Tekan “Buka rute di Google Maps” untuk navigasi."],
  },
  "/verifikator/verifikasi": {
    what: "Pemeriksaan di lokasi, satu langkah per layar. Draf tersimpan otomatis.",
    steps: ["Check-in GPS: harus dalam radius 500 m dari titik program.", "Jawab daftar periksa: Ya / Sebagian / Tidak.", "Ambil foto dari 4 sudut wajib.", "Hitung jumlah di lapangan. Selisih lebih dari 10% ditandai otomatis.", "Minta ketua kelompok tanda tangan.", "Pilih hasil, lalu kirim."],
    tip: "Memilih “Perlu Perbaikan” atau “Ditolak” wajib disertai alasan yang jelas.",
  },
  "/verifikator/riwayat": {
    what: "Pemeriksaan yang sudah selesai dan ringkasan kinerja Anda bulan ini.",
    steps: ["Lihat jumlah kunjungan, rata-rata waktu, dan tingkat lolos.", "Gulir ke bawah untuk daftar lengkapnya."],
  },
  "/verifikator/profil": {
    what: "Data Anda sebagai verifikator, pengaturan tampilan, dan bantuan.",
    steps: ["Periksa wilayah kerja dan keahlian Anda.", "Butuh bantuan? Tekan “Bantuan lewat WhatsApp”."],
  },

  /* ── Super admin ── */
  "/admin": {
    what: "Pusat kendali platform. Lihat kesehatan platform dan pekerjaan admin yang menunggu.",
    steps: ["Kerjakan “Tugas admin hari ini” dari atas.", "Pantau angka di kartu, misalnya dokumen yang menunggu diperiksa.", "Lihat “Aktivitas terbaru” untuk tahu apa yang baru terjadi."],
    tip: "Super admin bisa membuka dashboard peran lain lewat menu akun (pojok kanan atas) untuk membantu pengguna.",
  },
  "/admin/organisasi": {
    what: "Semua perusahaan dan komunitas yang terdaftar.",
    steps: ["Pakai tab untuk melihat yang “Menunggu persetujuan”.", "Tekan “Setujui” bila data dan dokumennya lengkap.", "Tekan “Tangguhkan” untuk menghentikan sementara akun bermasalah. Wajib isi alasan."],
    tip: "Setiap persetujuan dan penangguhan tercatat di Log Audit.",
  },
  "/admin/pengguna": {
    what: "Semua akun orang di platform beserta perannya.",
    steps: ["Cari nama atau email.", "Ubah peran bila perlu.", "Tekan “Undang pengguna” untuk menambah verifikator atau admin baru."],
  },
  "/admin/verifications": {
    what: "Dokumen legal (KYB/KYC) yang diunggah organisasi. Halaman ini memakai data asli dari database.",
    steps: ["Buka dokumen untuk diperiksa.", "Setujui bila sah, tolak bila tidak sesuai.", "Atur tingkat verifikasi organisasi di panel di bawahnya."],
  },
  "/admin/program": {
    what: "Semua program di platform dari semua perusahaan.",
    steps: ["Saring berdasarkan status, misalnya “Perlu perhatian”.", "Klik nama program untuk melihat detailnya."],
  },
  "/admin/penugasan": {
    what: "Kirim verifikator ke lokasi yang laporannya perlu diperiksa.",
    steps: ["Lihat daftar “Belum ditugaskan”.", "Pilih verifikator. Yang terdekat dan sesuai keahlian ditandai “Disarankan”.", "Tekan “Tugaskan”. Verifikator langsung menerima tugasnya."],
  },
  "/admin/dana": {
    what: "Ke mana uang berada: masuk dari perusahaan, ditahan di escrow, dan dicairkan ke komunitas.",
    steps: ["Lihat total di kartu atas.", "Periksa tabel pencairan. Pencairan yang tertahan lama perlu ditindaklanjuti."],
    tip: "Escrow artinya uang dititipkan dulu dan baru diberikan setelah kegiatan terbukti.",
  },
  "/admin/audit": {
    what: "Catatan semua tindakan penting di platform. Catatan tidak bisa diubah atau dihapus.",
    steps: ["Saring berdasarkan jenis tindakan.", "Cari nama orang atau program.", "Tekan “Unduh CSV” untuk diserahkan ke auditor."],
  },
  "/admin/panduan": {
    what: "Penjelasan cara kerja platform untuk setiap peran. Bagikan ke pengguna yang bingung.",
    steps: ["Pilih peran.", "Bacakan atau kirimkan langkah-langkahnya ke pengguna."],
  },
  "/admin/pengaturan": {
    what: "Aturan yang berlaku untuk seluruh platform.",
    steps: ["Ubah nilai yang diperlukan, misalnya radius check-in atau batas selisih hitungan.", "Tekan “Simpan perubahan”. Perubahan tercatat di Log Audit."],
    tip: "Ubah dengan hati-hati: aturan ini berlaku untuk semua pengguna.",
  },
};
