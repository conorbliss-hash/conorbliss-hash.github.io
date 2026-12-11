import { ArrowRight } from "lucide-react";

import { trackEvent } from "@/lib/analytics";

// An illustration of the result (labels as the scan uses them), not a real scan.
const preview = [
  { status: "Drafted from your site", q: "Is our data used to train models?", tone: "bg-primary text-primary-foreground" },
  { status: "Your pages disagree", q: "Where is our data processed?", tone: "bg-accent/15 text-accent border border-accent/30" },
  { status: "Mentioned, no detail", q: "Who is accountable for the AI?", tone: "bg-accent/15 text-accent border border-accent/30" },
  { status: "Not on your site", q: "Which AI providers process our data?", tone: "bg-muted text-muted-foreground border border-border" },
];

const ToolSection = () => (
  <section id="check" className="py-14 md:py-20">
    <div className="section-container">
      <div className="mx-auto grid max-w-6xl gap-8 overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8 md:p-10 lg:grid-cols-[1fr_0.9fr] lg:items-center">
        <div className="min-w-0">
          <p className="mb-4 font-display text-xl font-semibold text-primary md:text-2xl">Customer AI review check</p>
          <h3 className="mb-3 font-display text-2xl font-semibold leading-snug md:text-3xl">
            Your customers are asking how you use AI. Can your website answer?
          </h3>
          <p className="mb-6 text-sm leading-relaxed text-muted-foreground md:text-base">
            Enter your website. In about a minute you get a free draft answer to each of the 20 AI questions customers'
            security and procurement reviewers ask, written from your own pages.
          </p>
          <a
            href="/intelligence-on-tap/"
            onClick={() => trackEvent("Outbound Click", { destination: "intelligence-on-tap" })}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Check your website
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
        <div className="min-w-0 space-y-2.5" aria-hidden>
          {preview.map((p) => (
            <div key={p.q} className="flex flex-col items-start gap-1.5 rounded-xl border border-border bg-background px-4 py-3 sm:flex-row sm:items-center sm:gap-3">
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.tone}`}>{p.status}</span>
              <span className="min-w-0 max-w-full truncate text-sm">{p.q}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default ToolSection;
