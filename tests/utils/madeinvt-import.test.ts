import { describe, expect, it } from "vitest";
import { basicBusinessListings, draftMakerListings } from "@/data/basicBusinessListings";
import { makerDirectory, vermont100Makers } from "@/data/vermont100Makers";
import { mockArticles } from "@/data/articles";
import { getCategoryPages, getDraftContentPaths, getDraftGuides, getRegionPages } from "@/lib/content/madeinvtContent";
import { BASIC_LISTING_DESCRIPTION } from "@/lib/listings/mergeBusinessListings";

function duplicates(values: string[]) {
  const seen = new Set<string>();
  const dupes = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) dupes.add(value);
    seen.add(value);
  }
  return [...dupes];
}

describe("MadeInVT draft import", () => {
  it("keeps the curated Vermont 100 and adds drafted makers without duplicate slugs", () => {
    expect(vermont100Makers).toHaveLength(100);
    expect(makerDirectory.length).toBeGreaterThan(100);
    expect(duplicates(makerDirectory.map((maker) => maker.slug))).toEqual([]);
    expect(duplicates(makerDirectory.map((maker) => maker.id))).toEqual([]);

    const simon = makerDirectory.find((maker) => maker.slug === "simon-pearce");
    expect(simon?.town).toBe("Quechee");
    expect(simon?.editorialStatus).toBe("Published");

    const danforth = makerDirectory.filter((maker) => maker.makerName === "Danforth Pewter");
    expect(danforth.map((maker) => maker.town).sort()).toEqual(["Middlebury", "Woodstock"]);
    expect(new Set(danforth.map((maker) => maker.slug)).size).toBe(2);
    expect(danforth.find((maker) => maker.town === "Middlebury")?.editorialStatus).toBe("Published");

    expect(makerDirectory.some((maker) => maker.makerName === "Green Mountain Pottery")).toBe(true);
  });

  it("merges maker listings without dropping the unclaimed label", () => {
    expect(draftMakerListings).toHaveLength(392);
    expect(duplicates(draftMakerListings.map((listing) => listing.slug))).toEqual([]);
    expect(duplicates(draftMakerListings.map((listing) => listing.id))).toEqual([]);

    for (const listing of draftMakerListings) {
      expect(listing.status).toBe("basic");
      expect(listing.claimStatus).toBe("unclaimed");
      expect(listing.isVerified).toBe(false);
      expect(listing.isFeatured).toBe(false);
      expect(listing.isFoundingPartner).toBe(false);
    }

    const hermit = draftMakerListings.find((listing) => listing.name === "Hermit Thrush Brewery" && listing.town === "Brattleboro");
    expect(hermit?.slug).toBe("hermit-thrush-brewery");
    expect(hermit?.description).not.toBe(BASIC_LISTING_DESCRIPTION);
    expect(hermit?.address).toContain("29 High Street");

    const weston = draftMakerListings.find((listing) => listing.name === "Weston Village Store");
    expect(weston?.slug).toBe("weston-village-store");
    expect(weston?.description).not.toBe(BASIC_LISTING_DESCRIPTION);

    const graftonCheese = basicBusinessListings.filter((listing) => listing.name === "Grafton Village Cheese");
    expect(graftonCheese.map((listing) => listing.town).sort()).toEqual(["Brattleboro", "Grafton"]);
    expect(draftMakerListings.filter((listing) => listing.name === "Grafton Village Cheese").map((listing) => listing.town)).toEqual(["Brattleboro"]);
  });

  it("covers every drafted listing with exactly one region and keeps guide sources", () => {
    const regions = getRegionPages();
    const categories = getCategoryPages();
    expect(regions).toHaveLength(4);
    expect(categories).toHaveLength(17);

    const countyOwners = new Map<string, string>();
    for (const region of regions) {
      expect(region.status).toBe("draft");
      for (const county of region.counties) {
        expect(countyOwners.has(county)).toBe(false);
        countyOwners.set(county, region.slug);
      }
    }

    for (const listing of draftMakerListings) {
      expect(countyOwners.has(listing.county)).toBe(true);
    }

    const categoryOwners = new Map<string, string>();
    for (const category of categories) {
      expect(category.status).toBe("draft");
      for (const name of category.categories) {
        expect(categoryOwners.has(name)).toBe(false);
        categoryOwners.set(name, category.slug);
      }
    }

    const guides = getDraftGuides();
    expect(guides).toHaveLength(5);
    for (const guide of guides) {
      expect(guide.status).toBe("published");
      expect(guide.body).toContain("## Sources");
      expect(guide.publishedAt).toBe("");
    }

    const publishedSlugs = new Set(mockArticles.filter((article) => article.status === "published").map((article) => article.slug));
    for (const guide of guides) {
      expect(publishedSlugs.has(guide.slug)).toBe(false);
    }

    const staticPaths = new Set(["/", "/about", "/places", "/businesses", "/collections", "/events", "/guides", "/deals", "/concierge", "/founding-partners", "/why-trust-madeinvt", "/our-coverage", "/makers"]);
    const draftPaths = getDraftContentPaths();
    expect(duplicates(draftPaths)).toEqual([]);
    for (const path of draftPaths) {
      expect(staticPaths.has(path)).toBe(false);
    }
  });
});