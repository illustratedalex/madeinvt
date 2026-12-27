"use client";

import { useSearchParams } from "next/navigation";
import { GuidesDirectory } from "@/components/public/GuidesDirectory";
import type { Article } from "@/types/Article";

export function GuidesDirectoryClient({ articles }: { articles: Article[] }) {
  const searchParams = useSearchParams();
  return (
    <GuidesDirectory
      articles={articles}
      q={searchParams.get("q") ?? undefined}
      type={searchParams.get("type") ?? undefined}
      category={searchParams.get("category") ?? undefined}
    />
  );
}
