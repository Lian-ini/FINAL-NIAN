import { Suspense } from "react";
import { Gate, ShellFallback } from "../components/shell/gate";

// Area ini membaca sesi (cookie), jadi tidak diprerender sebagai halaman instan.
export const instant = false;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <Gate area="verifikator">{children}</Gate>
    </Suspense>
  );
}
