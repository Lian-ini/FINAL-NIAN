import type { Metadata } from "next";
import { getCommunity } from "@/lib/data/accounts";
import { listCashbook } from "@/lib/data/finance";
import { MoneyTimeline } from "../../components/komunitas/money";

export const metadata: Metadata = { title: "Dana | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const { program } = await getCommunity();
  const cashbook = await listCashbook(program.id);
  return (
    <>
      <h1 className="mb-4 font-display text-3xl font-bold tracking-[-.03em] text-deep">Dana</h1>
      <MoneyTimeline items={cashbook} />
    </>
  );
}
