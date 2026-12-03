import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { MarkdownBody } from "@/components/content/MarkdownBody";
import { UnclaimedListingIndex } from "@/components/content/UnclaimedListingIndex";
import { getDraftMakerListingsForCounties } from "@/lib/businessListings";
import { getRegionPage, getRegionPages } from "@/lib/content/madeinvtContent";
import { stripLeadingHeading } from "@/lib/content/parseFrontmatter";
import { createPageMetadata } from "@/lib/seo";

type RegionPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getRegionPages().map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: RegionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getRegionPage(slug);
  if (!page) {
    return createPageMetadata({
      title: "Region Not Found | MadeInVT",
      description: "This maker region is not available.",
      path: `/regions/${slug}`,
    });
  }

  return createPageMetadata({
    title: `${page.title} | MadeInVT`,
    description: page.description,
    path: `/regions/${page.slug}`,
  });
}

export default async function RegionPage({ params }: RegionPageProps) {
  const { slug } = await params;
  const page = getRegionPage(slug);
  if (!page) notFound();

  const listings = getDraftMakerListingsForCounties(page.counties);

  return (
    <main className="min-h-screen bg-(--color-cream) text-(--color-slate)">
      <Navbar />
      <article className="mx-auto max-w-3xl space-y-8 px-6 py-10 sm:px-8 lg:px-10">
        <header className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1f3b2f]">Draft region</p>
          <h1 className="text-4xl font-semibold text-slate-900">{page.title}</h1>
          <p className="text-sm text-slate-600">{page.counties.join(", ")}</p>
          <p className="text-sm font-semibold text-[#1f3b2f]">
            <Link href="/regions" className="underline underline-offset-4">All regions</Link>
            {" · "}
            <Link href="/categories" className="underline underline-offset-4">Categories</Link>
          </p>
        </header>
        <MarkdownBody markdown={stripLeadingHeading(page.body)} />
        <UnclaimedListingIndex listings={listings} heading="Unclaimed listings in these counties" />
      </article>
      <Footer />
    </main>
  );
}
