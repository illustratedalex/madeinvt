import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { BusinessesDirectory } from "@/components/public/BusinessesDirectory";
import { BusinessesDirectoryClient } from "@/components/public/BusinessesDirectoryClient";
import { Badge } from "@/components/ui";
import {
  getBusinessListingFilterCategories,
  getBusinessListingTowns,
} from "@/lib/businessListings";
import { getBusinessListingsWithLiveClaimStatus } from "@/lib/businessListings.server";
import { createPageMetadata } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = createPageMetadata({
  title: "Vermont Studios & Makers | MadeInVT",
  description: "Browse Vermont maker studios, artisan workshops, and craft businesses that owners can claim and improve over time.",
  path: "/businesses",
});

export default async function BusinessesPage() {
  const listings = await getBusinessListingsWithLiveClaimStatus();
  const towns = getBusinessListingTowns();
  const categories = getBusinessListingFilterCategories();

  return (
    <main className="min-h-screen bg-(--color-cream) text-(--color-slate)">
      <Navbar />

      <section className="border-b border-(--color-pine)/20 bg-gradient-to-br from-[#12241d] via-[#1f3b2f] to-[#405d4c] text-(--color-cream)">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-(--color-maple-gold)">MadeInVT Directory</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-6xl">Vermont studios and makers.</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-200">
            This is the public directory foundation. Listings can start basic, then get claimed, verified, and improved over time.
          </p>
          <p className="mt-3 text-sm font-medium text-slate-200/95">Find your studio, then choose Claim this listing. Basic listings are unclaimed and not verified.</p>
          <p className="mt-4 text-sm font-semibold text-[#f8f2e4]">
            <Link href="/categories" className="underline underline-offset-4">Categories</Link>
            {" · "}
            <Link href="/regions" className="underline underline-offset-4">Regions</Link>
            {" · "}
            <Link href="/guides" className="underline underline-offset-4">Guides</Link>
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Badge variant="featured">Not paid placement</Badge>
            <Badge variant="subtle" className="border-white/20 bg-white/10 text-white">Beta directory · details may be incomplete</Badge>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-8 px-6 py-10 sm:px-8 lg:px-10">
        <Suspense fallback={<BusinessesDirectory listings={listings} towns={towns} categories={categories} />}>
          <BusinessesDirectoryClient listings={listings} towns={towns} categories={categories} />
        </Suspense>
      </section>

      <Footer />
    </main>
  );
}
