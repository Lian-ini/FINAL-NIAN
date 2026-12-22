import { listActivities, listFeed } from "@/lib/data/activities";
import { listPrograms } from "@/lib/data/programs";
import { ActivitySection } from "./activity-explorer";

/** Section landing "Kegiatan di lapangan": ambil data di server, interaksi di klien. */
export async function LandingActivities() {
  const [programs, activities, feed] = await Promise.all([listPrograms(), listActivities(), listFeed()]);
  return <ActivitySection programs={programs} activities={activities} feed={feed} />;
}
