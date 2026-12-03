import fs from "fs";
import path from "path";
import type { Article, ArticleStatus, ArticleType } from "@/types/Article";
import { asBoolean, asString, asStringList, firstParagraph, splitFrontmatter } from "@/lib/content/parseFrontmatter";

const CONTENT_ROOT = path.join(process.cwd(), "content", "madeinvt");

export type MadeInVtEditorialPage = {
  slug: string;
  title: string;
  status: string;
  body: string;
  description: string;
  categories: string[];
  counties: string[];
};

const ARTICLE_TYPES = new Set<ArticleType>(["guide", "story", "list", "itinerary", "news"]);
const ARTICLE_STATUSES = new Set<ArticleStatus>(["draft", "review", "scheduled", "published", "archived"]);

function readMarkdownFiles(directory: string) {
  if (!fs.existsSync(directory)) return [];
  return fs
    .readdirSync(directory)
    .filter((file) => file.endsWith(".md"))
    .sort()
    .map((file) => fs.readFileSync(path.join(directory, file), "utf8"));
}

function toEditorialPage(raw: string): MadeInVtEditorialPage | null {
  const { data, body } = splitFrontmatter(raw);
  const slug = asString(data.slug);
  const title = asString(data.title);
  if (!slug || !title) return null;

  const description = firstParagraph(body);
  return {
    slug,
    title,
    status: asString(data.status) || "draft",
    body: body.trim(),
    description,
    categories: asStringList(data.categories),
    counties: asStringList(data.counties),
  };
}

function loadPages(folder: string) {
  return readMarkdownFiles(path.join(CONTENT_ROOT, folder))
    .map(toEditorialPage)
    .filter((page): page is MadeInVtEditorialPage => page !== null)
    .sort((left, right) => left.title.localeCompare(right.title));
}

let categoryPages: MadeInVtEditorialPage[] | null = null;
let regionPages: MadeInVtEditorialPage[] | null = null;

export function getCategoryPages() {
  categoryPages ??= loadPages("categories");
  return categoryPages;
}

export function getCategoryPage(slug: string) {
  return getCategoryPages().find((page) => page.slug === slug) ?? null;
}

export function getRegionPages() {
  regionPages ??= loadPages("regions");
  return regionPages;
}

export function getRegionPage(slug: string) {
  return getRegionPages().find((page) => page.slug === slug) ?? null;
}

export function getAboutPage() {
  const raw = fs.readFileSync(path.join(CONTENT_ROOT, "pages", "about.md"), "utf8");
  const page = toEditorialPage(raw);
  if (!page) throw new Error("Missing MadeInVT about page.");
  return page;
}

export function getFaqPage() {
  const raw = fs.readFileSync(path.join(CONTENT_ROOT, "pages", "faq.md"), "utf8");
  const page = toEditorialPage(raw);
  if (!page) throw new Error("Missing MadeInVT FAQ page.");
  return page;
}

function isoDate(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value}T00:00:00.000Z`;
  return value;
}

function toDraftGuide(raw: string): Article | null {
  const { data, body } = splitFrontmatter(raw);
  const slug = asString(data.slug);
  const title = asString(data.title);
  const articleType = asString(data.articleType);
  const status = asString(data.status);
  if (!slug || !title || !ARTICLE_TYPES.has(articleType as ArticleType) || !ARTICLE_STATUSES.has(status as ArticleStatus)) {
    return null;
  }

  const tags = asStringList(data.tags);
  const targetKeyword = asString(data.targetKeyword);
  if (targetKeyword && !tags.includes(targetKeyword)) tags.push(targetKeyword);

  return {
    id: asString(data.id) || `draft-${slug}`,
    slug,
    title,
    subtitle: asString(data.subtitle),
    excerpt: asString(data.excerpt),
    body: body.trim(),
    articleType: articleType as ArticleType,
    status: status as ArticleStatus,
    author: asString(data.author) || "MadeInVT Editorial",
    featuredImage: asString(data.featuredImage),
    gallery: asStringList(data.gallery),
    relatedPlaces: asStringList(data.relatedPlaces),
    relatedCollections: asStringList(data.relatedCollections),
    relatedEvents: asStringList(data.relatedEvents),
    categories: asStringList(data.categories),
    tags,
    featured: asBoolean(data.featured),
    seoTitle: asString(data.seoTitle) || title,
    seoDescription: asString(data.seoDescription) || asString(data.excerpt),
    createdAt: isoDate(asString(data.createdAt)),
    updatedAt: isoDate(asString(data.updatedAt)),
    publishedAt: asString(data.publishedAt),
  };
}

let draftGuides: Article[] | null = null;

export function getDraftGuides() {
  if (!draftGuides) {
    draftGuides = readMarkdownFiles(path.join(CONTENT_ROOT, "guides"))
      .map(toDraftGuide)
      .filter((article): article is Article => article !== null)
      .sort((left, right) => left.title.localeCompare(right.title));
  }
  return draftGuides;
}

export function getDraftGuideBySlug(slug: string) {
  return getDraftGuides().find((article) => article.slug === slug) ?? null;
}

export function getDraftContentPaths() {
  return [
    "/categories",
    ...getCategoryPages().map((page) => `/categories/${page.slug}`),
    "/regions",
    ...getRegionPages().map((page) => `/regions/${page.slug}`),
    "/faq",
    ...getDraftGuides().map((article) => `/guides/${article.slug}`),
  ];
}
