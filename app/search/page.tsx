import type { Metadata } from "next";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { SearchResults } from "@/components/search/SearchResults";
import { SearchResultsClient } from "@/components/search/SearchResultsClient";
import { getSearchIndex } from "@/lib/search/SearchService";
import { createPageMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = createPageMetadata({
  title: "Search MadeInVT | Makers, studios, collections, and stories",
  description: "Search Vermont makers, studios, collections, stories, and events.",
  path: "/search",
});

export default async function SearchPage() {
  const index = await getSearchIndex();

  return (
    <main className="min-h-screen bg-(--color-cream) text-(--color-slate)">
      <Navbar />
      <Suspense fallback={<SearchResults index={index} />}>
        <SearchResultsClient index={index} />
      </Suspense>
      <Footer />
    </main>
  );
}
