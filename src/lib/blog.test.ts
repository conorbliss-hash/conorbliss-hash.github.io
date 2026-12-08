import { describe, expect, it } from "vitest";
import { getPost, metaDescription, parseFrontmatter, parsePost, posts } from "./blog";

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
