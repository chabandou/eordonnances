import { notFound } from "next/navigation";
import { getDiseaseRx } from "@/app/libs/diseases";
import PrintForm from "../../../ui/details/PrintForm";

// Utility page for printing a prescription: not useful as a search result
export const metadata = {
  title: "Imprimer l’ordonnance",
  robots: { index: false, follow: false },
};

export default async function Print({ params }) {
  const { id } = await params;

  const rx = await getDiseaseRx(id);
  if (!rx) notFound();

  return <PrintForm Rx={rx} />;
}
