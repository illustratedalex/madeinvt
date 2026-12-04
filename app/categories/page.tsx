import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { getDraftMakerListingsForCategories } from "@/lib/businessListings";
import { getCategoryPages } from "@/lib/content/madeinvtContent";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Vermont Maker, Shopping & Business Categories | MadeInVT",
  description: "Explore Vermont directory categories including local shops, craft studios, food makers, museums and attractions. Browse by category or region.",
  path: "/categories",
});

export default function CategoriesPage() {
  const pages = getCategoryPages();

  return (
    <main className="min-h-screen bg-(--color-cream) text-(--color-slate)">
      <Navbar />
      <section className="mx-auto max-w-5xl space-y-6 px-6 py-10 sm:px-8 lg:px-10">
        <header className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1f3b2f]">Draft directory</p>
          <h1 className="text-4xl font-semibold text-slate-900">Explore Vermont by category</h1>
          <p className="max-w-3xl text-base leading-8 text-slate-700">
            Browse {pages.length} categories of shops, makers, studios and places to visit. Draft listings are basic, unclaimed and unverified.
          </p>
          <p className="flex flex-wrap gap-4 text-sm font-semibold text-[#1f3b2f]">
            <Link href="/categories/shopping" className="underline underline-offset-4">Shopping</Link>
            <Link href="/regions" className="underline underline-offset-4">Browse regions</Link>
            <Link href="/businesses" className="underline underline-offset-4">All businesses</Link>
            <Link href="/makers" className="underline underline-offset-4">Maker directory</Link>
          </p>
        </header>
        <div className="grid gap-4">
          {pages.map((page) => {
            const count = getDraftMakerListingsForCategories(page.categories).length;
            return (
              <article key={page.slug} className="rounded-[24px] border border-[#e8dfc8] bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Draft · {count} listings</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">
                  <Link href={`/categories/${page.slug}`} className="underline-offset-4 hover:underline">{page.title}</Link>
                </h2>
                <p className="mt-2 text-sm leading-7 text-slate-700">{page.description}</p>
              </article>
            );
          })}
        </div>
      </section>
      <Footer />
    </main>
  );
}
