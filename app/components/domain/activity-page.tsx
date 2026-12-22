import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getActivity, listActivityIds } from "@/lib/data/activities";
import { ActivityDetail } from "./activity-detail";
import { SkeletonDetail } from "../ui/states";

/**
 * Halaman "Detail Kegiatan" bersama untuk publik, perusahaan, dan komunitas.
 * Tiap route cukup mengekspor fungsi-fungsi ini dengan tautan kembali yang sesuai.
 */
type Params = { params: Promise<{ id: string }> };

export async function activityStaticParams() {
  return (await listActivityIds()).map((id) => ({ id }));
}

export async function activityMetadata({ params }: Params): Promise<Metadata> {
  const a = await getActivity((await params).id);
  return { title: a ? `${a.title} | Jaga Lestari` : "Kegiatan tidak ditemukan" };
}

export function ActivityDetailRoute({ params, backHref, backLabel }: Params & { backHref: string; backLabel: string }) {
  return (
    <Suspense fallback={<SkeletonDetail />}>
      <Detail params={params} backHref={backHref} backLabel={backLabel} />
    </Suspense>
  );
}

async function Detail({ params, backHref, backLabel }: Params & { backHref: string; backLabel: string }) {
  const a = await getActivity((await params).id);
  if (!a) notFound();
  return <ActivityDetail activity={a} backHref={backHref} backLabel={backLabel} />;
}
