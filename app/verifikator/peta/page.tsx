import type { Metadata } from "next";
import { getVerifierProfile, listTasks } from "@/lib/data/verification";
import { RouteMap } from "../../components/verifikator/route-map";

export const metadata: Metadata = { title: "Peta | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const [tasks, verifier] = await Promise.all([listTasks(), getVerifierProfile()]);
  return <RouteMap tasks={tasks} verifier={verifier} />;
}
