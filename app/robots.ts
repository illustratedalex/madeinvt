import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/basecamp", "/api", "/admin", "/claim", "/claim-listing"],
    },
    sitemap: "https://www.madeinvt.com/sitemap.xml",
  };
}
