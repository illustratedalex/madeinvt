"use client";

import { useSearchParams } from "next/navigation";
import { DealsDirectory } from "@/components/public/DealsDirectory";
import type { Deal } from "@/types/Deal";

export function DealsDirectoryClient({ deals, featuredDeals }: { deals: Deal[]; featuredDeals: Deal[] }) {
  const searchParams = useSearchParams();
  return (
    <DealsDirectory
      deals={deals}
      featuredDeals={featuredDeals}
      q={searchParams.get("q") ?? undefined}
      type={searchParams.get("type") ?? undefined}
      category={searchParams.get("category") ?? undefined}
    />
  );
}
