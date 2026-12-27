import type { Metadata } from "next";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { FeatureGate } from "@/components/FeatureGate";
import { ComingSoon } from "@/components/public/ComingSoon";
import { PlacesDirectory } from "@/components/public/PlacesDirectory";
import { PlacesDirectoryClient } from "@/components/public/PlacesDirectoryClient";
import { createPageMetadata } from "@/lib/seo";
import { getPlaces } from "@/repositories/PlaceRepository";

export const revalidate = 3600;

export const metadata: Metadata = createPageMetadata({
  title: "Explore Vermont Makers | MadeInVT",
  description: "Browse handcrafted goods, artisan studios, woodworkers, potters, and local makers across Vermont.",
  path: "/places",
});

export default async function PlacesPage() {
  const loadedPlaces = await getPlaces();
  const safePlaces = Array.isArray(loadedPlaces) ? loadedPlaces : [];
  const allPublished = safePlaces.filter((place) => place.status === "published");

  return (
    <FeatureGate
      flag="publicPlaces"
      fallback={
        <ComingSoon
          title="Makers Directory Is On The Way"
          description="We are shaping a richer public maker experience with editorial highlights, seasonal context, and cleaner discovery tools."
          eyebrow="Public Makers"
        />
      }
    >
    <main className="min-h-screen bg-(--color-cream) text-(--color-slate)">
      <Navbar />

      <section className="relative overflow-hidden border-b border-(--color-pine)/20 bg-gradient-to-br from-[#12241d] via-[#1f3b2f] to-[#3d5d4b] text-(--color-cream)">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-(--color-maple-gold)">MadeInVT Directory</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-6xl">Find makers worth the visit.</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-200">
            Explore handpicked Vermont artisans, studios, and makers — from woodworkers and potters to maple producers and fiber artists.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-8 px-6 py-10 sm:px-8 lg:px-10">
        <Suspense fallback={<PlacesDirectory places={allPublished} />}>
          <PlacesDirectoryClient places={allPublished} />
        </Suspense>
      </section>

      <Footer />
    </main>
    </FeatureGate>
  );
}
