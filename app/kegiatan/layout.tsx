import { LandingNav } from "../components/landing/nav";

export default function KegiatanLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="landing min-h-screen bg-white">
      <LandingNav />
      {children}
    </div>
  );
}
