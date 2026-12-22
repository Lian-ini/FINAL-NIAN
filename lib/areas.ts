import type { Role } from "@prisma/client";

/** Area dashboard di aplikasi. Satu area untuk tiap peran akun. */
export type Area = "perusahaan" | "komunitas" | "verifikator" | "admin";

export const AREA_HOME: Record<Area, string> = {
  perusahaan: "/perusahaan",
  komunitas: "/komunitas",
  verifikator: "/verifikator",
  admin: "/admin",
};

/** Peran akun (database) → area dashboard tujuan setelah masuk. */
export const ROLE_AREA: Record<Role, Area> = {
  COMPANY_PIC: "perusahaan",
  COMMUNITY_ADMIN: "komunitas",
  FIELD_VERIFIER: "verifikator",
  SUPER_ADMIN: "admin",
};

/** Siapa boleh membuka area mana. Super admin boleh membuka semua (untuk membantu pengguna). */
export const AREA_ROLES: Record<Area, Role[]> = {
  perusahaan: ["COMPANY_PIC", "SUPER_ADMIN"],
  komunitas: ["COMMUNITY_ADMIN", "SUPER_ADMIN"],
  verifikator: ["FIELD_VERIFIER", "SUPER_ADMIN"],
  admin: ["SUPER_ADMIN"],
};

export const homeForRole = (role: Role) => AREA_HOME[ROLE_AREA[role]];
