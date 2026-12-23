import Link from "next/link";
import { notFound } from "next/navigation";

import { getDisease, getDiseaseMetadata, getSpecialtyName } from "@/app/libs/diseases";
import { serializeJsonLd } from "@/app/libs/jsonLd";
import LinkPendingBar from "@/app/ui/LinkPendingBar";
import PageTransition from "@/app/ui/PageTransition";
import DiagnosticsGrid from "@/app/ui/details/DiagnosticsGrid";
import DiseaseDetailView, {
  BackIcon,
  DiseaseDefinition,
  backButtonClassName,
} from "@/app/ui/details/DiseaseDetailView";
import PrescriptionCard from "@/app/ui/details/PrescriptionCard";

export const dynamic = "force-dynamic";

// Generate dynamic metadata for SEO
export async function generateMetadata({ params }) {
  const { id } = await params;
  return getDiseaseMetadata(id);
}

// Standalone disease page (direct visits, refreshes, shared links).
// Opening a disease from the list renders app/@detail/(.)diseases/[id] over the list instead.
export default async function DiseasePage({ params }) {
  const { id } = await params;

  const diseaseData = await getDisease(id);

  // If disease not found, show 404
  if (!diseaseData) {
    notFound();
  }

  const { Rx, disease, Dx } = diseaseData;

  // Validate required data
  if (!disease || !disease.name) {
    throw new Error("Données de maladie invalides");
  }

  const specialtyName = getSpecialtyName(disease);

  // Structured data for the disease page
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    "name": disease.name,
    "description": disease.definition || "Information médicale",
    "about": {
      "@type": "MedicalCondition",
      "name": disease.name,
      "description": disease.definition || "",
      "medicineSystem": "Médecine occidentale",
      "specialty": {
        "@type": "MedicalSpecialty",
        "name": Array.isArray(disease.specialty)
          ? disease.specialty.join(', ')
          : specialtyName,
      },
    },
  };

  return (
    <PageTransition>
      <div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
        />
        <DiseaseDetailView
          id={id}
          name={disease.name}
          specialty={specialtyName}
          backAction={
            <Link href="/diseases" className={backButtonClassName}>
              <BackIcon />
              RECHERCHE
              <LinkPendingBar />
            </Link>
          }
          definition={<DiseaseDefinition definition={disease.definition} />}
          diagnostics={<DiagnosticsGrid Dx={Dx} />}
          prescription={<PrescriptionCard id={id} Rx={Rx} specialty={specialtyName} />}
        />
      </div>
    </PageTransition>
  );
}
