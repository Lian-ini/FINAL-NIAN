import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://ecogrant.ai"),
  title: "EcoGrant AI — Climate Impact Funding Platform",
  description: "Connecting grassroots environmental initiatives with corporate CSR funding through AI-powered assessment, matching, and transparent impact monitoring.",
  keywords: ["climate funding", "CSR Indonesia", "environmental projects", "climate technology", "EcoGrant AI"],
  alternates: { canonical: "/" },
  openGraph: {
    title: "EcoGrant AI — Climate Impact Funding Platform",
    description: "Connecting grassroots environmental initiatives with corporate CSR funding through transparent, AI-powered infrastructure.",
    type: "website",
    locale: "en_ID",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${jakarta.className} min-h-screen antialiased`}>
        {children}
      </body>
    </html>
  );
}
