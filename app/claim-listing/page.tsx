import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { ClaimListingClient, type ClaimListingView } from "@/components/claims/ClaimListingClient";
import { getBusinessListings } from "@/lib/businessListings";
import { isBusinessPlaceType } from "@/lib/businessClaims";
import { isFeatureEnabled } from "@/lib/featureFlags";
import { getPlaces } from "@/repositories/PlaceRepository";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Claim Listing | MadeInVT",
  description: "Business ownership claim form.",
  robots: { index: false, follow: false },
};

export default async function ClaimListingPage() {
  const businessPortalEnabled = await isFeatureEnabled("businessPortal");
  const [places, businessListings] = await Promise.all([
    getPlaces(),
    Promise.resolve(getBusinessListings()),
  ]);

  const listingsBySlug = new Map<string, ClaimListingView>();

  for (const listing of businessListings) {
    listingsBySlug.set(listing.slug, {
      id: listing.id,
      slug: listing.slug,
      name: listing.name,
      type: "business_listing",
      address: listing.address || "Address not yet confirmed",
      townLine: `${listing.town}, ${listing.county}`,
      publicHref: `/businesses/${listing.slug}`,
      publicLabel: "listing",
    });
  }

  for (const place of places) {
    if (!isBusinessPlaceType(place.placeType) || place.status !== "published") {
      continue;
    }
    listingsBySlug.set(place.slug, {
      id: place.id,
      slug: place.slug,
      name: place.name,
      type: "place_listing",
      address: place.address,
      townLine: `${place.city}, ${place.state} ${place.zip}`,
      publicHref: `/places/${place.slug}`,
      publicLabel: "place page",
    });
  }

  return (
    <main className="min-h-screen bg-(--color-cream) text-(--color-slate)">
      <Navbar />

      <section className="mx-auto max-w-4xl space-y-6 px-6 py-10 sm:px-8 lg:px-10">
        <Suspense
          fallback={
            <p className="text-sm text-slate-600">
              Choose a studio listing and select Claim this listing to start a claim.{" "}
              <Link href="/businesses" className="font-semibold text-[#1f3b2f] underline underline-offset-4">Browse studios</Link>
            </p>
          }
        >
          <ClaimListingClient listings={[...listingsBySlug.values()]} businessPortalEnabled={businessPortalEnabled} />
        </Suspense>
      </section>

      <Footer />
    </main>
  );
}
