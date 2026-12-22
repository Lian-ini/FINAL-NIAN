"use client";

import { ErrorState } from "../components/ui/states";

// Batas galat per area: pesan ramah + coba lagi, tanpa membuang navigasi.
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="py-10">
      <ErrorState onRetry={reset} text="Halaman ini gagal dimuat. Periksa sinyal internet Anda, lalu coba lagi." />
    </div>
  );
}
