import SingleListing from "@components/single_listing/SingleListing"
import { headers } from "next/headers"
import type { Metadata } from "next"

type Props = {
  searchParams?: Promise<{ id?: string }>
}

type ListingMetadata = {
  post?: {
    location?: string
    address?: string
    description?: string
    mainImage?: string
  }
}

const fallbackMetadata: Metadata = {
  title: "Property listing",
  description: "Explore this property listing on First Estates.",
}

async function getBaseUrl(): Promise<string> {
  const configuredUrl = process.env.NEXT_PUBLIC_BASE_URL ?? process.env.BASE_URL
  if (configuredUrl) return configuredUrl.replace(/\/+$/, "")

  const requestHeaders = await headers()
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host")
  const forwardedProtocol = requestHeaders.get("x-forwarded-proto")
  const protocol = forwardedProtocol ?? (process.env.NODE_ENV === "development" ? "http" : "https")

  return host ? `${protocol}://${host}` : "http://localhost:3000"
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = (await searchParams) ?? {}
  const listingId = sp.id?.trim()

  if (!listingId) return fallbackMetadata

  try {
    const baseUrl = await getBaseUrl()
    const res = await fetch(`${baseUrl}/api/listings/${listingId}`, {
      cache: "no-store",
    })

    if (!res.ok) return fallbackMetadata

    const data = (await res.json()) as ListingMetadata
    const post = data.post
    if (!post) return fallbackMetadata

    const title = post.location ? `Listing at ${post.location}` : "Property listing"
    const description = post.description || "Explore this property listing on First Estates."
    const listingUrl = `${baseUrl}/listings/single_listing?id=${encodeURIComponent(listingId)}`
    const imageUrl = post.mainImage
      ? `https://res.cloudinary.com/dbepfuktm/image/upload/v1749851222/${encodeURIComponent(post.mainImage)}.jpg`
      : `${baseUrl}/og.png`

    return {
      title,
      description,
      alternates: { canonical: listingUrl },
      openGraph: {
        title,
        description,
        url: listingUrl,
        siteName: "First Estates",
        images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
      },
    }
  } catch (error) {
    console.error("Error generating listing metadata:", error)
    return fallbackMetadata
  }
}

const SingleListingPage = async ({ searchParams }: Props) => {
  const sp = (await searchParams) ?? {}
  const listingId = sp.id

  if (!listingId) {
    return <div>No listing ID provided</div>
  }

  return <SingleListing listingId={listingId} />
}

export default SingleListingPage
