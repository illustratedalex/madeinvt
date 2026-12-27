"use client";

import { useSearchParams } from "next/navigation";
import { SearchResults } from "@/components/search/SearchResults";
import type { SearchResult } from "@/types/Search";

export function SearchResultsClient({ index }: { index: SearchResult[] }) {
  const searchParams = useSearchParams();
  return <SearchResults index={index} q={searchParams.get("q") ?? undefined} />;
}
