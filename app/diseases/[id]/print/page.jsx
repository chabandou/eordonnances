import { connectToMongoDB } from "@/app/libs/mongodb";
import Disease from "@/models/diseaseModel";
import { notFound } from "next/navigation";
import PrintForm from "../../../ui/details/PrintForm";

// Utility page for printing a prescription: not useful as a search result
export const metadata = {
  title: "Imprimer l’ordonnance",
  robots: { index: false, follow: false },
};

export default async function Print({ params }) {
  const { id } = await params;

  // Invalid ids would otherwise make findById throw a CastError (500 instead of 404)
  if (!/^[0-9a-fA-F]{24}$/.test(id)) notFound();

  await connectToMongoDB("get1Disease");
  const foundRx = await Disease.findById(id, "Rx").lean();
  if (!foundRx) notFound();

  return <PrintForm Rx={JSON.parse(JSON.stringify(foundRx.Rx ?? []))} />;
}
