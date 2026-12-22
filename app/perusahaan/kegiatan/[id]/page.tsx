import { ActivityDetailRoute, activityMetadata, activityStaticParams } from "@/app/components/domain/activity-page";

export const generateStaticParams = activityStaticParams;
export const generateMetadata = activityMetadata;

export const instant = false;

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return <ActivityDetailRoute params={params} backHref="/perusahaan/kegiatan" backLabel="Kegiatan Lapangan" />;
}
