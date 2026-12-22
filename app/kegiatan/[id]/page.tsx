import { ActivityDetailRoute, activityMetadata, activityStaticParams } from "@/app/components/domain/activity-page";

export const generateStaticParams = activityStaticParams;
export const generateMetadata = activityMetadata;

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto max-w-[1240px] px-5 py-6 sm:px-8 sm:py-10">
      <ActivityDetailRoute params={params} backHref="/kegiatan" backLabel="Semua kegiatan" />
    </main>
  );
}
