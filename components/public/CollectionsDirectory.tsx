import { CollectionCard } from "@/components/public/CollectionCard";
import { CollectionFilters } from "@/components/public/CollectionFilters";
import type { Collection } from "@/types/Collection";

export function CollectionsDirectory({
  collections,
  q,
  season: seasonParam,
  audience: audienceParam,
}: {
  collections: Collection[];
  q?: string;
  season?: string;
  audience?: string;
}) {
  const search = q?.trim() ?? "";
  const season = seasonParam?.trim() || "All";
  const audience = audienceParam?.trim() || "All";

  const seasons = [...new Set(collections.map((collection) => collection.season))].sort((a, b) => a.localeCompare(b));
  const audiences = [...new Set(collections.map((collection) => collection.audience))].sort((a, b) => a.localeCompare(b));
  const featuredCollections = collections.filter((collection) => collection.featured).slice(0, 4);

  const filteredCollections = collections.filter((collection) => {
    const matchesSearch =
      !search ||
      [collection.title, collection.subtitle, collection.description, collection.season, collection.audience, ...(Array.isArray(collection.tags) ? collection.tags : [])]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesSeason = season === "All" || collection.season === season;
    const matchesAudience = audience === "All" || collection.audience === audience;

    return matchesSearch && matchesSeason && matchesAudience;
  });

  return (
    <>
      <CollectionFilters search={search} season={season} audience={audience} seasons={seasons} audiences={audiences} />

      {featuredCollections.length ? (
        <section className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-(--color-pine)">Featured collections</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-900">Popular maker collections</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {featuredCollections.map((collection) => (
              <CollectionCard key={collection.id} collection={collection} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-3xl font-semibold text-slate-900">Browse all collections</h2>
          <p className="text-sm text-slate-600">{filteredCollections.length} result{filteredCollections.length === 1 ? "" : "s"}</p>
        </div>

        {filteredCollections.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredCollections.map((collection) => (
              <CollectionCard key={collection.id} collection={collection} />
            ))}
          </div>
        ) : (
          <div className="rounded-[24px] border border-[#e8dfc8] bg-white p-6 text-sm leading-7 text-slate-700 shadow-sm">
            No collections match those filters yet. Try another craft keyword, season, or audience.
          </div>
        )}
      </section>
    </>
  );
}
