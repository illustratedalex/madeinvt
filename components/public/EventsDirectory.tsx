import { EventCard } from "@/components/public/EventCard";
import type { Event } from "@/types/Event";

export function EventsDirectory({
  events,
  q,
  type: typeParam,
  town: townParam,
}: {
  events: Event[];
  q?: string;
  type?: string;
  town?: string;
}) {
  const search = q?.trim().toLowerCase() ?? "";
  const type = typeParam?.trim().toLowerCase() || "all";
  const town = townParam?.trim().toLowerCase() || "all";

  const featuredEvents = events.filter((event) => event.featured).slice(0, 3);
  const eventTypes = [...new Set(events.map((event) => event.eventType))].sort((a, b) => a.localeCompare(b));
  const towns = [...new Set(events.map((event) => event.city))].sort((a, b) => a.localeCompare(b));

  const filtered = events.filter((event) => {
    const haystack = `${event.title} ${event.description} ${event.city} ${event.eventType} ${(Array.isArray(event.tags) ? event.tags : []).join(" ")}`.toLowerCase();
    const matchesSearch = !search || haystack.includes(search);
    const matchesType = type === "all" || event.eventType.toLowerCase() === type;
    const matchesTown = town === "all" || event.city.toLowerCase() === town;
    return matchesSearch && matchesType && matchesTown;
  });

  return (
    <>
      <form className="grid gap-4 rounded-[24px] border border-[#e8dfc8] bg-white/80 p-4 shadow-sm md:grid-cols-3">
        <input name="q" defaultValue={q ?? ""} placeholder="Search events" className="h-12 rounded-full border border-[#d7cbb3] bg-white px-4 text-sm text-slate-700 outline-none" />
        <select name="type" defaultValue={typeParam ?? "all"} className="h-12 rounded-full border border-[#d7cbb3] bg-white px-4 text-sm text-slate-700 outline-none">
          <option value="all">All event types</option>
          {eventTypes.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select name="town" defaultValue={townParam ?? "all"} className="h-12 rounded-full border border-[#d7cbb3] bg-white px-4 text-sm text-slate-700 outline-none">
          <option value="all">All towns</option>
          {towns.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <button type="submit" className="md:col-span-3 rounded-full bg-[#1f3b2f] px-5 py-3 text-sm font-semibold text-[#f8f2e4]">Apply filters</button>
      </form>

      {featuredEvents.length ? (
        <section className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-(--color-pine)">Featured events</p>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {featuredEvents.map((event) => <EventCard key={event.id} event={event} />)}
          </div>
        </section>
      ) : null}

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-2">
          <h2 className="text-3xl font-semibold text-slate-900">Upcoming events</h2>
          <p className="text-sm text-slate-600">{filtered.length} result{filtered.length === 1 ? "" : "s"}</p>
        </div>

        {filtered.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((event) => <EventCard key={event.id} event={event} />)}
          </div>
        ) : (
          <div className="rounded-[24px] border border-[#e8dfc8] bg-white p-6 text-sm leading-7 text-slate-700 shadow-sm">No upcoming events match these filters.</div>
        )}
      </section>
    </>
  );
}
