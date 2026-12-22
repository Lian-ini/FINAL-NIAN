/** Indeks pencarian global (⌘K) per area. */
import type { Area } from "../areas";
import type { SearchEntry } from "../domain/types";
import { listActivities } from "./activities";
import { listPrograms } from "./programs";

const ACTIVITY_BASE: Record<Area, string> = { perusahaan: "/perusahaan/kegiatan", komunitas: "/komunitas/kegiatan", verifikator: "/kegiatan", admin: "/kegiatan" };

export async function searchIndex(area: Area, orgId: string | null): Promise<SearchEntry[]> {
  const programs = area === "admin" ? await listPrograms() : area === "perusahaan" && orgId ? await listPrograms({ funderOrgId: orgId }) : [];
  const activities = await listActivities(area === "perusahaan" ? { programIds: programs.map((p) => p.id) } : {});
  return [
    ...programs.map((p): SearchEntry => ({ id: p.id, label: p.title, hint: `${p.community} · ${p.regency}`, href: area === "admin" ? `/admin/program?q=${p.id}` : `/perusahaan/portofolio/${p.id}`, group: "Program" })),
    ...activities.slice(0, 40).map((a): SearchEntry => ({ id: a.id, label: a.title, hint: "Kegiatan", href: `${ACTIVITY_BASE[area]}/${a.id}`, group: "Kegiatan" })),
  ];
}
