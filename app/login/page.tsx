import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthLayout } from "../components/auth/auth-layout";
import { LoginScreen } from "../components/auth/login-screen";
import { Skeleton } from "../components/ui/states";

export const metadata: Metadata = {
  title: "Masuk | Jaga Lestari",
  description: "Masuk ke Jaga Lestari dengan email dan kata sandi.",
};

export default function LoginPage() {
  return (
    <AuthLayout>
      <Suspense fallback={<div className="grid gap-4"><Skeleton className="h-10 w-40" /><Skeleton className="h-14 w-full" /><Skeleton className="h-14 w-full" /><Skeleton className="h-14 w-full rounded-full" /></div>}>
        <LoginScreen />
      </Suspense>
    </AuthLayout>
  );
}
