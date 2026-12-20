import { parse } from "node-html-parser";

/** Pages with a shorter Notion text are thin content: they get noindex and stay out of the sitemap. */
const MIN_INDEXED_WORDS = 100;

/** "Kâtip Framework: Nodejs" -> "katip-framework-nodejs" */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/ı/g, "i")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isIndexable(html: string): boolean {
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean);
  return words.length >= MIN_INDEXED_WORDS;
}

/** Two projects with one slug would silently overwrite each other's page. */
export function assertUniqueSlugs(projects: { name: string; slug: string }[]): void {
  const names = new Map<string, string>();
  for (const { name, slug } of projects) {
    const other = names.get(slug);
    if (!slug || other !== undefined) {
      throw new Error(
        `Project "${name}" needs a unique page URL, got "/projects/${slug}/"` +
          (other === undefined ? "" : ` (already used by "${other}")`) +
          ". Rename it in Notion.",
      );
    }
    names.set(slug, name);
  }
}

/** Clean up a Notion body for a standalone page. */
export function toPageHtml(html: string, cover: string | null): string {
  const root = parse(html);
  // The project name is the only h1.
  for (const h1 of root.querySelectorAll("h1")) h1.tagName = "h2";
  for (const p of root.querySelectorAll("p")) {
    if (p.text.trim() === "Tech stack") p.tagName = "h2";
  }
  // Notion heading anchors are empty links, which screen readers announce without a name.
  for (const a of root.querySelectorAll("h2 a, h3 a")) {
    if (!a.text.trim()) a.remove();
  }
  // The page already shows the cover at the top.
  for (const img of root.querySelectorAll("img")) {
    if (img.getAttribute("src") === cover) img.remove();
  }
  return root.toString();
}
