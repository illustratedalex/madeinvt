import type { Metadata } from "next";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { EventsDirectory } from "@/components/public/EventsDirectory";
import { EventsDirectoryClient } from "@/components/public/EventsDirectoryClient";
import { createPageMetadata } from "@/lib/seo";
import { getPublishedEvents } from "@/repositories/EventRepository";

export const revalidate = 3600;

const vermontDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export const metadata: Metadata = createPageMetadata({
  title: "Vermont Events",
  description: "Browse upcoming and featured events across Vermont.",
  path: "/events",
});

export default async function EventsPage() {
  const loadedEvents = await getPublishedEvents();
  const events = Array.isArray(loadedEvents) ? loadedEvents : [];
  const today = vermontDate.format(new Date());
  const upcomingEvents = events.filter((event) =>
    event.status === "published" && (event.endDate || event.startDate) >= today,
  );

  return (
    <main className="min-h-screen bg-(--color-cream) text-(--color-slate)">
      <Navbar />

      <section className="relative overflow-hidden border-b border-(--color-pine)/20 bg-gradient-to-br from-[#12241d] via-[#1f3b2f] to-[#3d5d4b] text-(--color-cream)">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-(--color-maple-gold)">MadeInVT Events</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-6xl">Upcoming events in Vermont.</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-200">Find markets, music, and weekend festivals with quick filters by type and town.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-8 px-6 py-10 sm:px-8 lg:px-10">
        <Suspense fallback={<EventsDirectory events={upcomingEvents} />}>
          <EventsDirectoryClient events={upcomingEvents} />
        </Suspense>
      </section>

      <Footer />
    </main>
  );
}
