import type { Metadata } from "next";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { DealsDirectory } from "@/components/public/DealsDirectory";
import { DealsDirectoryClient } from "@/components/public/DealsDirectoryClient";
import { createPageMetadata } from "@/lib/seo";
import { getFeaturedDeals, getPublishedDeals } from "@/repositories/DealRepository";

export const revalidate = 3600;

export const metadata: Metadata = createPageMetadata({
  title: "Vermont Deals",
  description: "Browse active Vermont partner discounts, packages, and seasonal offers.",
  path: "/deals",
});

export default async function DealsPage() {
  const loadedDeals = await getPublishedDeals();
  const deals = Array.isArray(loadedDeals) ? loadedDeals : [];
  const loadedFeaturedDeals = await getFeaturedDeals();
  const featuredDeals = (Array.isArray(loadedFeaturedDeals) ? loadedFeaturedDeals : []).slice(0, 3);

  return (
    <main className="min-h-screen bg-(--color-cream) text-(--color-slate)">
      <Navbar />

      <section className="relative overflow-hidden border-b border-(--color-pine)/20 bg-linear-to-br from-[#12241d] via-[#1f3b2f] to-[#3d5d4b] text-(--color-cream)">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-(--color-maple-gold)">Partner offers</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-6xl">Deals across Vermont.</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-200">Find active discounts, packages, and curated local offers from trusted partners.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-8 px-6 py-10 sm:px-8 lg:px-10">
        <Suspense fallback={<DealsDirectory deals={deals} featuredDeals={featuredDeals} />}>
          <DealsDirectoryClient deals={deals} featuredDeals={featuredDeals} />
        </Suspense>
      </section>

      <Footer />
    </main>
  );
}
