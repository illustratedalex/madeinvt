"use client";

import { useSearchParams } from "next/navigation";
import { PlacesDirectory } from "@/components/public/PlacesDirectory";
import type { Place } from "@/types/Place";

export function PlacesDirectoryClient({ places }: { places: Place[] }) {
  const searchParams = useSearchParams();
  return (
    <PlacesDirectory
      places={places}
      q={searchParams.get("q") ?? undefined}
      type={searchParams.get("type") ?? undefined}
      category={searchParams.get("category") ?? undefined}
    />
  );
}
