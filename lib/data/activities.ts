/** Repository kegiatan lapangan (FieldUpdate) dari Postgres. */
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "../prisma";
import type { ActivityView, FeedItem } from "../domain/types";
import { CATEGORY_SECTOR, DATA_TAG, activitySelect, programInclude, toActivity, toProgram } from "./db";

const select = { ...activitySelect, proposal: { include: programInclude } } as const;
type Row = Awaited<ReturnType<typeof queryRows>>[number];
const queryRows = (where: object, take?: number) => prisma.fieldUpdate.findMany({ where, select, orderBy: { capturedAt: "desc" }, take });
const toView = (r: Row): ActivityView => ({ ...toActivity(r), program: toProgram(r.proposal) });

export type ActivityFilter = { programIds?: string[] };

export async function listActivities(filter: ActivityFilter = {}): Promise<ActivityView[]> {
  "use cache";
  cacheTag(DATA_TAG);
  cacheLife("minutes");
  const rows = await queryRows(filter.programIds ? { proposalId: { in: filter.programIds } } : {});
  return rows.map(toView);
}

export async function getActivity(id: string): Promise<ActivityView | null> {
  "use cache";
  cacheTag(DATA_TAG);
  const r = await prisma.fieldUpdate.findUnique({ where: { id }, select });
  return r ? toView(r) : null;
}

export async function listActivityIds(): Promise<string[]> {
  "use cache";
  cacheTag(DATA_TAG);
  return (await prisma.fieldUpdate.findMany({ select: { id: true }, orderBy: { capturedAt: "desc" }, take: 50 })).map((r) => r.id);
}

/** Feed gabungan laporan, verifikasi, dan pencairan, terbaru dulu. */
export async function listFeed(): Promise<FeedItem[]> {
  "use cache";
  cacheTag(DATA_TAG);
  cacheLife("minutes");
  const [reports, releases] = await Promise.all([
    queryRows({}, 20),
    prisma.proposalMilestone.findMany({ where: { status: "DISBURSED", releasedAt: { not: null } }, orderBy: { releasedAt: "desc" }, take: 6, include: { proposal: { select: { id: true, climateCategory: true, organization: { select: { name: true } }, dealRooms: { where: { status: "COMMITTED" }, select: { company: { select: { name: true } } }, take: 1 }, fieldUpdates: { select: { id: true }, take: 1, orderBy: { capturedAt: "desc" } } } } } }),
  ]);
  const items: FeedItem[] = [
    ...reports.map((r): FeedItem => {
      const a = toView(r);
      return { id: a.id, text: a.title, at: a.at, kind: a.type === "Verifikasi" || a.verifier ? "verif" : "lapor", href: `/kegiatan/${a.id}`, sector: a.program.sector, status: a.status === "terverifikasi" ? "Terverifikasi" : undefined };
    }),
    ...releases.filter((m) => m.proposal.fieldUpdates[0]).map((m): FeedItem => ({
      id: `dana-${m.id}`,
      text: `${m.proposal.dealRooms[0]?.company.name ?? "Pendana"} mencairkan termin ${m.sequenceNumber} untuk ${m.proposal.organization.name}`,
      at: m.releasedAt!.toISOString(),
      kind: "dana",
      href: `/kegiatan/${m.proposal.fieldUpdates[0]!.id}`,
      sector: CATEGORY_SECTOR[m.proposal.climateCategory],
    })),
  ];
  return items.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}
