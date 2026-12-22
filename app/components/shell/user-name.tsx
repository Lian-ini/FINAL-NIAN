"use client";

import { useShellUser } from "./dashboard-shell";

/** Nama pengguna yang sedang masuk (untuk sapaan di halaman server). */
export function UserName({ fallback = "" }: { fallback?: string }) {
  return <>{useShellUser()?.name ?? fallback}</>;
}

/** Nama organisasi pengguna yang sedang masuk. */
export function UserOrg({ fallback = "" }: { fallback?: string }) {
  return <>{useShellUser()?.org ?? fallback}</>;
}
