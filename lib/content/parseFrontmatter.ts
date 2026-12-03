export type FrontmatterValue = string | boolean | string[];

function unquote(value: string) {
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1);
  }
  return value;
}

function parseArray(value: string): string[] {
  const body = value.slice(1, -1).trim();
  if (!body) return [];
  return body
    .split(",")
    .map((item) => unquote(item.trim()))
    .filter(Boolean);
}

const LIST_KEYS = new Set([
  "categories",
  "counties",
  "tags",
  "gallery",
  "relatedPlaces",
  "relatedCollections",
  "relatedEvents",
]);

export function parseFrontmatterValue(raw: string, key = ""): FrontmatterValue {
  const value = raw.trim();
  if (value === "true") return true;
  if (value === "false") return false;
  if (value === "[]") return [];
  if (value.startsWith("[") && value.endsWith("]")) return parseArray(value);
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return unquote(value);
  }
  if (LIST_KEYS.has(key) && value.includes(",")) {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }
  return value;
}

export function splitFrontmatter(raw: string) {
  const trimmed = raw.replace(/^\uFEFF/, "");
  if (!trimmed.startsWith("---")) {
    return { data: {} as Record<string, FrontmatterValue>, body: trimmed };
  }

  const end = trimmed.indexOf("\n---", 3);
  if (end === -1) {
    return { data: {} as Record<string, FrontmatterValue>, body: trimmed };
  }

  const block = trimmed.slice(3, end).trim();
  const body = trimmed.slice(end + 4).replace(/^\r?\n/, "");
  const data: Record<string, FrontmatterValue> = {};

  for (const line of block.split(/\r?\n/)) {
    const separator = line.indexOf(":");
    if (separator === -1) continue;
    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1);
    if (!key) continue;
    data[key] = parseFrontmatterValue(value, key);
  }

  return { data, body };
}

export function asString(value: FrontmatterValue | undefined) {
  return typeof value === "string" ? value.trim() : "";
}

export function asStringList(value: FrontmatterValue | undefined) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim()) return [value.trim()];
  return [];
}

export function asBoolean(value: FrontmatterValue | undefined) {
  return value === true;
}

export function firstParagraph(markdown: string) {
  const lines = markdown
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#") && !line.startsWith("- "));
  return lines[0] ?? "";
}

export function stripLeadingHeading(markdown: string) {
  return markdown.replace(/^\s*#\s+[^\n]+\n*/, "");
}
