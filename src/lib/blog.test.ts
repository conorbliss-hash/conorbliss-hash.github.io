import { describe, expect, it } from "vitest";
import { FEATURED_SLUG, THEMES, featuredPost, getPost, shareLinks, splitAtMiddle, metaDescription, parseFrontmatter, parsePost, posts, postsByTheme, type PostMeta } from "./blog";

describe("blog", () => {
  it("keeps search descriptions within 160 characters", () => {
    expect(metaDescription("Short.")).toBe("Short.");
    const long = "First sentence is here and it runs on for quite a while so it is long enough. " + "word ".repeat(40);
    expect(metaDescription(long)).toBe("First sentence is here and it runs on for quite a while so it is long enough.");
    const out = metaDescription("x".repeat(10) + " word".repeat(60));
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith("…")).toBe(true);
    for (const p of posts) expect(metaDescription(p.description).length).toBeLessThanOrEqual(160);
  });

  it("parses quoted frontmatter values", () => {
    const { data, body } = parseFrontmatter('---\ntitle: "Hours saved \\"aren\'t\\" a result"\nmedium: \ndate: 2026-12-02\n---\nBody');
    expect(data.title).toBe('Hours saved "aren\'t" a result');
    expect(data.medium).toBe("");
    expect(data.date).toBe("2026-12-02");
    expect(body).toBe("Body");
  });

  it("renders images, video and headings for the post", () => {
    const p = parsePost("---\nslug: x\ncover: c.jpg\n---\n![Alt text](a.jpg)\n\n![Moving](m.mp4)\n\n### Section\n\n[link](https://example.com)", "x");
    expect(p.cover).toBe("/blog/x/c.jpg");
    expect(p.html).toContain('<img src="/blog/x/a.jpg" alt="Alt text" loading="lazy"');
    expect(p.html).toContain('<video src="/blog/x/m.mp4" autoplay muted loop playsinline');
    expect(p.html).toContain("<h2>Section</h2>");
    expect(p.html).toContain('target="_blank" rel="noopener noreferrer"');
    expect(p.medium).toBeUndefined();
  });

  it("loads the exported posts newest first, each with title, standfirst, date and cover", () => {
    expect(posts.length).toBeGreaterThanOrEqual(5);
    const dates = posts.map((p) => p.date);
    expect([...dates].sort().reverse()).toEqual(dates);
    for (const p of posts) {
      expect(p.title && p.description && p.cover).toBeTruthy();
      expect(p.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(p.html).not.toContain("source_file");
    }
    expect(getPost("hours-saved-by-ai-arent-a-result")?.title).toBe("Hours saved by AI aren’t a result");
  });
});

describe("blog themes", () => {
  const meta = (slug: string, theme?: string): PostMeta => ({ slug, theme, title: slug, standfirst: "", date: "", cover: "", description: "", minutes: 1 });
  it("groups in theme order, listed order within a theme, unknown themes last", () => {
    const all = [meta("new-one", "Where AI pays"), meta("ai-speeds-up-the-work-not-the-results", "Where AI pays"), meta("x", "Other"), meta("ai-spend-flattened-usage-hasnt", "Where AI pays"), meta("your-list-of-ai-systems-needs-monitoring", "Proving AI is under control")];
    expect(postsByTheme(all).map((g) => [g.name, g.posts.map((p) => p.slug)])).toEqual([
      ["Where AI pays", ["ai-spend-flattened-usage-hasnt", "ai-speeds-up-the-work-not-the-results", "new-one"]],
      ["Proving AI is under control", ["your-list-of-ai-systems-needs-monitoring"]],
      ["More writing", ["x"]],
    ]);
  });
  it("every theme's listed slug is a real post", () => {
    for (const t of THEMES) for (const s of t.order) expect(getPost(s), s).toBeTruthy();
  });
  it("every post shows exactly once", () => {
    expect(postsByTheme().flatMap((g) => g.posts.map((p) => p.slug)).sort()).toEqual(posts.map((p) => p.slug).sort());
  });
});

describe("blog featured, share and mid-post split", () => {
  it("the featured slug is a real post", () => {
    expect(getPost(FEATURED_SLUG)).toBeTruthy();
    expect(featuredPost()?.slug).toBe(FEATURED_SLUG);
  });
  it("builds plain LinkedIn and X share links to the canonical URL", () => {
    const l = shareLinks({ slug: "a-post", title: "Spend & usage?" });
    expect(l.url).toBe("https://conorbliss.com/blog/a-post/");
    expect(l.linkedin).toBe("https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fconorbliss.com%2Fblog%2Fa-post%2F");
    expect(l.x).toBe("https://x.com/intent/post?url=https%3A%2F%2Fconorbliss.com%2Fblog%2Fa-post%2F&text=Spend%20%26%20usage%3F");
  });
  it("splits after a top-level paragraph near the middle, never inside a quote", () => {
    expect(splitAtMiddle("<p>a</p>\n<p>b</p>\n")).toBeNull();
    const html = "<p>one</p>\n<p>two</p>\n<blockquote>\n<p>q1</p>\n<p>q2</p>\n</blockquote>\n<p>three</p>\n<p>four</p>\n<p>five</p>\n<p>six</p>\n";
    const [a, b] = splitAtMiddle(html)!;
    expect(a + b).toBe(html);
    expect((a.match(/<blockquote/g) ?? []).length).toBe((a.match(/<\/blockquote>/g) ?? []).length);
    expect(a.endsWith("</p>\n")).toBe(true);
    for (const p of posts) {
      const parts = splitAtMiddle(p.html);
      if (parts) expect(parts.join("")).toBe(p.html);
    }
  });
});
