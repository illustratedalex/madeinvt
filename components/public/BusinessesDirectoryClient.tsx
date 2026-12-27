"use client";

import { useSearchParams } from "next/navigation";
import { BusinessesDirectory } from "@/components/public/BusinessesDirectory";
import type { BusinessListing } from "@/types/BusinessListing";

export function BusinessesDirectoryClient({
  listings,
  towns,
  categories,
}: {
  listings: BusinessListing[];
  towns: string[];
  categories: string[];
}) {
  const searchParams = useSearchParams();
  return (
    <BusinessesDirectory
      listings={listings}
      towns={towns}
      categories={categories}
      town={searchParams.get("town") ?? undefined}
      category={searchParams.get("category") ?? undefined}
      claimed={searchParams.get("claimed") ?? undefined}
      verified={searchParams.get("verified") ?? undefined}
      foundingPartner={searchParams.get("foundingPartner") ?? undefined}
    />
  );
}
