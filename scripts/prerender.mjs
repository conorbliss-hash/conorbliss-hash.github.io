// Pre-renders the home page into dist/index.html so the shipped HTML carries the
// real content (for crawlers, link previews, and a fast first paint before JS runs).
// Runs after `vite build` (client) and `vite build --ssr` (server entry).
import { readFile, writeFile, rm, mkdir, access } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const ssrDir = path.join(root, "dist-ssr");

const { render, renderTool, renderBlogIndex, renderBlogPost, blog } = await import(pathToFileURL(path.join(ssrDir, "entry-server.js")).href);

const template = await readFile(path.join(dist, "index.html"), "utf8");
const marker = '<div id="root"></div>';
if (!template.includes(marker)) {
  throw new Error(`prerender: could not find ${marker} in dist/index.html`);
}

const appHtml = render("/");
if (!appHtml.includes("<h1")) {
  throw new Error("prerender: rendered markup has no <h1>; refusing to ship an empty page");
}

const html = template.replace(marker, `<div id="root">${appHtml}</div>`);
await writeFile(path.join(dist, "index.html"), html);
// GitHub Pages serves 404.html for unknown paths; main.tsx re-renders the right route client-side.
await writeFile(path.join(dist, "404.html"), html);
// Intelligence on Tap gets its own pre-rendered page and meta, so shared links preview correctly
// and GitHub Pages serves it with a 200 instead of the 404 fallback.
const toolHtml = renderTool();
if (!toolHtml.includes("<h1")) {
  throw new Error("prerender: Intelligence on Tap rendered without an <h1>");
}
const toolTitle = "Your customers are asking how you use AI. Can your website answer? | Customer AI review check";
const toolDesc =
  "Free: draft answers to the 20 AI questions your customers' security and procurement reviewers ask, written from your own website, ready to paste into your next questionnaire.";
const toolPage = template
  .replace(marker, `<div id="root">${toolHtml}</div>`)
  .replace(/<title>[^<]*<\/title>/, `<title>${toolTitle} | Conor Bliss</title>`)
  .replace(/(<meta name="description" content=")[^"]*(")/, `$1${toolDesc}$2`)
  .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${toolTitle}$2`)
  .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${toolDesc}$2`)
  .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${toolTitle}$2`)
  .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${toolDesc}$2`)
  .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1https://conorbliss.com/intelligence-on-tap/$2`)
  .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1https://conorbliss.com/og-intelligence-on-tap.png$2`)
  .replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1https://conorbliss.com/og-intelligence-on-tap.png$2`)
  .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1https://conorbliss.com/intelligence-on-tap/$2`);
// Public since 19 Nov 2026 (was noindex during the private beta).
await mkdir(path.join(dist, "intelligence-on-tap"), { recursive: true });
await writeFile(path.join(dist, "intelligence-on-tap", "index.html"), toolPage);
console.log(`prerender: wrote dist/intelligence-on-tap/index.html (${(toolPage.length / 1024).toFixed(1)} kB)`);

// Blog: /blog/ and /blog/<slug>/ get their own pre-rendered pages and meta, plus an RSS feed and a sitemap.
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const withMeta = (body, { title, desc, url, image, imageAlt, type = "website", article }) => {
  const t = esc(title);
  const d = esc(blog.metaDescription(desc));
  // Posts also carry their publish date and a BlogPosting record, so search engines can show the date.
  const articleHead = article
    ? `    <meta property="article:published_time" content="${article.date}" />\n    <script type="application/ld+json">${JSON.stringify({
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: article.title,
        description: blog.metaDescription(desc),
        datePublished: article.date,
        image,
        url,
        mainEntityOfPage: url,
        author: { "@type": "Person", name: "Conor Bliss", url: blog.site },
      }).replace(/</g, "\\u003c")}</script>\n`
    : "";
  const out = template
    .replace(marker, `<div id="root">${body}</div>`)
    .replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${d}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${t}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${d}$2`)
    .replace(/(<meta property="og:type" content=")[^"]*(")/, `$1${type}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${t}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${d}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${image}$2`)
    .replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${image}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:image" content="[^"]*" \/>\n)/, (m) => (imageAlt ? `${m}    <meta property="og:image:alt" content="${esc(imageAlt)}" />\n    <meta name="twitter:image:alt" content="${esc(imageAlt)}" />\n` : m))
    .replace("</head>", () => `    <link rel="alternate" type="application/rss+xml" title="Conor Bliss: Writing" href="${blog.site}/blog/feed.xml" />\n${articleHead}  </head>`);
  for (const [k, v] of [["og:title", t], ["og:url", url], ["og:image", image], ["canonical", url]]) {
    if (!out.includes(v)) throw new Error(`prerender: ${k} missing for ${url}`);
  }
  return out;
};

// Social preview per post: public/blog/<slug>/og.jpg (1200x630, made by sync-blog.mjs), else the cover.
const exists = (f) => access(f).then(() => true, () => false);
const ogImage = async (p) => ((await exists(path.join(dist, "blog", p.slug, "og.jpg"))) ? `/blog/${p.slug}/og.jpg` : p.cover);
const featured = blog.posts.find((p) => p.slug === blog.featuredSlug) ?? blog.posts[0];

const blogIndexHtml = renderBlogIndex();
if (!blogIndexHtml.includes("<h1")) throw new Error("prerender: /blog rendered without an <h1>");
await mkdir(path.join(dist, "blog"), { recursive: true });
await writeFile(
  path.join(dist, "blog", "index.html"),
  withMeta(blogIndexHtml, { title: blog.title, desc: blog.description, url: `${blog.site}/blog/`, image: featured ? `${blog.site}${await ogImage(featured)}` : `${blog.site}/og-image.jpg`, imageAlt: featured?.title }),
);
for (const p of blog.posts) {
  const body = renderBlogPost(p.slug);
  if (!body.includes("<h1") || !body.includes(p.title.slice(0, 20).replace(/'/g, "&#x27;"))) {
    throw new Error(`prerender: /blog/${p.slug} rendered without its title`);
  }
  await mkdir(path.join(dist, "blog", p.slug), { recursive: true });
  await writeFile(
    path.join(dist, "blog", p.slug, "index.html"),
    withMeta(body, { title: `${p.title} | Conor Bliss`, desc: p.description, url: `${blog.site}/blog/${p.slug}/`, image: `${blog.site}${await ogImage(p)}`, imageAlt: p.title, type: "article", article: p }),
  );
}

const rfc822 = (d) => new Date(`${d}T08:00:00Z`).toUTCString();
const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Conor Bliss: Writing</title>
    <link>${blog.site}/blog/</link>
    <description>${esc(blog.description)}</description>
    <language>en</language>
    <atom:link href="${blog.site}/blog/feed.xml" rel="self" type="application/rss+xml" />
${blog.posts
  .map(
    (p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${blog.site}/blog/${p.slug}/</link>
      <guid isPermaLink="true">${blog.site}/blog/${p.slug}/</guid>
      <pubDate>${rfc822(p.date)}</pubDate>
      <description>${esc(p.description)}</description>
      <content:encoded xmlns:content="http://purl.org/rss/1.0/modules/content/"><![CDATA[${p.html.replace(/(src|href)="\//g, `$1="${blog.site}/`).replace(/]]>/g, "]]]]><![CDATA[>")}]]></content:encoded>
    </item>`,
  )
  .join("\n")}
  </channel>
</rss>
`;
await writeFile(path.join(dist, "blog", "feed.xml"), feed);

const urls = [
  [`${blog.site}/`, null],
  [`${blog.site}/intelligence-on-tap/`, null],
  [`${blog.site}/blog/`, blog.posts[0]?.date],
  ...blog.posts.map((p) => [`${blog.site}/blog/${p.slug}/`, p.date]),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, d]) => `  <url><loc>${u}</loc>${d ? `<lastmod>${d}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`;
await writeFile(path.join(dist, "sitemap.xml"), sitemap);
console.log(`prerender: wrote dist/blog/ (${blog.posts.length} posts), dist/blog/feed.xml and dist/sitemap.xml`);

await rm(ssrDir, { recursive: true, force: true });

console.log(`prerender: wrote dist/index.html (${(html.length / 1024).toFixed(1)} kB) and dist/404.html`);
