import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "./components/ui/providers";

// Font dipasang sebagai variabel CSS di <html> supaya token --font-display / --font-body di globals.css
// berlaku di seluruh aplikasi (landing, auth, dan semua dashboard).
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://jagalestari.id"),
  title: "Jaga Lestari — Pendanaan iklim yang transparan dan terukur",
  description: "Menghubungkan inisiatif lingkungan akar rumput dengan pendanaan CSR melalui pencocokan AI, verifikasi lapangan, dan pelaporan dampak yang transparan.",
  keywords: ["pendanaan iklim", "CSR Indonesia", "proyek lingkungan", "mangrove", "Jaga Lestari"],
  alternates: { canonical: "/" },
  openGraph: {
    title: "Jaga Lestari — Pendanaan iklim yang transparan dan terukur",
    description: "Dana CSR yang sampai ke kampung penanam mangrove.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${grotesk.variable} ${inter.variable}`}>
      <body className="min-h-screen font-body text-deep antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
