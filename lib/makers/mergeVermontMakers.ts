import type {
  Vermont100Maker,
  Vermont100MakerCategory,
  Vermont100MakerCustomerExperienceStatus,
  Vermont100MakerEditorialStatus,
  Vermont100MakerGalleryStatus,
  Vermont100MakerPriority,
  Vermont100MakerStoryStatus,
} from "@/types/Vermont100Maker";

const CATEGORIES = [
  "Woodworking",
  "Furniture",
  "Pottery",
  "Ceramics",
  "Glass",
  "Blacksmith",
  "Jewelry",
  "Leather",
  "Fiber Arts",
  "Quilting",
  "Painting",
  "Photography",
  "Printmaking",
  "Metalwork",
  "Knife Making",
  "Maple",
  "Chocolate",
  "Coffee Roasters",
  "Breweries",
  "Distilleries",
  "Cheese Makers",
  "Soap Makers",
  "Candles",
  "Home Decor",
  "Toys",
  "Musical Instruments",
] as const satisfies readonly Vermont100MakerCategory[];

const PRIORITIES = ["Critical", "High", "Medium", "Low"] as const satisfies readonly Vermont100MakerPriority[];
const EDITORIAL = ["Idea", "Research", "Interview", "Photography", "Writing", "Copy Desk", "Ready", "Published"] as const satisfies readonly Vermont100MakerEditorialStatus[];
const STORY = ["Not Started", "In Progress", "Ready", "Published"] as const satisfies readonly Vermont100MakerStoryStatus[];
const GALLERY = ["Not Started", "In Progress", "Ready", "Published"] as const satisfies readonly Vermont100MakerGalleryStatus[];
const EXPERIENCE = ["Not Started", "In Progress", "Ready", "Published"] as const satisfies readonly Vermont100MakerCustomerExperienceStatus[];

export type MakerMergeResult = {
  makers: Vermont100Maker[];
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

function asStringList(value: unknown) {
  if (!Array.isArray(value)) return null;
  if (!value.every((item) => typeof item === "string")) return null;
  return value;
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T | null {
  return typeof value === "string" && (allowed as readonly string[]).includes(value) ? (value as T) : null;
}

export function slugifyMakerName(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeIdentity(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function makerKey(name: string, town: string) {
  return `${normalizeIdentity(name)}|${normalizeIdentity(town)}`;
}

function parseImportedMaker(value: unknown): Vermont100Maker | null {
  if (!isRecord(value)) return null;

  const makerName = asString(value.makerName);
  const craft = asString(value.craft);
  const category = oneOf(value.category, CATEGORIES);
  const priority = oneOf(value.priority, PRIORITIES);
  const editorialStatus = oneOf(value.editorialStatus, EDITORIAL);
  const storyStatus = oneOf(value.storyStatus, STORY);
  const galleryStatus = oneOf(value.galleryStatus, GALLERY);
  const customerExperienceStatus = oneOf(value.customerExperienceStatus, EXPERIENCE);
  const collections = asStringList(value.collections);
  const giftGuides = asStringList(value.giftGuides);
  const id = asString(value.id);
  const slug = slugifyMakerName(asString(value.slug) || makerName);

  if (!makerName || !craft || !category || !priority || !editorialStatus || !storyStatus || !galleryStatus || !customerExperienceStatus) {
    return null;
  }
  if (!collections || !giftGuides || !id || !slug) return null;
  if (typeof value.workshop !== "boolean" || typeof value.ships !== "boolean" || typeof value.customOrders !== "boolean") return null;
  if (typeof value.onlineStore !== "boolean" || typeof value.studioVisits !== "boolean") return null;
  if (!(typeof value.yearsCrafting === "number" || value.yearsCrafting === null)) return null;

  return {
    id,
    slug,
    makerName,
    studio: asString(value.studio),
    town: asString(value.town),
    region: asString(value.region),
    craft,
    category,
    priority,
    editorialStatus,
    storyStatus,
    galleryStatus,
    customerExperienceStatus,
    collections,
    giftGuides,
    workshop: value.workshop,
    ships: value.ships,
    customOrders: value.customOrders,
    onlineStore: value.onlineStore,
    studioVisits: value.studioVisits,
    yearsCrafting: value.yearsCrafting,
    website: asString(value.website),
    contactEmail: asString(value.contactEmail),
  };
}

function uniqueSlug(preferred: string, town: string, used: Set<string>) {
  let slug = used.has(preferred) && town ? `${preferred}-${slugifyMakerName(town)}` : preferred;
  if (!slug) slug = slugifyMakerName(town) || "maker";
  const base = slug;
  let suffix = 2;
  while (used.has(slug)) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  used.add(slug);
  return slug;
}

export function mergeVermontMakers(existing: Vermont100Maker[], incoming: unknown[]): MakerMergeResult {
  const makers = existing.map((maker) => ({
    ...maker,
    collections: [...maker.collections],
    giftGuides: [...maker.giftGuides],
  }));
  const usedSlugs = new Set(makers.map((maker) => maker.slug));
  const usedIds = new Set(makers.map((maker) => maker.id));
  const byNameTown = new Map(
    makers.filter((maker) => maker.town).map((maker) => [makerKey(maker.makerName, maker.town), maker]),
  );
  const byName = new Map<string, Vermont100Maker[]>();
  for (const maker of makers) {
    const key = normalizeIdentity(maker.makerName);
    byName.set(key, [...(byName.get(key) ?? []), maker]);
  }

  let added = 0;
  let enriched = 0;
  let skipped = 0;

  for (const value of incoming) {
    const parsed = parseImportedMaker(value);
    if (!parsed) {
      skipped += 1;
      continue;
    }

    const samePlace = parsed.town ? byNameTown.get(makerKey(parsed.makerName, parsed.town)) : undefined;
    const sameName = byName.get(normalizeIdentity(parsed.makerName)) ?? [];
    const match = samePlace ?? (!parsed.town && sameName.length === 1 ? sameName[0] : undefined);

    if (match) {
      let changed = false;
      if (!match.website && parsed.website) {
        match.website = parsed.website;
        changed = true;
      }
      if (!match.contactEmail && parsed.contactEmail) {
        match.contactEmail = parsed.contactEmail;
        changed = true;
      }
      if (changed) enriched += 1;
      continue;
    }

    if (usedIds.has(parsed.id)) {
      skipped += 1;
      continue;
    }

    const slug = uniqueSlug(parsed.slug, parsed.town, usedSlugs);
    const maker: Vermont100Maker = { ...parsed, slug };
    makers.push(maker);
    usedIds.add(maker.id);
    if (maker.town) byNameTown.set(makerKey(maker.makerName, maker.town), maker);
    const nameKey = normalizeIdentity(maker.makerName);
    byName.set(nameKey, [...(byName.get(nameKey) ?? []), maker]);
    added += 1;
  }

  return { makers, added, enriched, skipped };
}
