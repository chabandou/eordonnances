import { getDisease, getDiseaseMetadata, isValidDiseaseId } from "@/app/libs/diseases";
import { notFound } from "next/navigation";
import DiseaseDetailOverlay from "@/app/ui/details/DiseaseDetailOverlay";

export async function generateMetadata({ params }) {
  const { id } = await params;
  return getDiseaseMetadata(id);
}

// Disease opened from the list (client-side navigation to /diseases/[id]).
// The data promise is passed down unresolved so the overlay (and its shared-element
// transition) renders right away while the record streams in.
export default async function InterceptedDiseasePage({ params }) {
  const { id } = await params;
  if (!isValidDiseaseId(id)) notFound();

  return <DiseaseDetailOverlay id={id} diseasePromise={getDisease(id)} />;
}
