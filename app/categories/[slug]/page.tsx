import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { MarkdownBody } from "@/components/content/MarkdownBody";
import { UnclaimedListingIndex } from "@/components/content/UnclaimedListingIndex";
import { makerDirectory } from "@/data/vermont100Makers";
import { getDraftMakerListingsForCategories } from "@/lib/businessListings";
import { getCategoryPage, getCategoryPages, getRegionPages } from "@/lib/content/madeinvtContent";
import { stripLeadingHeading } from "@/lib/content/parseFrontmatter";
import { createPageMetadata } from "@/lib/seo";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getCategoryPages().map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getCategoryPage(slug);
  if (!page) {
    return createPageMetadata({
      title: "Category Not Found | MadeInVT",
      description: "This maker category is not available.",
      path: `/categories/${slug}`,
    });
  }

  return createPageMetadata({
    title: `${page.title} | MadeInVT`,
    description: page.description,
    path: `/categories/${page.slug}`,
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const page = getCategoryPage(slug);
  if (!page) notFound();

  const listings = getDraftMakerListingsForCategories(page.categories);
  const counties = new Set(listings.map((listing) => listing.county));
  const regions = getRegionPages().filter((region) => region.counties.some((county) => counties.has(county)));
  // Home Decor is also an import fallback, not a reliable craft-specific match.
  const makerCrafts = [...new Set(makerDirectory.map((maker) => maker.category))]
    .filter((craft) => craft !== "Home Decor" && page.categories.includes(craft))
    .sort((a, b) => a.localeCompare(b));

  return (
    <main className="min-h-screen bg-(--color-cream) text-(--color-slate)">
      <Navbar />
      <article className="mx-auto max-w-3xl space-y-8 px-6 py-10 sm:px-8 lg:px-10">
        <header className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1f3b2f]">Draft category</p>
          <h1 className="text-4xl font-semibold text-slate-900">{page.title}</h1>
          <p className="text-sm font-semibold text-[#1f3b2f]">
            <Link href="/categories" className="underline underline-offset-4">All categories</Link>
            {" · "}
            <Link href="/regions" className="underline underline-offset-4">Regions</Link>
            {" · "}
            <Link href="/makers" className="underline underline-offset-4">Maker directory</Link>
          </p>
        </header>
        <MarkdownBody markdown={stripLeadingHeading(page.body)} />
        <section aria-label="Related directory links" className="space-y-3 rounded-[24px] border border-[#e8dfc8] bg-white p-5">
          <h2 className="text-xl font-semibold text-slate-900">Explore related listings</h2>
          {regions.length > 0 && <div className="flex flex-wrap gap-3 text-sm font-semibold text-[#1f3b2f]">
            {regions.map((region) => <Link key={region.slug} href={`/regions/${region.slug}`} className="underline underline-offset-4">{region.title}</Link>)}
          </div>}
          {makerCrafts.length > 0 && <div className="flex flex-wrap gap-3 text-sm font-semibold text-[#1f3b2f]">
            {makerCrafts.map((craft) => <Link key={craft} href={`/makers?craft=${encodeURIComponent(craft)}`} className="underline underline-offset-4">{craft} maker profiles</Link>)}
          </div>}
          <Link href="/businesses" className="text-sm font-semibold text-[#1f3b2f] underline underline-offset-4">Browse the full business directory</Link>
        </section>
        <UnclaimedListingIndex listings={listings} heading="Unclaimed listings" />
      </article>
      <Footer />
    </main>
  );
}
