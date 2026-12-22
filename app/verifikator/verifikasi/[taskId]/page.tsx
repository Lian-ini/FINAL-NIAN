import { Suspense } from "react";
import { SkeletonDetail } from "../../../components/ui/states";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTask, getVerifierProfile, listTaskIds, listTasks } from "@/lib/data/verification";
import { connection } from "next/server";
import { getPlatformRules } from "@/lib/settings";
import { VerifyFlow } from "../../../components/verifikator/verify-flow";

export const metadata: Metadata = { title: "Verifikasi lapangan | Jaga Lestari" };

export async function generateStaticParams() {
  return (await listTaskIds()).map((taskId) => ({ taskId }));
}

export const instant = false;

export default function Page({ params }: { params: Promise<{ taskId: string }> }) {
  return (
    <Suspense fallback={<SkeletonDetail />}>
      <Inner params={params} />
    </Suspense>
  );
}

async function Inner({ params }: { params: Promise<{ taskId: string }> }) {
  const { taskId } = await params;
  await connection();
  const rules = await getPlatformRules();
  const task = await getTask(taskId);
  if (!task) notFound();
  const [verifier, tasks] = await Promise.all([getVerifierProfile(), listTasks()]);
  const next = tasks.find((t) => t.id !== task.id && t.status !== "selesai");
  // key: state alur di-reset saat pindah ke tugas berikutnya
  return <VerifyFlow rules={rules} key={task.id} task={task} verifier={verifier.name} nextTaskId={next?.id} />;
}
