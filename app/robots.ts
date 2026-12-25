import type { MetadataRoute } from "next"

const vercelDomain = process.env.VERCEL_URL
const baseUrl =
  process.env.NEXT_PUBLIC_BASE_URL ??
  process.env.BASE_URL ??
  (vercelDomain ? `https://${vercelDomain}` : "http://localhost:3000")

export default function robots(): MetadataRoute.Robots {

  if (vercelDomain) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/", // block entire site
      },
    }
  }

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
    sitemap: `${baseUrl.replace(/\/+$/, "")}/sitemap.xml`,
  }
}