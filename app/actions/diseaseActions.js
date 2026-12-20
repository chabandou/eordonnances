"use server";

import { listDiseases, DISEASES_PAGE_SIZE } from "@/app/libs/diseases";
import { searchQuerySchema, validateData } from "@/app/libs/validation/schemas";

export async function getDiseasesWithCountAction(q, currentPage, specialty) {
  const validation = validateData(searchQuerySchema, {
    q,
    specialty,
    page: currentPage,
  });

  if (!validation.success) {
    throw new Error("Paramètres de recherche invalides");
  }

  const { q: safeQ, specialty: safeSpecialty, page } = validation.data;

  try {
    const { diseases, total, hasMore } = await listDiseases({
      q: safeQ,
      specialty: safeSpecialty,
      page,
      pageSize: DISEASES_PAGE_SIZE,
    });
    return { diseases, count: total, hasMore };
  } catch (error) {
    console.error("Error fetching diseases in action:", error);
    throw new Error("Erreur lors de la récupération des maladies.");
  }
}
