import { useEffect } from "react";
import { Link } from "react-router-dom";

import Navbar from "@/components/portfolio/Navbar";
import Footer from "@/components/portfolio/Footer";
import { trackPageview } from "@/lib/analytics";
import { formatDate, postsByTheme } from "@/lib/blog";

export const BLOG_TITLE = "Writing | Conor Bliss";
export const BLOG_DESC = "Essays on getting AI into production and making it pay: operating models, measurement and governance.";

const Blog = () => {
  useEffect(() => {
    document.title = BLOG_TITLE;
    trackPageview();
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="section-container pt-28 pb-16 md:pt-32">
        <header className="mb-10 max-w-2xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">Writing</p>
          <h1 className="font-display text-[32px] font-semibold leading-tight md:text-5xl">
            <span className="text-gradient">Essays on AI at work</span>
          </h1>
          <p className="mt-4 text-muted-foreground">{BLOG_DESC}</p>
          <p className="mt-2 text-sm">
            <a href="/blog/feed.xml" className="text-primary hover:underline">
              RSS feed
            </a>
          </p>
        </header>

        <div className="space-y-14">
          {postsByTheme().map((group) => (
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
