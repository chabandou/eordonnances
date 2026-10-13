import { cache } from "react";
import { connectToMongoDB } from "@/app/libs/mongodb";
import { sharedOpenGraph } from "@/app/libs/seo";
import { getSpecialtyName } from "@/app/libs/specialtyName";
import Disease from "@/models/diseaseModel";

const OBJECT_ID = /^[0-9a-fA-F]{24}$/;

export function isValidDiseaseId(id) {
  return typeof id === "string" && OBJECT_ID.test(id);
}

export { getSpecialtyName };

// Full disease record as a plain object, or null if it doesn't exist.
// cache() dedupes the metadata + page calls within one request.
export const getDisease = cache(async (id) => {
  if (!isValidDiseaseId(id)) return null;

  try {
    await connectToMongoDB("get1Disease");
    const foundDisease = await Disease.findById(id).lean();
    if (!foundDisease) return null;
    return JSON.parse(JSON.stringify(foundDisease));
  } catch (error) {
    console.error(`Error fetching disease ${id}:`, error);
    if (error.name === "CastError") return null;
    throw new Error(`Impossible de charger la maladie: ${error.message}`);
  }
});

export async function getDiseaseMetadata(id) {
  try {
    const found = await getDisease(id);
    if (!found?.disease) {
      return {
        title: "Maladie introuvable",
        description: "La maladie demandée n’existe pas.",
      };
    }

    const diseaseName = found.disease.name || "Maladie";
    const specialty = getSpecialtyName(found.disease);
    const definition = found.disease.definition || "";

    return {
      title: `${diseaseName} - Traitement et Ordonnance`,
      description:
        definition.substring(0, 160) ||
        `Consultez le traitement et l'ordonnance médicale pour ${diseaseName}. Guide médical complet avec médicaments recommandés.`,
      keywords: [
        diseaseName,
        `traitement ${diseaseName}`,
        `ordonnance ${diseaseName}`,
        specialty,
        "médicaments",
        "prescription médicale",
      ],
      openGraph: {
        ...sharedOpenGraph,
        title: `${diseaseName} - Traitement et Ordonnance`,
        description:
          definition.substring(0, 200) || `Guide de traitement pour ${diseaseName}`,
        url: `/diseases/${id}`,
        type: "article",
      },
      alternates: {
        canonical: `/diseases/${id}`,
      },
    };
  } catch (error) {
    console.error("Error generating metadata:", error);
    return {
      title: "Maladie",
      description: "Informations sur la maladie",
    };
  }
}
