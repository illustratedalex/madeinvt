"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

function PlaceUpgradeNoticeInner() {
  const searchParams = useSearchParams();
  if (searchParams.get("upgrade") !== "business-only") {
    return null;
  }

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm font-medium text-amber-900">
      Listing upgrades are only available for business listings.
    </div>
  );
}

export function PlaceUpgradeNotice() {
  return (
    <Suspense fallback={null}>
      <PlaceUpgradeNoticeInner />
    </Suspense>
  );
}
