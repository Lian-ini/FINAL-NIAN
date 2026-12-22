import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLayout } from "../components/auth/auth-layout";
import { Onboarding } from "../components/auth/onboarding";
import { Skeleton } from "../components/ui/states";

export const metadata: Metadata = {
  title: "Daftar | Jaga Lestari",
  description: "Daftar sebagai komunitas, perusahaan, atau verifikator lapangan.",
};

export default function OnboardingPage() {
  return (
    <AuthLayout quote="Setiap aksi iklim layak didanai." who="Jaga Lestari">
      <Suspense fallback={<div className="grid gap-3" role="status" aria-label="Memuat"><Skeleton className="h-9 w-2/3" /><Skeleton className="h-20 w-full" /><Skeleton className="h-20 w-full" /><Skeleton className="h-20 w-full" /></div>}>
        <Onboarding />
      </Suspense>
    </AuthLayout>
  );
}
