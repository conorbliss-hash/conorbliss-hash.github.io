import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import Navbar from "@/components/portfolio/Navbar";
import Footer from "@/components/portfolio/Footer";
import { trackEvent, trackPageview } from "@/lib/analytics";
import { formatDate, getPost, NEWSLETTER_URL, splitAtMiddle } from "@/lib/blog";
import { ShareRow, SubscribeLine } from "@/components/blog/BlogBits";
import NotFound from "./NotFound";

export const BlogPostView = ({ slug }: { slug: string }) => {
  const post = getPost(slug);

  useEffect(() => {
    if (!post) return;
    document.title = `${post.title} | Conor Bliss`;
    trackPageview();
  }, [post]);

  if (!post) return <NotFound />;
  const halves = splitAtMiddle(post.html);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="section-container pt-28 pb-16 md:pt-32">
        <article className="mx-auto max-w-[44rem]">
          <Link to="/blog/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft className="h-4 w-4" /> All writing
          </Link>
          <header className="mt-6">
            <h1 className="font-display text-[30px] font-semibold leading-tight md:text-[42px]">{post.title}</h1>
            {post.standfirst && <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{post.standfirst}</p>}
            <p className="mt-4 text-sm text-muted-foreground">
              Conor Bliss · <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.minutes} min read
            </p>
            <ShareRow slug={post.slug} title={post.title} className="mt-4" />
          </header>

          {halves ? (
            <>
              <div className="blog-prose mt-6" dangerouslySetInnerHTML={{ __html: halves[0] }} />
              <SubscribeLine className="my-8" where={`mid-post:${post.slug}`} text="Finding this useful? New essays go out by email on Substack." />
              <div className="blog-prose" dangerouslySetInnerHTML={{ __html: halves[1] }} />
            </>
          ) : (
            <div className="blog-prose mt-6" dangerouslySetInnerHTML={{ __html: post.html }} />
          )}

          <ShareRow slug={post.slug} title={post.title} className="mt-10 border-t border-border pt-6" />

          {NEWSLETTER_URL && (
            <aside className="mt-8 rounded-lg border border-border bg-card/60 p-6">
              <p className="font-display text-lg font-semibold">Get the next one by email</p>
              <p className="mt-1 text-sm text-muted-foreground">New essays go out on Substack.</p>
              <a
                href={NEWSLETTER_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("Outbound Click", { destination: "substack", post: post.slug })}
                className="mt-4 inline-flex h-11 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:opacity-90"
              >
                Subscribe on Substack
              </a>
            </aside>
          )}

          {post.medium && (
            <p className="mt-8 text-sm text-muted-foreground">
              Also on{" "}
              <a
                href={post.medium}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("Outbound Click", { destination: "medium", post: post.slug })}
                className="text-primary hover:underline"
              >
                Medium
              </a>
            </p>
          )}
        </article>
      </main>
      <Footer />
    </div>
  );
};

const BlogPost = () => {
  const { slug = "" } = useParams();
  return <BlogPostView slug={slug} />;
};

export default BlogPost;
