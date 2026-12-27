import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { MakersDirectory } from "@/components/makers/MakersDirectory";
import { MakersDirectoryClient } from "@/components/makers/MakersDirectoryClient";
import { createPageMetadata } from "@/lib/seo";
import { makerDirectory } from "@/data/vermont100Makers";

export const revalidate = 3600;

export const metadata: Metadata = createPageMetadata({
  title: "Vermont Makers Directory | MadeInVT",
  description: "Browse Vermont's maker directory with craft, town, region, and editorial-status filters.",
  path: "/makers",
});

export default function MakersPage() {
  const allMakers = [...makerDirectory];

  return (
    <main className="min-h-screen bg-(--color-cream) text-(--color-slate)">
      <Navbar />

      <section className="border-b border-[#d7cbb3] bg-[#10261e] py-14 text-[#f8f2e4]">
        <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-(--color-maple-gold)">MadeInVT Directory</p>
          <h1 className="mt-3 text-4xl font-semibold md:text-5xl">Vermont Makers</h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-slate-200">
            The directory includes the Vermont 100 editorial catalog and drafted statewide maker records. Profiles marked Research are basic and not verified.
          </p>
          <p className="mt-4 text-sm font-semibold text-[#f8f2e4]">
            <Link href="/categories" className="underline underline-offset-4">Categories</Link>
            {" · "}
            <Link href="/regions" className="underline underline-offset-4">Regions</Link>
            {" · "}
            <Link href="/businesses" className="underline underline-offset-4">Studio listings</Link>
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-8 px-6 py-10 sm:px-8 lg:px-10">
        <Suspense fallback={<MakersDirectory makers={allMakers} />}>
          <MakersDirectoryClient makers={allMakers} />
        </Suspense>
      </section>

      <Footer />
    </main>
  );
}
