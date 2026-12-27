import type { MetadataRoute } from "next";
import { getBusinessListings } from "@/lib/businessListings";
import { getPublishedArticles } from "@/repositories/ArticleRepository";
import { getPublishedDeals } from "@/repositories/DealRepository";
import { getPublishedEvents } from "@/repositories/EventRepository";
import { getPlaces } from "@/repositories/PlaceRepository";
import { getCollections } from "@/lib/repositories/collectionRepository";
import { getDraftContentPaths, getDraftGuides } from "@/lib/content/madeinvtContent";
import { absoluteUrl } from "@/lib/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const businessListings = getBusinessListings();
  const [places, collections, events, articles, deals] = await Promise.all([
    getPlaces(),
    getCollections(),
    getPublishedEvents(),
    getPublishedArticles(),
    getPublishedDeals(),
  ]);

  const publishedPlaces = places.filter((place) => place.status === "published");
  const publishedCollections = collections.filter((collection) => collection.status === "published");

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/about"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: absoluteUrl("/"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: absoluteUrl("/places"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/businesses"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: absoluteUrl("/makers"),
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: absoluteUrl("/collections"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: absoluteUrl("/events"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: absoluteUrl("/guides"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: absoluteUrl("/deals"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: absoluteUrl("/concierge"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/founding-partners"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/why-trust-madeinvt"),
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: absoluteUrl("/our-coverage"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.75,
    },
  ];

  const placeEntries: MetadataRoute.Sitemap = publishedPlaces.map((place) => ({
    url: absoluteUrl(`/places/${place.slug}`),
    lastModified: new Date(place.updatedAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const businessEntries: MetadataRoute.Sitemap = businessListings.map((listing) => ({
    url: absoluteUrl(`/businesses/${listing.slug}`),
    lastModified: new Date(listing.updatedAt),
    changeFrequency: "weekly",
    priority: 0.72,
  }));

  const collectionEntries: MetadataRoute.Sitemap = publishedCollections.map((collection) => ({
    url: absoluteUrl(`/collections/${collection.slug}`),
    lastModified: new Date(collection.updatedAt),
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  const eventEntries: MetadataRoute.Sitemap = events.map((event) => ({
    url: absoluteUrl(`/events/${event.slug}`),
    lastModified: new Date(event.updatedAt),
    changeFrequency: "daily",
    priority: 0.75,
  }));

  const articleEntries: MetadataRoute.Sitemap = articles.map((article) => ({
    url: absoluteUrl(`/guides/${article.slug}`),
    lastModified: new Date(article.updatedAt),
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  const dealEntries: MetadataRoute.Sitemap = deals.map((deal) => ({
    url: absoluteUrl(`/deals/${deal.slug}`),
    lastModified: new Date(deal.updatedAt),
    changeFrequency: "daily",
    priority: 0.75,
  }));

  const publishedGuideSlugs = new Set(articles.map((article) => article.slug));
  const draftGuideEntries: MetadataRoute.Sitemap = getDraftGuides()
    .filter((article) => !publishedGuideSlugs.has(article.slug))
    .map((article) => ({
      url: absoluteUrl(`/guides/${article.slug}`),
      lastModified: new Date(article.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

  const draftContentEntries: MetadataRoute.Sitemap = getDraftContentPaths()
    .filter((path) => !path.startsWith("/guides/"))
    .map((path) => ({
      url: absoluteUrl(path),
      changeFrequency: "weekly" as const,
      priority: path === "/categories" || path === "/regions" || path === "/faq" ? 0.6 : 0.65,
    }));

  const combined = [...staticEntries, ...placeEntries, ...businessEntries, ...collectionEntries, ...eventEntries, ...articleEntries, ...draftGuideEntries, ...draftContentEntries, ...dealEntries];
  const seen = new Set<string>();
  return combined.filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}
