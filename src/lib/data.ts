import { parse } from "node-html-parser";
import { CASE_STUDIES, type CaseStudy } from "./caseStudies";
import { buildCopy, type Copy } from "./copy";
import { assertUniqueSlugs, isIndexable, slugify } from "./projectPage";
import { assertServicePages, SERVICE_PAGES, type ServicePage } from "./servicePages";

// Source of truth. The site rebuilds itself from this endpoint on every build.
const ORIGIN = "https://old.farukcan.dev";
const REMOTE_URL = `${ORIGIN}/api.json`;
const PROJECTS_DB_ID = "59410d89-1e49-4c5a-b22d-6a892432ee04";
const SERVICES_DB_ID = "9f578cf4-b88c-4462-b01a-8b8974bfceae";

export type Social = {
  label: string;
  href: string;
  handle: string;
};

export type SkillSection = {
  title: string;
  bodyHtml: string;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  /** Notion page body as HTML (from api.json `parsedContent`). */
  parsedContent: string;
  status: string;
  statusColor: string;
  tags: { name: string; color: string }[];
  link: string | null;
  date: string | null;
  priority: number;
  /** File/emoji/external icon URL (from api.json `iconURL`), or null. */
  icon: string | null;
  /** Notion native icon name when `icon.type === "icon"` (no iconURL). */
  iconName: string | null;
  /** Notion icon color name (e.g. "gray", "blue"). */
  iconColor: string;
  cover: string | null;
  /** Page URL: /projects/{slug}/. Follows the Notion name. */
  slug: string;
  /** False for thin pages: noindex and not in the sitemap. */
  indexable: boolean;
  caseStudy: CaseStudy | null;
};

export type Service = {
  id: string;
  name: string;
  description: string;
  priority: number;
  /** Notion native icon name (e.g. "code"), or null when unset. */
  iconName: string | null;
  /** Notion icon color name (e.g. "gray", "orange"). */
  iconColor: string;
  /** Hand-written page at /services/{slug}/, or null when the service has none. */
  page: ServicePage | null;
};

export type ServicesSection = {
  title: string;
  description: string;
  hideTitle: boolean;
  items: Service[];
};

export type SiteData = Copy & {
  name: string;
  role: string;
  footer: string;
  twitterUsername: string;
  socials: Social[];
  skills: SkillSection[];
  techTags: string[];
  projects: Project[];
  services: ServicesSection;
  categories: string[];
  stats: { value: string; label: string }[];
  generatedAt: string;
};

// Notion select/multi-select color names -> hex used across badges.
const NOTION_COLORS: Record<string, string> = {
  default: "#86868b",
  gray: "#86868b",
  brown: "#a2845e",
  orange: "#ff9500",
  yellow: "#ffd60a",
  green: "#34c759",
  blue: "#2997ff",
  purple: "#bf5af2",
  pink: "#ff2d55",
  red: "#ff453a",
};

function color(name: string | undefined): string {
  return NOTION_COLORS[name ?? "default"] ?? NOTION_COLORS.default;
}

// Notion assets are served as absolute paths on the origin.
function absUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  if (url.startsWith("/")) return ORIGIN + url;
  return url;
}

/** Strip html wrapper and absolutize `/assets/` paths in Notion HTML. */
function normalizeParsedContent(html: string | null | undefined): string {
  if (!html) return "";
  const match = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  let body = (match ? match[1] : html).trim();
  body = body.replace(
    /\b(src|href)=(["'])(\/assets\/)/gi,
    `$1=$2${ORIGIN}$3`,
  );
  // Embeds (YouTube etc.) load only when scrolled near.
  return body.replace(/<iframe\b/gi, '<iframe loading="lazy"');
}

/**
 * Card/preview copy: decode entities (e.g. &#39; → ') and strip tags
 * so raw markup like <a href="..."> never appears as plain text.
 */
function htmlToPlainText(html: string | null | undefined): string {
  if (!html) return "";
  const root = parse(`<div>${html}</div>`);
  return root.text.replace(/\s+/g, " ").trim();
}

async function loadRaw(): Promise<unknown> {
  const res = await fetch(REMOTE_URL);
  if (!res.ok) throw new Error(`api.json responded ${res.status}`);
  return await res.json();
}

const SOCIAL_MAP: { match: string; label: string }[] = [
  { match: "linkedin.com", label: "LinkedIn" },
  { match: "github.com", label: "GitHub" },
  { match: "gitlab.com", label: "GitLab" },
  { match: "hackerrank.com", label: "HackerRank" },
  { match: "npmjs.com", label: "NPM" },
  { match: "cal.com", label: "Contact" },
];

function extractSocials(homeContent: string, twitter: string): Social[] {
  const root = parse(homeContent);
  const socials: Social[] = [];
  const seen = new Set<string>();
  for (const a of root.querySelectorAll("a")) {
    const href = a.getAttribute("href") ?? "";
    const entry = SOCIAL_MAP.find((s) => href.includes(s.match));
    if (!entry || seen.has(entry.label)) continue;
    seen.add(entry.label);
    socials.push({ label: entry.label, href, handle: a.text.trim() });
  }
  if (twitter) {
    socials.push({
      label: "Twitter",
      href: `https://twitter.com/${twitter}`,
      handle: `@${twitter}`,
    });
  }
  return socials;
}

function extractSkills(homeContent: string): SkillSection[] {
  const root = parse(homeContent);
  const sections: SkillSection[] = [];
  for (const details of root.querySelectorAll("details")) {
    const summary = details.querySelector("summary");
    const title = summary ? summary.text.replace(/\s+/g, " ").trim() : "";
    if (!title) continue;
    if (summary) summary.remove();
    // Notion page links (/games) are pages on the old site only; here they are hashes.
    const bodyHtml = details.innerHTML
      .trim()
      .replace(/href="\/([\w-]+)\/?"/g, 'href="#$1"');
    sections.push({ title, bodyHtml });
  }
  return sections;
}

function mapProjects(list: any[]): Project[] {
  return list
    .map((row): Project => {
      const props = row.properties ?? {};
      const name = props.Name?.title?.[0]?.plain_text ?? "Untitled";
      const status = props.Status?.select?.name ?? "";
      const statusColor = color(props.Status?.select?.color);
      const tags = (props.Tags?.multi_select ?? []).map((t: any) => ({
        name: t.name,
        color: color(t.color),
      }));
      const description = htmlToPlainText(row.frontmatter?.firstParagraphs);
      const parsedContent = normalizeParsedContent(row.parsedContent);
      const { name: iconName, color: iconColor } = parseNotionIcon(row.icon);
      return {
        id: row.id,
        name,
        description,
        parsedContent,
        status,
        statusColor,
        tags,
        link: props.Link?.url ?? null,
        date: props.Date?.date?.start ?? null,
        priority: props.Priority?.number ?? 0,
        // File/emoji icons ship as iconURL; native Notion icons only have icon.name.
        icon: absUrl(row.iconURL),
        iconName,
        iconColor,
        cover: absUrl(row.coverURL),
        slug: slugify(name),
        indexable: isIndexable(parsedContent),
        caseStudy: CASE_STUDIES[row.id] ?? null,
      };
    })
    .filter((p) => p.status !== "Removed")
    .sort((a, b) => {
      const aPublished = a.status === "Published" ? 1 : 0;
      const bPublished = b.status === "Published" ? 1 : 0;
      if (aPublished !== bPublished) return bPublished - aPublished;
      return b.priority - a.priority;
    });
}

/** Read Notion native page icon: { type: "icon", icon: { name, color } }. */
function parseNotionIcon(icon: unknown): {
  name: string | null;
  color: string;
} {
  if (!icon || typeof icon !== "object") return { name: null, color: "gray" };
  const node = icon as {
    type?: string;
    icon?: { name?: string; color?: string };
  };
  if (node.type === "icon" && node.icon) {
    return {
      name: node.icon.name ?? null,
      color: node.icon.color ?? "gray",
    };
  }
  return { name: null, color: "gray" };
}

function richTextPlain(richText: unknown): string {
  if (!Array.isArray(richText)) return "";
  return richText
    .map((t: { plain_text?: string }) => t.plain_text ?? "")
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

function mapServices(list: any[]): Service[] {
  return (
    list
      .map((row): Service => {
        const props = row.properties ?? {};
        const name = props.Name?.title?.[0]?.plain_text ?? "Untitled";
        const description = richTextPlain(props.Description?.rich_text);
        const { name: iconName, color: iconColor } = parseNotionIcon(row.icon);
        return {
          id: row.id,
          name,
          description,
          priority: props.Priority?.number ?? Number.POSITIVE_INFINITY,
          iconName,
          iconColor,
          page: SERVICE_PAGES[row.id] ?? null,
        };
      })
      // DatabaseSort=Priority — lower number first; name tie-break for stability.
      .sort((a, b) => a.priority - b.priority || a.name.localeCompare(b.name))
  );
}

function mapServicesSection(raw: any): ServicesSection {
  const page = (raw.nav ?? []).find(
    (n: { title?: string }) => n.title === "Services",
  );
  const fm = page?.frontmatter ?? {};
  return {
    title: fm.title ?? page?.title ?? "Services",
    description: (fm.desc ?? "").trim(),
    hideTitle: Boolean(fm.hideTitle),
    items: mapServices(raw.databases?.[SERVICES_DB_ID]?.list ?? []),
  };
}

export async function getSiteData(): Promise<SiteData> {
  const raw = (await loadRaw()) as any;
  const config = raw.configuration ?? {};
  const homeContent: string = raw.homePage?.content ?? "";
  const projects = mapProjects(raw.databases?.[PROJECTS_DB_ID]?.list ?? []);
  assertUniqueSlugs(projects);
  const services = mapServicesSection(raw);
  assertServicePages(services.items.map((s) => s.id));

  const categories = Array.from(
    new Set(projects.flatMap((p) => p.tags.map((t) => t.name))),
  ).sort();

  const techTags = Array.from(
    new Set(projects.flatMap((p) => p.tags.map((t) => t.name))),
  );

  const gameCount = projects.filter((p) =>
    p.tags.some((t) => t.name === "Game"),
  ).length;

  const twitterUsername = (config.twitter_username ?? "").replace(/^@/, "");

  const name: string = config.title ?? "Faruk Can";
  const role = "Software Engineer";

  return {
    name,
    role,
    ...buildCopy(name, role, projects.length, gameCount),
    footer: config.footer_description ?? "",
    twitterUsername,
    socials: extractSocials(homeContent, twitterUsername),
    skills: extractSkills(homeContent),
    techTags,
    projects,
    services,
    categories,
    stats: [
      { value: "10+", label: "Years Experience" },
      { value: `${projects.length}`, label: "Projects" },
      { value: `${gameCount}+`, label: "Games Shipped" },
      { value: "6+", label: "Programming Languages" },
    ],
    generatedAt: new Date().toISOString(),
  };
}
