import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "./App";
import IntelligenceOnTap from "./pages/IntelligenceOnTap";
import Blog, { BLOG_DESC, BLOG_TITLE } from "./pages/Blog";
import { BlogPostView } from "./pages/BlogPost";
import { FEATURED_SLUG, metaDescription, posts, SITE } from "./lib/blog";

// Blog metadata for prerender.mjs (pages, RSS, sitemap).
export const blog = {
  site: SITE,
  metaDescription,
  featuredSlug: FEATURED_SLUG,
  title: BLOG_TITLE,
  description: BLOG_DESC,
  posts: posts.map(({ html, ...meta }) => ({ ...meta, html })),
};

export function renderBlogIndex() {
  return renderToString(
    <StrictMode>
      <StaticRouter location="/blog/">
        <Blog />
      </StaticRouter>
    </StrictMode>,
  );
}

export function renderBlogPost(slug: string) {
  return renderToString(
    <StrictMode>
      <StaticRouter location={`/blog/${slug}/`}>
        <BlogPostView slug={slug} />
      </StaticRouter>
    </StrictMode>,
  );
}

// Lazy routes render nothing on the server, so the tool page is rendered directly.
export function renderTool() {
  return renderToString(
    <StrictMode>
      <StaticRouter location="/intelligence-on-tap">
        <IntelligenceOnTap />
      </StaticRouter>
    </StrictMode>,
  );
}

export function render(url: string) {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
}
