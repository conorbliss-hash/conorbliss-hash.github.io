import { Marked, type Tokens } from "marked";

// Posts live in src/content/blog/<slug>/index.md (copied in by scripts/sync-blog.mjs);
// their images are served from public/blog/<slug>/.
export type PostMeta = {
  slug: string;
  title: string;
  standfirst: string;
  date: string; // YYYY-MM-DD
  cover: string; // absolute path, e.g. /blog/<slug>/cover.jpg
  medium?: string;
  description: string; // standfirst, or the opening paragraph when a post has none
  minutes: number;
};
export type Post = PostMeta & { html: string };

export const SITE = "https://conorbliss.com";
// Newsletter signup URL (e.g. Substack). The signup box on posts is hidden while this is empty.
export const NEWSLETTER_URL = "https://conorbliss.substack.com";

const escapeAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Minimal YAML frontmatter: one `key: value` per line, values optionally double-quoted. */
export const parseFrontmatter = (raw: string): { data: Record<string, string>; body: string } => {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: raw };
  const data: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_]+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if (v.startsWith('"') && v.endsWith('"') && v.length >= 2) v = v.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    data[kv[1]] = v;
  }
  return { data, body: raw.slice(m[0].length) };
};

const assetUrl = (slug: string, href: string) => (/^(https?:)?\//.test(href) ? href : `/blog/${slug}/${href}`);

export const renderMarkdown = (slug: string, body: string): string => {
  const md = new Marked({ gfm: true });
  md.use({
    renderer: {
      // The post title is the page's h1, so the posts' ### section headings become h2s.
      heading({ tokens, depth }: Tokens.Heading) {
        const level = Math.max(2, Math.min(6, depth - 1));
        return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
      },
      image({ href, text }: Tokens.Image) {
        const src = assetUrl(slug, href);
        if (/\.mp4$/i.test(href)) {
          return `<video src="${escapeAttr(src)}" autoplay muted loop playsinline aria-label="${escapeAttr(text)}"></video>`;
        }
        return `<img src="${escapeAttr(src)}" alt="${escapeAttr(text)}" loading="lazy" decoding="async">`;
      },
      link({ href, tokens }: Tokens.Link) {
        const inner = this.parser.parseInline(tokens);
        const external = /^https?:\/\//.test(href) && !href.startsWith(SITE);
        return `<a href="${escapeAttr(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${inner}</a>`;
      },
    },
  });
  return md.parse(body, { async: false }) as string;
};

const files = import.meta.glob("../content/blog/*/index.md", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

/** First prose paragraph as plain text, cut at a sentence end near 200 characters. */
export const openingText = (body: string): string => {
  const para = body.split(/\n\s*\n/).map((b) => b.trim()).find((b) => b && !/^(!\[|#|>|[-*] |\d+\. |---)/.test(b)) ?? "";
  const text = para.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "").replace(/\s+/g, " ").trim();
  if (text.length <= 200) return text;
  const cut = text.slice(0, 200).match(/^.*[.!?](?=\s)/)?.[0];
  return cut && cut.length > 80 ? cut : `${text.slice(0, 197).replace(/\s+\S*$/, "")}…`;
};

/** Search-result description: the full text when it fits in 160 characters, else cut at a sentence end or a word, with an ellipsis. */
export const metaDescription = (text: string, max = 160): string => {
  if (text.length <= max) return text;
  const sentence = text.slice(0, max).match(/^.*[.!?](?=\s)/)?.[0];
  if (sentence && sentence.length >= 70) return sentence;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[,;:]$/, "")}…`;
};

export const parsePost = (raw: string, fallbackSlug: string): Post => {
  const { data, body } = parseFrontmatter(raw);
  const slug = data.slug || fallbackSlug;
  const words = body.replace(/!\[[^\]]*\]\([^)]*\)/g, "").split(/\s+/).filter(Boolean).length;
  return {
    slug,
    title: data.title ?? slug,
    standfirst: data.standfirst ?? "",
    date: data.date ?? "",
    cover: data.cover ? assetUrl(slug, data.cover) : "",
    medium: data.medium || undefined,
    description: data.standfirst || openingText(body),
    minutes: Math.max(1, Math.round(words / 230)),
    html: renderMarkdown(slug, body),
  };
};

export const posts: Post[] = Object.entries(files)
  .map(([p, raw]) => parsePost(raw, p.split("/").at(-2)!))
  .sort((a, b) => b.date.localeCompare(a.date));

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);

export const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
