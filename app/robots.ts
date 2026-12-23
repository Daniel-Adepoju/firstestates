import type { MetadataRoute } from "next"

const baseUrl = (
  process.env.NEXT_PUBLIC_BASE_URL ??
  process.env.BASE_URL ??
  "http://localhost:3000"
).replace(/\/+$/, "")

type Listing = {
  _id: string
  createdAt?: string | Date
  updatedAt?: string | Date
}

type ListingsResponse = {
  posts?: Listing[]
}

function getValidDate(value?: string | Date): Date {
  const date = value ? new Date(value) : new Date()

  return Number.isNaN(date.getTime()) ? new Date() : date
}

async function getAllListings(): Promise<Listing[]> {
  const allListings: Listing[] = []
  const limit = 50
  let page = 1

  try {
    while (page <= 1000) {
      const response = await fetch(`${baseUrl}/api/listings?page=${page}&limit=${limit}`, {
        next: {
          revalidate: 3600,
        },
      })

      if (!response.ok) {
        console.error(`Failed to fetch sitemap listings: ${response.status}`)
        break
      }

      const data = (await response.json()) as ListingsResponse
      const listings = data.posts ?? []

      if (!Array.isArray(listings) || listings.length === 0) {
        break
      }

      allListings.push(...listings)

      if (listings.length < limit) {
        break
      }

      page++
    }
  } catch (error) {
    console.error("Sitemap listing retrieval failed:", error)
  }

  return allListings
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/agent`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/search`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    },
  ]

  const listings = await getAllListings()

  const dynamicRoutes: MetadataRoute.Sitemap = listings
    .filter((listing) => {
      return listing._id && typeof listing._id === "string"
    })
    .map((listing) => ({
      url: `${baseUrl}/listings/single_listing?id=${encodeURIComponent(listing._id)}`,
      lastModified: getValidDate(listing.updatedAt ?? listing.createdAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }))

  return [...staticRoutes, ...dynamicRoutes]
}
