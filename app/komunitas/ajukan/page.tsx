import type { Metadata } from "next";
import { getCommunity } from "@/lib/data/accounts";
import { ProposalWizard } from "../../components/komunitas/proposal-wizard";

export const metadata: Metadata = { title: "Ajukan Pendanaan | Jaga Lestari" };

export const instant = false;

export default async function Page() {
  const { program } = await getCommunity();
  return (
    <ProposalWizard
      location={[program.village, program.regency].filter(Boolean).join(", ")}
      village={program.village || ""}
      regency={program.regency || ""}
      province={program.province || ""}
      latitude={program.id ? program.lat : null}
      longitude={program.id ? program.lng : null}
    />
  );
}
