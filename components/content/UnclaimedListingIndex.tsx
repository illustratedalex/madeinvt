import Link from "next/link";
import { Badge } from "@/components/ui";
import { getBusinessListingCategoryIcon } from "@/lib/businessListings";
import type { BusinessListing } from "@/types/BusinessListing";

export function UnclaimedListingIndex({
  listings,
  heading,
}: {
  listings: BusinessListing[];
  heading: string;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">{heading}</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600">
          {listings.length} basic {listings.length === 1 ? "listing" : "listings"}. Each one is unclaimed and not verified by MadeInVT.
        </p>
      </div>
      <div className="space-y-4">
        {listings.map((listing) => (
          <article key={listing.id} className="rounded-[24px] border border-[#e8dfc8] bg-white p-5 shadow-sm">
            <div className="flex flex-wrap gap-2">
              <Badge variant="subtle">Basic Listing</Badge>
              <Badge variant="subtle">Unclaimed</Badge>
              <Badge variant="subtle">Not verified</Badge>
            </div>
            <h3 className="mt-3 text-xl font-semibold text-slate-900">
              <Link href={`/businesses/${listing.slug}`} className="underline-offset-4 hover:underline">
                {listing.name}
              </Link>
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {getBusinessListingCategoryIcon(listing.category)} {listing.category} · {listing.town}, {listing.county}
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-700">{listing.description}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold">
              <Link href={`/businesses/${listing.slug}`} className="text-[#1f3b2f] underline underline-offset-4">
                View listing
              </Link>
              {listing.website ? (
                <a href={listing.website} className="text-[#1f3b2f] underline underline-offset-4" rel="noreferrer" target="_blank">
                  Website
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
