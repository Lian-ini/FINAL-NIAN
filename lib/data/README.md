# lib/data: lapisan akses data (repository)

Satu-satunya tempat yang tahu **dari mana** data berasal. UI hanya memanggil fungsi di sini.

```
lib/domain/   tipe, label, aturan bisnis murni   (aman untuk klien & server)
lib/data/     fungsi async per domain            (dipanggil dari Server Component / Server Action)
lib/demo/     fixture data contoh                (hanya boleh diimpor oleh lib/data)
```

- Semua fungsi `async` dan mengembalikan bentuk `…View` yang relasinya sudah digabung,
  jadi mengganti fixture dengan Prisma cukup mengubah isi fungsi tanpa menyentuh komponen.
- Komponen klien menerima data lewat props dari halaman server, tidak mengimpor data sendiri.
  ESLint (`no-restricted-imports`) menolak impor `@/lib/demo/*` di luar `lib/data`.
- Saat pindah ke Prisma: tambahkan `"use cache"` + `cacheTag` untuk data publik, dan
  filter per `organizationId` dari sesi untuk data milik organisasi.
