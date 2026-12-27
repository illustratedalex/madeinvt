"use client";

import { useSearchParams } from "next/navigation";
import { MakersDirectory } from "@/components/makers/MakersDirectory";
import type { Vermont100Maker } from "@/types/Vermont100Maker";

export function MakersDirectoryClient({ makers }: { makers: Vermont100Maker[] }) {
  const searchParams = useSearchParams();

  return (
    <MakersDirectory
      makers={makers}
      craft={searchParams.get("craft") ?? undefined}
      town={searchParams.get("town") ?? undefined}
      region={searchParams.get("region") ?? undefined}
      ships={searchParams.get("ships") ?? undefined}
      studioVisits={searchParams.get("studioVisits") ?? undefined}
      customOrders={searchParams.get("customOrders") ?? undefined}
      status={searchParams.get("status") ?? undefined}
    />
  );
}
