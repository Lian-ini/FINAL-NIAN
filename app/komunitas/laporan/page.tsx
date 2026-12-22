import type { Metadata } from "next";
import { getCommunity } from "@/lib/data/accounts";
import { listActivities } from "@/lib/data/activities";
import { listCashbook } from "@/lib/data/finance";
import { ProgressReport } from "../../components/komunitas/progress-report";

export const metadata: Metadata = { title: "Laporan | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const { program } = await getCommunity();
  const [activities, cashbook] = await Promise.all([listActivities({ programIds: [program.id] }), listCashbook(program.id)]);
  return <ProgressReport program={program} activities={activities} cashbook={cashbook} />;
}
