import type { Metadata } from "next";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { FeatureGate } from "@/components/FeatureGate";
import { ComingSoon } from "@/components/public/ComingSoon";
import { CollectionsDirectory } from "@/components/public/CollectionsDirectory";
import { CollectionsDirectoryClient } from "@/components/public/CollectionsDirectoryClient";
import { createPageMetadata } from "@/lib/seo";
import { getCollections } from "@/lib/repositories/collectionRepository";

export const revalidate = 3600;

export const metadata: Metadata = createPageMetadata({
  title: "Maker Collections for Vermont",
  description: "Explore curated maker collections by craft, season, and editorial focus.",
  path: "/collections",
});

export default async function CollectionsPage() {
  const loadedCollections = await getCollections();
  const safeCollections = Array.isArray(loadedCollections) ? loadedCollections : [];
  const allPublished = safeCollections.filter((collection) => collection.status === "published");

  return (
    <FeatureGate
      flag="publicCollections"
      fallback={
        <ComingSoon
          title="Collections Are Being Expanded"
          description="Our team is rolling out richer maker collections, deeper studio storytelling, and better editorial curation."
          eyebrow="Public Collections"
        />
      }
    >
    <main className="min-h-screen bg-(--color-cream) text-(--color-slate)">
      <Navbar />

      <section className="relative overflow-hidden border-b border-(--color-pine)/20 bg-gradient-to-br from-[#12241d] via-[#1f3b2f] to-[#3d5d4b] text-(--color-cream)">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-(--color-maple-gold)">MadeInVT Collections</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-6xl">Discover curated maker collections.</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-200">
            Explore holiday gifts, pottery, woodworkers, and handcrafted collections built around Vermont makers.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-8 px-6 py-10 sm:px-8 lg:px-10">
        <Suspense fallback={<CollectionsDirectory collections={allPublished} />}>
          <CollectionsDirectoryClient collections={allPublished} />
        </Suspense>
      </section>

      <Footer />
    </main>
    </FeatureGate>
  );
}
