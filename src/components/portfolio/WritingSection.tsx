import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";

import b13Img from "@/assets/articles/b13_tools.webp";
import b15Img from "@/assets/articles/b15_funnel.webp";
import b03Img from "@/assets/articles/b03_spend.webp";
import isoImg from "@/assets/articles/iso42001_order.webp";
import { trackEvent } from "@/lib/analytics";

import { posts } from "@/lib/blog";

// The four newest posts on the site, so a new post shows here as soon as it is synced.
// Posts with a palette-matched site cover from Writing & research (linkedin/charts/site_covers.py, 960x600) use it;
// the rest use the post's own cover.
// Post covers are exhibits of varying shapes, so they are shown whole (contain) rather than cropped.
type Article = { title: string; subtitle: string; link: string; image?: string; whole?: boolean };

const siteCovers: Record<string, string> = {
  "managers-can-build-their-own-software": b13Img,
  "ai-speeds-up-the-work-not-the-results": b15Img,
  "ai-spend-flattened-usage-hasnt": b03Img,
  "iso-42001-audits-your-process-not-your-ai": isoImg,
};

const articles: Article[] = posts.slice(0, 4).map((p) => ({
  title: p.title,
  subtitle: p.description,
  link: `/blog/${p.slug}/`,
  image: siteCovers[p.slug] ?? p.cover,
  whole: !siteCovers[p.slug],
}));

// Moves the card's spotlight (see .spotlight-card in index.css) to the cursor.
const trackSpotlight = (e: React.PointerEvent<HTMLElement>) => {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
  el.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
};

const ArticleCard = ({ article }: { article: Article }) => (
  <a
    href={article.link}
    {...(article.link.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    onClick={() => trackEvent(article.link.startsWith("http") ? "Outbound Click" : "Blog Click", { destination: article.title })}
    onPointerMove={trackSpotlight}
    className="spotlight-card group rounded-lg border border-border bg-background hover:border-primary/50 transition-all overflow-hidden shadow-sm hover:shadow-lg hover:shadow-primary/5"
  >
    <div className={`aspect-[16/10] overflow-hidden${article.whole ? " bg-white" : ""}`}>
      {article.image ? (
        <img
          src={article.image}
          alt={article.title}
          loading="lazy"
          width={960}
          height={600}
          className={`w-full h-full ${article.whole ? "object-contain" : "object-cover"} group-hover:scale-105 transition-transform duration-500`}
        />
      ) : (
        <div aria-hidden className="flex h-full w-full items-end bg-gradient-to-br from-primary/25 via-primary/10 to-card p-4">
          <span className="font-display text-sm font-semibold text-primary/80">Cover coming</span>
        </div>
      )}
    </div>
    <div className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display text-sm md:text-base font-semibold group-hover:text-primary transition-colors leading-snug line-clamp-2">
          {article.title}
        </h3>
        <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 mt-0.5" />
      </div>
      <p className="text-muted-foreground text-xs sm:text-sm mt-2 line-clamp-2 leading-relaxed">{article.subtitle}</p>
    </div>
  </a>
);

const WritingSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="writing" className="py-12 md:py-16 bg-card/50" ref={ref}>
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="text-center mb-12"
        >
          <p className="text-primary text-xs font-semibold tracking-widest uppercase mb-3">
            Selected Writing
          </p>
          <h2 className="font-display text-[28px] md:text-5xl font-semibold">
            <span className="text-gradient">Writing</span>
          </h2>
        </motion.div>
      </div>

      <div className="section-container">
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
        >
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {articles.map((article) => (
              <ArticleCard key={article.title} article={article} />
            ))}
          </div>
          <p className="mt-8 text-center">
            <a href="/blog/" className="text-sm font-medium text-primary hover:underline">
              All writing →
            </a>
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default WritingSection;
