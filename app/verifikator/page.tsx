import type { Metadata } from "next";
import { getVerifierProfile, listTasks } from "@/lib/data/verification";
import { TaskList } from "../components/verifikator/tasks";

export const metadata: Metadata = { title: "Tugas | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const [tasks, verifier] = await Promise.all([listTasks(), getVerifierProfile()]);
  return <TaskList tasks={tasks} verifier={verifier} />;
}
