import type { BusinessListing, BusinessListingSource } from "@/types/BusinessListing";

export const BASIC_LISTING_DESCRIPTION =
  "Basic MadeInVT listing. Details may be incomplete. Business owners can claim this page to update information.";

const LISTING_SOURCES = new Set<BusinessListingSource>(["southernvt_seeded", "owner_submitted", "verified_by_southernvt"]);

export type BusinessListingMergeResult = {
  listings: BusinessListing[];
  draftListings: BusinessListing[];
  added: number;
  enriched: number;
  skipped: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeIdentity(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function listingKey(name: string, town: string) {
  return `${normalizeIdentity(name)}|${normalizeIdentity(town)}`;
}

function parseImportedListing(value: unknown): BusinessListing | null {
  if (!isRecord(value)) return null;

  const name = asString(value.name);
  const slug = asString(value.slug);
  const category = asString(value.category);
  const town = asString(value.town);
  const county = asString(value.county);
  const description = asString(value.description);
  const id = asString(value.id);
  const createdAt = asString(value.createdAt);
  const updatedAt = asString(value.updatedAt);
  const lastReviewedAt = asString(value.lastReviewedAt);
  const completenessScore = value.completenessScore;

  if (!name || !slug || !category || !town || !county || !description || !id || !createdAt || !updatedAt || !lastReviewedAt) {
    return null;
  }

  if (typeof completenessScore !== "number" || !Number.isFinite(completenessScore)) {
    return null;
  }

  const source = asString(value.source);
  if (!LISTING_SOURCES.has(source as BusinessListingSource)) {
    return null;
  }

  return {
    id,
    name,
    slug,
    category,
    town,
    county,
    address: asString(value.address),
    phone: asString(value.phone),
    website: asString(value.website),
    description,
    status: "basic",
    claimStatus: "unclaimed",
    source: source as BusinessListingSource,
    completenessScore,
    isFeatured: false,
    isFoundingPartner: false,
    isVerified: false,
    createdAt,
    updatedAt,
    lastReviewedAt,
  };
}

function enrichExisting(existing: BusinessListing, incoming: BusinessListing) {
  const next: BusinessListing = { ...existing };
  let changed = false;

  if (!next.address && incoming.address) {
    next.address = incoming.address;
    changed = true;
  }
  if (!next.phone && incoming.phone) {
    next.phone = incoming.phone;
    changed = true;
  }
  if (!next.website && incoming.website) {
    next.website = incoming.website;
    changed = true;
  }
  if (next.description === BASIC_LISTING_DESCRIPTION && incoming.description) {
    next.description = incoming.description;
    changed = true;
  }
  if (changed) {
    next.updatedAt = incoming.updatedAt;
    next.lastReviewedAt = incoming.lastReviewedAt;
  }

  next.isVerified = existing.isVerified;
  next.claimStatus = existing.claimStatus;
  next.status = existing.status;
  next.isFeatured = existing.isFeatured;
  next.isFoundingPartner = existing.isFoundingPartner;
  return { listing: next, changed };
}

export function mergeBusinessListings(existing: BusinessListing[], incoming: unknown[]): BusinessListingMergeResult {
  const listings = existing.map((listing) => ({ ...listing }));
  const bySlug = new Map(listings.map((listing) => [listing.slug, listing]));
  const byNameTown = new Map(listings.map((listing) => [listingKey(listing.name, listing.town), listing]));
  const usedIds = new Set(listings.map((listing) => listing.id));
  const draftListings: BusinessListing[] = [];
  let added = 0;
  let enriched = 0;
  let skipped = 0;

  for (const value of incoming) {
    const parsed = parseImportedListing(value);
    if (!parsed) {
      skipped += 1;
      continue;
    }

    const nameTownMatch = byNameTown.get(listingKey(parsed.name, parsed.town));
    const slugMatch = bySlug.get(parsed.slug);

    if (nameTownMatch) {
      const { listing, changed } = enrichExisting(nameTownMatch, parsed);
      Object.assign(nameTownMatch, listing);
      if (changed) enriched += 1;
      draftListings.push(nameTownMatch);
      continue;
    }

    if (slugMatch || usedIds.has(parsed.id)) {
      skipped += 1;
      continue;
    }

    listings.push(parsed);
    bySlug.set(parsed.slug, parsed);
    byNameTown.set(listingKey(parsed.name, parsed.town), parsed);
    usedIds.add(parsed.id);
    draftListings.push(parsed);
    added += 1;
  }

  return { listings, draftListings, added, enriched, skipped };
}
