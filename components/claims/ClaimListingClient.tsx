"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ClaimForm } from "@/components/claims/ClaimForm";

export type ClaimListingView = {
  id: string;
  slug: string;
  name: string;
  type: string;
  address: string;
  townLine: string;
  publicHref: string;
  publicLabel: string;
};

export function ClaimListingClient({
  listings,
  businessPortalEnabled,
}: {
  listings: ClaimListingView[];
  businessPortalEnabled: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const listingSlug = (searchParams.get("listing") ?? "").trim();
  const listing = listings.find((entry) => entry.slug === listingSlug) ?? null;

  useEffect(() => {
    if (!listingSlug) {
      router.replace("/businesses");
    }
  }, [listingSlug, router]);

  if (!listingSlug) {
    return (
      <p className="text-sm text-slate-600">
        Redirecting to studio listings…{" "}
        <Link href="/businesses" className="font-semibold text-[#1f3b2f] underline underline-offset-4">Browse studios</Link>
      </p>
    );
  }

  if (!businessPortalEnabled || !listing) {
    return (
      <div className="rounded-[30px] border border-[#e8dfc8] bg-white/70 p-6">
        <h1 className="text-3xl font-semibold text-slate-900">Listing not available</h1>
        <p className="mt-3 text-sm leading-7 text-slate-700">This claim form is not available for the requested listing.</p>
        <Link href="/businesses" className="mt-4 inline-flex text-sm font-semibold text-[#1f3b2f] underline underline-offset-4">
          Back to studio listings
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-[30px] border border-[#e8dfc8] bg-white/70 p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1f3b2f]">Business Portal</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Claim {listing.name}</h1>
        <p className="mt-3 text-sm leading-7 text-slate-700">
          Claiming is currently free. Submit your request and MadeInVT will manually review it before granting edit access.
        </p>
        <div className="mt-4 text-sm text-slate-600">
          <p>{listing.address}</p>
          <p>{listing.townLine}</p>
        </div>
        <Link href={listing.publicHref} className="mt-4 inline-flex text-sm font-semibold text-[#1f3b2f] underline underline-offset-4">
          Back to listing
        </Link>
      </div>

      <ClaimForm listing={{ id: listing.id, slug: listing.slug, name: listing.name, type: listing.type, publicHref: listing.publicHref, publicLabel: listing.publicLabel }} />
    </>
  );
}
