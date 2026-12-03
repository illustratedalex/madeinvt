import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { MarkdownBody } from "@/components/content/MarkdownBody";
import { getFaqPage } from "@/lib/content/madeinvtContent";
import { stripLeadingHeading } from "@/lib/content/parseFrontmatter";
import { createPageMetadata } from "@/lib/seo";

const page = getFaqPage();

export const metadata: Metadata = createPageMetadata({
  title: `${page.title} | MadeInVT`,
  description: page.description,
  path: "/faq",
});

export default function FaqPage() {
  return (
    <main className="min-h-screen bg-(--color-cream) text-(--color-slate)">
      <Navbar />
      <article className="mx-auto max-w-3xl space-y-6 px-6 py-10 sm:px-8 lg:px-10">
        <header className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1f3b2f]">Draft</p>
          <h1 className="text-4xl font-semibold text-slate-900">{page.title}</h1>
        </header>
        <MarkdownBody markdown={stripLeadingHeading(page.body)} />
      </article>
      <Footer />
    </main>
  );
}
