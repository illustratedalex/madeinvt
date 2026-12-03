import importedListings from "@/data/madeinvt/business-listings.json";
import provenanceRecords from "@/data/madeinvt/business-listings-provenance.json";

type ImportedListing = {
  id: string;
  slug: string;
  name: string;
  town: string;
};

type ProvenanceRecord = {
  id: string;
  slug: string;
  name: string;
  sources: string[];
  notes: string;
};

function isListing(value: unknown): value is ImportedListing {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return typeof record.id === "string" && typeof record.slug === "string" && typeof record.name === "string" && typeof record.town === "string";
}

function isProvenance(value: unknown): value is ProvenanceRecord {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return typeof record.id === "string" && Array.isArray(record.sources) && record.sources.every((source) => typeof source === "string") && typeof record.notes === "string";
}

function normalizeIdentity(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

const listings = importedListings.filter(isListing);
const provenance = provenanceRecords.filter(isProvenance);
const provenanceById = new Map(provenance.map((record) => [record.id, record]));
const listingBySlug = new Map(listings.map((listing) => [listing.slug, listing]));
const listingByNameTown = new Map(listings.map((listing) => [`${normalizeIdentity(listing.name)}|${normalizeIdentity(listing.town)}`, listing]));

export function getListingProvenance(listing: { slug: string; name: string; town: string }) {
  const imported = listingBySlug.get(listing.slug) ?? listingByNameTown.get(`${normalizeIdentity(listing.name)}|${normalizeIdentity(listing.town)}`);
  if (!imported) return null;
  const record = provenanceById.get(imported.id);
  if (!record) return null;
  return {
    sources: record.sources,
    notes: record.notes,
    includesOpenStreetMap: record.sources.some((source) => source.includes("openstreetmap.org")),
  };
}
