import type { MetadataRoute } from "next"

const baseUrl = (
  process.env.NEXT_PUBLIC_BASE_URL ??
  process.env.BASE_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")
).replace(/\/+$/, "")

/** Sitemap entries belong in app/sitemap.ts. This route must emit robots.txt. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/admin/",
        "/chat/",
        "/client-settings/",
        "/inbox/",
        "/agent/appointments/",
        "/agent/chat/",
        "/agent/edit-profile/",
        "/agent/inbox/",
        "/agent/listings/",
        "/agent/messages/",
        "/agent/requests/",
        "/agent/settings/",
        "/listings/bookmarked-requests/",
        "/listings/co-rent-request/",
        "/listings/roommate-request/",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
