import { getSitemapData } from "@/app/libs/diseases";

export const revalidate = 3600;

export default async function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://eordonnances.com';

  try {
    const { diseases, specialties } = await getSitemapData();

    // Static pages
    const staticPages = [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 1.0,
      },
      {
        url: `${baseUrl}/diseases`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.9,
      },
    ];

    // Dynamic disease pages
    const diseasePages = diseases.map((disease) => ({
      url: `${baseUrl}/diseases/${disease._id}`,
      ...(disease.updatedAt && { lastModified: disease.updatedAt }),
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

    // Specialty pages
    const specialtyPages = specialties
      .filter(Boolean)
      .map((specialty) => ({
        url: `${baseUrl}/diseases?specialty=${encodeURIComponent(specialty)}`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.7,
      }));

    return [...staticPages, ...diseasePages, ...specialtyPages];
  } catch (error) {
    console.error('Error generating sitemap:', error);
    
    // Return at least static pages if database fails
    return [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 1.0,
      },
      {
        url: `${baseUrl}/diseases`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.9,
      },
    ];
  }
}
