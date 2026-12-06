import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "EcoGrant AI | IDN Fest 2026",
  description: "Platform CSR Climate Matching berbasis AI",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={`${jakarta.className} bg-[#030917] text-slate-100 min-h-screen`} style={{ backgroundColor: "#030917" }}>
        {children}
      </body>
    </html>
  );
}
