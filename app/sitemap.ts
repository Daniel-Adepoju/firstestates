import type { MetadataRoute } from "next"

const vercelDomain = process.env.VERCEL_URL
const baseUrl =
  process.env.NEXT_PUBLIC_BASE_URL ??
  process.env.BASE_URL ??
  (vercelDomain ? `https://${vercelDomain}` : "http://localhost:3000")

// The listings API is only available after the app has started. Generate the
// sitemap at request time and cache it instead of prerendering it during build.
export const dynamic = "force-dynamic"
export const revalidate = 3600

type Listing = { _id?: string; createdAt?: string | Date; updatedAt?: string | Date }
type ListingsResponse = { posts?: Listing[] }

function validDate(value?: string | Date): Date {
  const date = value ? new Date(value) : new Date()
  return Number.isNaN(date.getTime()) ? new Date() : date
}

async function getAllListings(): Promise<Listing[]> {
  const listings: Listing[] = []

  try {
    for (let page = 1; page <= 1000; page += 1) {
      const response = await fetch(`${baseUrl}/api/listings?page=${page}&limit=50`, {
        next: { revalidate: 3600 },
      })
      if (!response.ok) break

      const data = (await response.json()) as ListingsResponse
      const pageListings = Array.isArray(data.posts) ? data.posts : []
      if (pageListings.length === 0) break

      listings.push(...pageListings)
      if (pageListings.length < 50) break
    }
  } catch (error) {
    console.error("Sitemap listing retrieval failed:", error)
  }

  return listings
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (vercelDomain) {
    return [] // Google sees nothing → drops domain
  }

  const now = new Date()
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/landing-page`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/agent`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/search`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    {
      url: `${baseUrl}/info/about-us`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/info/contact-us`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    { url: `${baseUrl}/info/faqs`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/info/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${baseUrl}/info/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ]

  const listings = await getAllListings()
  const dynamicRoutes: MetadataRoute.Sitemap = listings
    .filter(
      (listing): listing is Listing & { _id: string } =>
        typeof listing._id === "string" && listing._id.length > 0,
    )
    .map((listing) => ({
      url: `${baseUrl}/listings/single_listing?id=${encodeURIComponent(listing._id)}`,
      lastModified: validDate(listing.updatedAt ?? listing.createdAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }))

  return [...staticRoutes, ...dynamicRoutes]
}
