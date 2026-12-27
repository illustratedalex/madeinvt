import type { Metadata } from "next";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { GuidesDirectory } from "@/components/public/GuidesDirectory";
import { GuidesDirectoryClient } from "@/components/public/GuidesDirectoryClient";
import { getDraftGuides } from "@/lib/content/madeinvtContent";
import { createPageMetadata } from "@/lib/seo";
import { getPublishedArticles } from "@/repositories/ArticleRepository";

export const revalidate = 3600;

export const metadata: Metadata = createPageMetadata({
  title: "MadeInVT Stories",
  description: "Browse maker stories, workshop visits, and editorial craft notes across Vermont.",
  path: "/guides",
});

export default async function GuidesPage() {
  const loadedArticles = await getPublishedArticles();
  const publishedArticles = Array.isArray(loadedArticles) ? loadedArticles : [];
  const draftSlugs = new Set(publishedArticles.map((article) => article.slug));
  const articles = [...publishedArticles, ...getDraftGuides().filter((article) => !draftSlugs.has(article.slug))];

  return (
    <main className="min-h-screen bg-(--color-cream) text-(--color-slate)">
      <Navbar />

      <section className="relative overflow-hidden border-b border-(--color-pine)/20 bg-gradient-to-br from-[#12241d] via-[#1f3b2f] to-[#3d5d4b] text-(--color-cream)">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-(--color-maple-gold)">MadeInVT Guides</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-6xl">Editorial stories for Vermont makers.</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-200">Find maker stories, behind-the-bench notes, and workshop-focused reporting curated by the MadeInVT editorial team.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-8 px-6 py-10 sm:px-8 lg:px-10">
        <Suspense fallback={<GuidesDirectory articles={articles} />}>
          <GuidesDirectoryClient articles={articles} />
        </Suspense>
      </section>

      <Footer />
    </main>
  );
}
