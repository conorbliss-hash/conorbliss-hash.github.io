import { useEffect, useState } from "react";
import { Check, Link as LinkIcon, Linkedin } from "lucide-react";

import { trackEvent } from "@/lib/analytics";
import { NEWSLETTER_URL, shareLinks } from "@/lib/blog";

const pill =
  "inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

const XLogo = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 fill-current">
    <path d="M18.9 1.2h3.7l-8 9.2L24 22.8h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L0 1.2h7.6l5.2 6.9 6.1-6.9Zm-1.3 19.4h2L6.5 3.3H4.3l13.3 17.3Z" />
  </svg>
);

/** LinkedIn, X and Copy link. Plain links, no third-party scripts or counts. */
export const ShareRow = ({ slug, title, className = "" }: { slug: string; title: string; className?: string }) => {
  const links = shareLinks({ slug, title });
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.url);
      setCopied(true);
      trackEvent("Share", { network: "copy", post: slug });
    } catch {
      window.prompt("Copy this link", links.url);
    }
  };

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="mr-1 text-sm text-muted-foreground">Share</span>
      <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className={pill} onClick={() => trackEvent("Share", { network: "linkedin", post: slug })}>
        <Linkedin className="h-3.5 w-3.5" aria-hidden="true" /> LinkedIn
      </a>
      <a href={links.x} target="_blank" rel="noopener noreferrer" className={pill} onClick={() => trackEvent("Share", { network: "x", post: slug })}>
        <XLogo /> X
      </a>
      <button type="button" onClick={copy} className={pill} aria-live="polite">
        {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <LinkIcon className="h-3.5 w-3.5" aria-hidden="true" />}
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
};

/** One-line Substack prompt, used on /blog and mid-post. Renders nothing while NEWSLETTER_URL is empty. */
export const SubscribeLine = ({ text, where, className = "" }: { text: string; where: string; className?: string }) => {
  if (!NEWSLETTER_URL) return null;
  return (
    <aside className={`flex flex-col gap-3 rounded-lg border border-border bg-card/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between ${className}`}>
      <p className="text-sm text-foreground">{text}</p>
      <a
        href={NEWSLETTER_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent("Outbound Click", { destination: "substack", where })}
        className="inline-flex h-9 shrink-0 items-center self-start rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 sm:self-auto"
      >
        Subscribe on Substack
      </a>
    </aside>
  );
};
