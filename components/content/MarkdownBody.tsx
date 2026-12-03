import type { ReactNode } from "react";

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\)|https?:\/\/[^\s)]+)/g;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let matchIndex = 0;

  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > lastIndex) nodes.push(text.slice(lastIndex, index));
    const token = match[0];
    const key = `${keyPrefix}-${matchIndex}`;
    if (token.startsWith("**")) {
      nodes.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("[")) {
      const linked = token.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      const href = linked?.[2] ?? "";
      nodes.push(
        <a key={key} href={href} className="font-semibold text-[#1f3b2f] underline underline-offset-4" rel="noreferrer" target="_blank">
          {linked?.[1] ?? token}
        </a>,
      );
    } else {
      const href = token.replace(/[.,;:]+$/, "");
      const trailing = token.slice(href.length);
      nodes.push(
        <a key={key} href={href} className="font-semibold text-[#1f3b2f] underline underline-offset-4" rel="noreferrer" target="_blank">
          {href}
        </a>,
      );
      if (trailing) nodes.push(trailing);
    }
    lastIndex = index + token.length;
    matchIndex += 1;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

export function MarkdownBody({ markdown }: { markdown: string }) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  let blockIndex = 0;

  function flushParagraph() {
    if (!paragraph.length) return;
    const text = paragraph.join(" ");
    blocks.push(
      <p key={`p-${blockIndex}`} className="text-base leading-8 text-slate-700">
        {renderInline(text, `p-${blockIndex}`)}
      </p>,
    );
    paragraph = [];
    blockIndex += 1;
  }

  function flushList() {
    if (!list.length) return;
    const items = list;
    blocks.push(
      <ul key={`ul-${blockIndex}`} className="list-disc space-y-2 pl-5 text-base leading-8 text-slate-700">
        {items.map((item, index) => (
          <li key={`li-${blockIndex}-${index}`}>{renderInline(item, `li-${blockIndex}-${index}`)}</li>
        ))}
      </ul>,
    );
    list = [];
    blockIndex += 1;
  }

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    const heading = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (heading) {
      flushParagraph();
      flushList();
      const level = heading[1].length;
      const text = heading[2];
      const className = level === 1
        ? "text-3xl font-semibold text-slate-900"
        : level === 2
          ? "pt-2 text-2xl font-semibold text-slate-900"
          : "text-xl font-semibold text-slate-900";
      const content = renderInline(text, `h-${blockIndex}`);
      blocks.push(
        level === 1 ? <h2 key={`h-${blockIndex}`} className={className}>{content}</h2>
          : level === 2 ? <h2 key={`h-${blockIndex}`} className={className}>{content}</h2>
            : <h3 key={`h-${blockIndex}`} className={className}>{content}</h3>,
      );
      blockIndex += 1;
      continue;
    }

    if (trimmed.startsWith("- ")) {
      flushParagraph();
      list.push(trimmed.slice(2).trim());
      continue;
    }

    flushList();
    paragraph.push(trimmed);
  }

  flushParagraph();
  flushList();

  return <div className="space-y-4">{blocks}</div>;
}
