import { cache } from "react";
import { unstable_cache } from "next/cache";
import { connectToMongoDB } from "@/app/libs/mongodb";
import { FR_COLLATION } from "@/app/libs/collation";
import { accentInsensitivePattern } from "@/app/libs/regex";
import { sharedOpenGraph } from "@/app/libs/seo";
import { countMeds } from "@/app/libs/rx";
import { canonicalSpecialty, SPECIALTY_NAMES } from "@/app/libs/specialties";
import { getSpecialtyName } from "@/app/libs/specialtyName";
import Disease from "@/models/diseaseModel";

const OBJECT_ID = /^[0-9a-fA-F]{24}$/;
export const DISEASES_PAGE_SIZE = 20;

export function isValidDiseaseId(id) {
  return typeof id === "string" && OBJECT_ID.test(id);
}

export { getSpecialtyName };

const LIST_PROJECTION = { DDx: 0, Dx: 0 };
const DISEASE_CACHE_OPTIONS = { tags: ["diseases"], revalidate: 3600 };

// One page of the disease list plus the total matching the same filters.
async function loadDiseases(q, canonicalSpecialtyFilter, safePage, pageSize) {
  const offset = (safePage - 1) * pageSize;

  const matchQuery = {};
  // q is already trimmed and capped at 200 by searchQuerySchema; escaping is all it needs.
  if (q) matchQuery["disease.name"] = { $regex: accentInsensitivePattern(q), $options: "i" };
  // Exact match; an unknown specialty means no filter. MongoDB also matches array elements.
  if (canonicalSpecialtyFilter) matchQuery["disease.specialty"] = canonicalSpecialtyFilter;

  await connectToMongoDB("listDiseases");
  const result = await Disease.aggregate([
    { $match: matchQuery },
    {
      $facet: {
        metadata: [{ $count: "total" }],
        data: [
          { $project: LIST_PROJECTION },
          { $sort: { "disease.name": 1, _id: 1 } },
          { $skip: offset },
          { $limit: pageSize },
        ],
      },
    },
  ]).collation(FR_COLLATION);

  const total = result[0]?.metadata[0]?.total || 0;
  // The cards only need how many medications there are, so Rx itself isn't sent to the browser.
  const rows = (result[0]?.data || []).map(({ Rx, ...disease }) => ({ ...disease, medCount: countMeds(Rx) }));
  const diseases = JSON.parse(JSON.stringify(rows));

  return { diseases, total, hasMore: offset + diseases.length < total };
}

const cachedListDiseases = unstable_cache(loadDiseases, ["listDiseases"], DISEASE_CACHE_OPTIONS);

export async function listDiseases({ q = "", specialty = "", page = 1, pageSize = DISEASES_PAGE_SIZE } = {}) {
  const canonicalSpecialtyFilter = canonicalSpecialty(specialty);
  const safePage = Number.isInteger(page) && page > 0 ? page : 1;
  // Free-text searches are not cached: every distinct string would leave its own entry.
  const load = q ? loadDiseases : cachedListDiseases;
  return load(q, canonicalSpecialtyFilter, safePage, pageSize);
}

async function loadSitemapData() {
  await connectToMongoDB("generateSitemap");
  const [diseases, specialties] = await Promise.all([
    Disease.find({}, { _id: 1, updatedAt: 1 }).lean(),
    Disease.distinct("disease.specialty"),
  ]);
  return JSON.parse(JSON.stringify({ diseases, specialties }));
}

// Tagged like the other reads, so adding or deleting a disease also refreshes the sitemap.
export const getSitemapData = unstable_cache(loadSitemapData, ["sitemapData"], DISEASE_CACHE_OPTIONS);

async function loadSpecialties() {
  await connectToMongoDB("getSpecialties");
  const rawSpecialties = await Disease.distinct("disease.specialty");
  const present = new Set();
  for (const value of rawSpecialties) {
    const canonical = canonicalSpecialty(value);
    if (canonical) present.add(canonical);
  }
  return SPECIALTY_NAMES.filter((name) => present.has(name));
}

const cachedGetSpecialties = unstable_cache(loadSpecialties, ["getSpecialties"], DISEASE_CACHE_OPTIONS);

export async function getSpecialties() {
  try {
    return await cachedGetSpecialties();
  } catch (error) {
    console.error("Error fetching specialties:", error);
    return [];
  }
}

// Full disease record as a plain object, or null if it doesn't exist.
async function loadDisease(id) {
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
}

const cachedGetDisease = unstable_cache(loadDisease, ["getDisease"], DISEASE_CACHE_OPTIONS);

// cache() dedupes the metadata + page calls within one request.
export const getDisease = cache(async (id) => {
  if (!isValidDiseaseId(id)) return null;
  return cachedGetDisease(id);
});

// Prescription only, as a plain array, or null if the disease doesn't exist.
export async function getDiseaseRx(id) {
  if (!isValidDiseaseId(id)) return null;

  try {
    await connectToMongoDB("getDiseaseRx");
    const found = await Disease.findById(id, "Rx").lean();
    if (!found) return null;
    return JSON.parse(JSON.stringify(found.Rx ?? []));
  } catch (error) {
    console.error(`Error fetching disease Rx ${id}:`, error);
    if (error.name === "CastError") return null;
    throw new Error(`Impossible de charger l'ordonnance: ${error.message}`);
  }
}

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
