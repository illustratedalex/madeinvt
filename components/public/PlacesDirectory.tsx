import { PlaceCard } from "@/components/public/PlaceCard";
import { PublicSearchFilters } from "@/components/public/PublicSearchFilters";
import type { Place } from "@/types/Place";

export function PlacesDirectory({
  places,
  q,
  type,
  category: categoryParam,
}: {
  places: Place[];
  q?: string;
  type?: string;
  category?: string;
}) {
  const search = q?.trim() ?? "";
  const placeType = type?.trim() || "All";
  const category = categoryParam?.trim() || "All";

  const placeTypes = [...new Set(places.map((place) => place.placeType))].sort((a, b) => a.localeCompare(b));
  const categories = [...new Set(places.flatMap((place) => (Array.isArray(place.categories) ? place.categories : [])))].sort((a, b) => a.localeCompare(b));
  const featuredPlaces = places.filter((place) => place.featured).slice(0, 4);

  const filteredPlaces = places.filter((place) => {
    const matchesSearch =
      !search ||
      [place.name, place.description, place.city, place.placeType, ...(Array.isArray(place.categories) ? place.categories : []), ...(Array.isArray(place.tags) ? place.tags : [])]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesType = placeType === "All" || place.placeType === placeType;
    const matchesCategory = category === "All" || (Array.isArray(place.categories) && place.categories.includes(category));

    return matchesSearch && matchesType && matchesCategory;
  });

  return (
    <>
      <PublicSearchFilters search={search} placeType={placeType} category={category} placeTypes={placeTypes} categories={categories} />

      {featuredPlaces.length ? (
        <section className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-(--color-pine)">Featured Makers</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-900">Editor favorites for this season</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {featuredPlaces.map((place) => (
              <PlaceCard key={place.id} place={place} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-3xl font-semibold text-slate-900">Browse all makers</h2>
          <p className="text-sm text-slate-600">{filteredPlaces.length} result{filteredPlaces.length === 1 ? "" : "s"}</p>
        </div>

        {filteredPlaces.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredPlaces.map((place) => (
              <PlaceCard key={place.id} place={place} />
            ))}
          </div>
        ) : (
          <div className="rounded-[24px] border border-[#e8dfc8] bg-white p-6 text-sm leading-7 text-slate-700 shadow-sm">
            No makers match those filters yet. Try a different category or maker type.
          </div>
        )}
      </section>
    </>
  );
}
