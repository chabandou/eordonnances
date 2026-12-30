import { getSpecialties, listDiseases } from "@/app/libs/diseases";
import InfiniteDiseaseList from "@/app/ui/index/InfiniteDiseaseList";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Search from "../ui/search";
import { serializeJsonLd } from "@/app/libs/jsonLd";

import AnimatedBackground from "@/app/ui/diseases/AnimatedBackground";
import { SITE_URL, sharedOpenGraph } from "@/app/libs/seo";


import { searchQuerySchema, validateData } from "@/app/libs/validation/schemas";

// Generate dynamic metadata based on search params
export async function generateMetadata({ searchParams }) {
  const resolvedParams = await searchParams;
  const q = resolvedParams?.q || "";
  const specialty = resolvedParams?.specialty || "";

  let title = "Recherche de Maladies et Traitements";
  let description =
    "Recherchez des maladies et consultez les traitements recommandés par spécialité médicale.";

  if (specialty && q) {
    title = `${q} en ${specialty} - Traitements et Ordonnances`;
    description = `Consultez les traitements et ordonnances pour ${q} en ${specialty}. Guide médical complet.`;
  } else if (specialty) {
    title = `${specialty} - Maladies et Traitements`;
    description = `Découvrez toutes les maladies et traitements en ${specialty}. Guide des ordonnances médicales.`;
  } else if (q) {
    title = `${q} - Recherche de Traitements`;
    description = `Recherchez les traitements et ordonnances pour ${q}. Guide médical complet.`;
  }

  return {
    title,
    description,
    openGraph: {
      ...sharedOpenGraph,
      title,
      description,
      url: `/diseases${specialty ? `?specialty=${specialty}` : ""}${q ? `${specialty ? "&" : "?"}q=${q}` : ""}`,
    },
    alternates: {
      canonical: `/diseases${specialty ? `?specialty=${specialty}` : ""}${q ? `${specialty ? "&" : "?"}q=${q}` : ""}`,
    },
  };
}

// Loading component
function DiseasesLoading() {
  return (
    <div className="w-full flex items-center justify-center min-h-[400px]">
      <div className="animate-pulse space-y-4 w-full max-w-4xl px-4">
        <div className="h-12 bg-gray-200 rounded w-full"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default async function Page({ searchParams }) {
  // Validate and sanitize search parameters
  const resolvedParams = await searchParams;
  const validation = validateData(searchQuerySchema, resolvedParams);

  if (!validation.success) {
    // Invalid parameters - redirect to clean page
    notFound();
  }

  const { q, specialty } = validation.data;

  // Parallel execution of independent queries
  // We fetch specialties (for the filter dropdown) and the main disease list simultaneously
  // to prevent a waterfall effect and improve page load speed.
  const [specialtiesArray, { diseases, total }] = await Promise.all([
    getSpecialties(),
    listDiseases({ q, specialty, page: 1 }),
  ]);

  // Structured data for search results
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: diseases.slice(0, 10).map((disease, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "MedicalCondition",
        name: disease.disease.name,
        description: disease.disease.definition || "Maladie médicale",
        medicineSystem: "Médecine occidentale",
        specialty: disease.disease.specialty,
        url: `${SITE_URL}/diseases/${disease._id}`,
      },
    })),
    numberOfItems: Math.min(diseases.length, 10),
  };

  // Both are top-level so their <ViewTransition>s run their own exit animations.
  // Opening a disease renders app/@detail/(.)diseases/[id] over this page (see app/layout.js).
  return (
    <>
      <AnimatedBackground specialty={specialty} />
      {/* No background color here: the app shell already paints it, and an opaque layer would
          cover the specialty shapes */}
      <div className="flex flex-col lg:flex-row h-[100dvh] lg:h-screen w-full overflow-hidden relative">
          <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
        />

        <div className="max-lg:sr-only w-full lg:w-[52%] min-w-0 lg:min-w-[450px] p-8 lg:px-12 lg:py-20 flex flex-col justify-between relative overflow-hidden z-[2] text-[#0d2a27] min-h-[250px] lg:min-h-0">
          <div className="flex flex-col w-full">
            <h1 className="text-5xl lg:text-[clamp(2rem,5vw,3.5rem)] font-extrabold leading-[0.95] py-3 tracking-tight uppercase m-0 dark:text-white">
              {specialty ? (
                <TitleLine i={0}>{specialty}</TitleLine>
              ) : (
                <>
                  <TitleLine i={0}>Recherchez</TitleLine>
                  <TitleLine i={1}>des maladies</TitleLine>
                </>
              )}
            </h1>
          </div>
        </div>

        <main className="flex flex-1 flex-col h-full min-w-0 p-0 lg:pt-6 lg:pb-0 lg:px-0 overflow-hidden lg:overflow-visible relative lg:z-[2] dark:bg-transparent">
          <div className="w-full h-full flex flex-col">
            <div className="lg:flex lg:flex-row items-stretch lg:items-center justify-between lg:mb-6 lg:gap-12 w-full lg:px-6">
              {/* 
                Layout hack (desktop): Increase width to 120% and pull back with negative margin
                This creates an offset look for the search bar relative to other content
              */}
              <div className="w-full lg:w-[120%] lg:-ml-[20%]">
                <div className="w-full max-w-2xl mx-auto">
                  <Search
                    placeholder="Maladies ou symptômes"
                    specialties={specialtiesArray}
                  />
                </div>
              </div>
            </div>

            <Suspense fallback={<DiseasesLoading />}>
              <div className="flex flex-col flex-1 w-full min-h-0 px-0 lg:px-6 h-full overflow-visible">
                {diseases.length === 0 ? (
                  <div className="text-center px-6 pt-20 lg:px-0 lg:py-12 space-y-4 z-10">
                    <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                      <svg
                        className="w-8 h-8 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-700">
                      Aucun résultat trouvé
                    </h3>
                    <p className="text-gray-500">
                      {q
                        ? `Aucune maladie ne correspond à « ${q} »`
                        : "Aucune maladie disponible"}
                    </p>
                  </div>
                ) : (
                  // Remount on new search/filter so state starts from the fresh server list
                  <InfiniteDiseaseList
                    key={`${q}|${specialty}`}
                    q={q}
                    specialty={specialty}
                    initialDiseases={diseases}
                    initialCount={total}
                  />
                )}
              </div>
            </Suspense>
          </div>
        </main>
      </div>
    </>
  );
}

// Each line slides up inside its own clipped box when the page enters (and down on exit).
function TitleLine({ i, children }) {
  return (
    <span className="block overflow-hidden py-[0.08em] -my-[0.08em]">
      <span
        className="block py-[0.08em] -my-[0.08em] vt-diseases-line"
        style={{
          "--vt-name": `diseases-line-${i}`,
          "--vt-class": `diseases-line-in-${i}`,
        }}
      >
        {children}
      </span>
    </span>
  );
}
