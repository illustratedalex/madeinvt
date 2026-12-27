import { ArticleCard } from "@/components/public/ArticleCard";
import type { Article } from "@/types/Article";

export function GuidesDirectory({
  articles,
  q,
  type: typeParam,
  category: categoryParam,
}: {
  articles: Article[];
  q?: string;
  type?: string;
  category?: string;
}) {
  const search = q?.trim().toLowerCase() ?? "";
  const type = typeParam?.trim().toLowerCase() || "all";
  const category = categoryParam?.trim().toLowerCase() || "all";

  const featuredArticles = articles.filter((article) => article.featured).slice(0, 3);
  const articleTypes = [...new Set(articles.map((article) => article.articleType))].sort((a, b) => a.localeCompare(b));
  const categories = [...new Set(articles.flatMap((article) => (Array.isArray(article.categories) ? article.categories : [])))].sort((a, b) => a.localeCompare(b));

  const filtered = articles.filter((article) => {
    const haystack = `${article.title} ${article.subtitle} ${article.excerpt} ${article.author} ${(Array.isArray(article.categories) ? article.categories : []).join(" ")} ${(Array.isArray(article.tags) ? article.tags : []).join(" ")}`.toLowerCase();
    const matchesSearch = !search || haystack.includes(search);
    const matchesType = type === "all" || article.articleType.toLowerCase() === type;
    const matchesCategory = category === "all" || (Array.isArray(article.categories) && article.categories.some((item) => item.toLowerCase() === category));
    return matchesSearch && matchesType && matchesCategory;
  });

  return (
    <>
      <form className="grid gap-4 rounded-[24px] border border-[#e8dfc8] bg-white/80 p-4 shadow-sm md:grid-cols-3">
        <input name="q" defaultValue={q ?? ""} placeholder="Search guides" className="h-12 rounded-full border border-[#d7cbb3] bg-white px-4 text-sm text-slate-700 outline-none" />
        <select name="type" defaultValue={typeParam ?? "all"} className="h-12 rounded-full border border-[#d7cbb3] bg-white px-4 text-sm text-slate-700 outline-none">
          <option value="all">All article types</option>
          {articleTypes.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select name="category" defaultValue={categoryParam ?? "all"} className="h-12 rounded-full border border-[#d7cbb3] bg-white px-4 text-sm text-slate-700 outline-none">
          <option value="all">All categories</option>
          {categories.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <button type="submit" className="md:col-span-3 rounded-full bg-[#1f3b2f] px-5 py-3 text-sm font-semibold text-[#f8f2e4]">Apply filters</button>
      </form>

      {featuredArticles.length ? (
        <section className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-(--color-pine)">Featured stories</p>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {featuredArticles.map((article) => <ArticleCard key={article.id} article={article} />)}
          </div>
        </section>
      ) : null}

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-2">
          <h2 className="text-3xl font-semibold text-slate-900">Story desk</h2>
          <p className="text-sm text-slate-600">{filtered.length} result{filtered.length === 1 ? "" : "s"}</p>
        </div>

        {filtered.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((article) => <ArticleCard key={article.id} article={article} />)}
          </div>
        ) : (
          <div className="rounded-[24px] border border-[#e8dfc8] bg-white p-6 text-sm leading-7 text-slate-700 shadow-sm">No published stories match this filter set yet.</div>
        )}
      </section>
    </>
  );
}
