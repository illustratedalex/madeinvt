"use client";

import { useSearchParams } from "next/navigation";
import { CollectionsDirectory } from "@/components/public/CollectionsDirectory";
import type { Collection } from "@/types/Collection";

export function CollectionsDirectoryClient({ collections }: { collections: Collection[] }) {
  const searchParams = useSearchParams();
  return (
    <CollectionsDirectory
      collections={collections}
      q={searchParams.get("q") ?? undefined}
      season={searchParams.get("season") ?? undefined}
      audience={searchParams.get("audience") ?? undefined}
    />
  );
}
