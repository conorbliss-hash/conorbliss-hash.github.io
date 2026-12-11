import { useEffect } from "react";
import { Link } from "react-router-dom";

import Navbar from "@/components/portfolio/Navbar";
import Footer from "@/components/portfolio/Footer";
import { trackPageview } from "@/lib/analytics";
import { Star } from "lucide-react";

import { SubscribeLine } from "@/components/blog/BlogBits";
import { FEATURED_SLUG, featuredPost, formatDate, posts, postsByTheme } from "@/lib/blog";

export const BLOG_TITLE = "Writing | Conor Bliss";
export const BLOG_DESC = "Notes from my work getting AI into production and making it pay: operating models, measurement and governance.";

const Blog = () => {
  useEffect(() => {
    document.title = BLOG_TITLE;
    trackPageview();
  }, []);

  const featured = featuredPost();
  // The featured post sits in the "Start here" card instead of its theme section, so every post shows once.
  const groups = postsByTheme(posts.filter((p) => p.slug !== FEATURED_SLUG));

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="section-container pt-28 pb-16 md:pt-32">
        <header className="mb-10 max-w-2xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">Writing</p>
          <h1 className="font-display text-[32px] font-semibold leading-tight md:text-5xl">
            <span className="text-gradient">Writing about my work with AI</span>
          </h1>
          <p className="mt-4 text-muted-foreground">{BLOG_DESC}</p>
          <p className="mt-2 text-sm">
            <a href="/blog/feed.xml" className="text-primary hover:underline">
              RSS feed
            </a>
          </p>
        </header>

        {featured && (
          <section aria-labelledby="start-here" className="mb-8">
            <Link
              to={`/blog/${featured.slug}/`}
              className="group grid overflow-hidden rounded-lg border border-border bg-background shadow-sm transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 md:grid-cols-2"
            >
              {featured.cover && (
                <div className="aspect-[16/10] overflow-hidden border-b border-border bg-white md:border-b-0 md:border-r">
                  <img src={featured.cover} alt="" className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]" />
                </div>
              )}
              <div className="flex flex-col justify-center p-6 md:p-8">
                <h2 id="start-here" className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
                  <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" /> Start here
                </h2>
                <h3 className="mt-3 font-display text-2xl font-semibold leading-snug transition-colors group-hover:text-primary md:text-3xl">{featured.title}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground line-clamp-4">{featured.description}</p>
                <p className="mt-4 text-xs text-muted-foreground">
                  <time dateTime={featured.date}>{formatDate(featured.date)}</time> · {featured.minutes} min read
                </p>
              </div>
            </Link>
          </section>
        )}

        <SubscribeLine className="mb-14" where="blog-index" text="Get new posts by email when they come out." />

        <div className="space-y-14">
          {groups.map((group) => (
            <section key={group.name} aria-labelledby={`theme-${group.name.toLowerCase().replace(/[^a-z]+/g, "-")}`}>
              <h2 id={`theme-${group.name.toLowerCase().replace(/[^a-z]+/g, "-")}`} className="mb-6 font-display text-2xl font-semibold">
                {group.name}
              </h2>
              <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {group.posts.map((p) => (
                  <li key={p.slug}>
                    <Link
                      to={`/blog/${p.slug}/`}
                      className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-background shadow-sm transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"
                    >
                      {p.cover && (
                        <div className="aspect-[16/10] overflow-hidden border-b border-border bg-white">
                          <img src={p.cover} alt="" loading="lazy" className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]" />
                        </div>
                      )}
                      <div className="flex flex-1 flex-col p-5">
                        <p className="text-xs text-muted-foreground">
                          <time dateTime={p.date}>{formatDate(p.date)}</time> · {p.minutes} min read
                        </p>
                        <h3 className="mt-2 font-display text-lg font-semibold leading-snug transition-colors group-hover:text-primary">{p.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground line-clamp-4">{p.description}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Blog;
