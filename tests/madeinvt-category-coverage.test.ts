import { describe, expect, it } from "vitest";
import { getBusinessListings, getDraftMakerListings, getDraftMakerListingsForCategories } from "@/lib/businessListings";
import { getCategoryPage, getCategoryPages, getDraftContentPaths } from "@/lib/content/madeinvtContent";
import { publicNavigationLinks, footerLinks } from "@/lib/navigation";
import { makerDirectory } from "@/data/vermont100Makers";

const added = [
  ["shopping", "Shopping", 93], ["leather", "Leather", 5],
  ["soap-makers", "Soap Makers", 5], ["candles", "Candles", 4],
  ["toys", "Toys", 3], ["musical-instruments", "Musical Instruments", 3],
  ["knife-making", "Knife Making", 2], ["attractions", "Attraction", 2],
  ["museums", "Museum", 1],
] as const;
const originalSlugs = ["breweries-and-distilleries", "fiber-and-textiles", "food-makers", "galleries-and-studios", "glass", "jewelry-and-metal", "pottery-and-ceramics", "woodworking-and-furniture"];

describe("MadeInVT category discovery", () => {
  it("preserves old routes and covers every imported listing exactly once", () => {
    const pages = getCategoryPages();
    const drafts = getDraftMakerListings();
    expect(drafts.length).toBeGreaterThanOrEqual(392);
    expect(pages.length).toBeGreaterThanOrEqual(17);
    expect(getDraftMakerListingsForCategories(["Shopping", "General Store"]).some((listing) => listing.slug === "weston-village-store")).toBe(true);
    for (const slug of originalSlugs) expect(getCategoryPage(slug)).not.toBeNull();
    for (const listing of drafts) {
      expect(pages.filter((page) => page.categories.includes(listing.category)), listing.slug).toHaveLength(1);
    }
  });

  it.each(added)("indexes %s without changing listing status or slug", (slug, category, count) => {
    const page = getCategoryPage(slug);
    expect(page?.status).toBe("draft");
    const categories = category === "Shopping" ? ["Shopping", "General Store"] : [category];
    expect(page?.categories).toEqual(categories);
    const listings = getDraftMakerListingsForCategories(categories);
    expect(listings.length).toBeGreaterThanOrEqual(count);
    const businessBySlug = new Map(getBusinessListings().map((listing) => [listing.slug, listing]));
    for (const listing of listings) {
      expect(businessBySlug.get(listing.slug)).toEqual(listing);
      expect(listing.status).toBe("basic");
      expect(listing.claimStatus).toBe("unclaimed");
      expect(listing.isVerified).toBe(false);
    }
  });

  it("lists each category once in the sitemap path source and navigation", () => {
    const paths = getDraftContentPaths();
    expect(new Set(paths).size).toBe(paths.length);
    for (const page of getCategoryPages()) {
      expect(paths.filter((path) => path === `/categories/${page.slug}`)).toHaveLength(1);
    }
    expect(publicNavigationLinks.some((link) => link.href === "/categories")).toBe(true);
    expect(footerLinks.some((link) => link.href === "/regions")).toBe(true);
    expect(makerDirectory.length).toBeGreaterThanOrEqual(406);
  });
});
