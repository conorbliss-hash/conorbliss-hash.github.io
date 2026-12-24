import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, ExternalLink, Mail, Printer } from "lucide-react";

import { trackEvent } from "@/lib/analytics";
import {
  EVIDENCE_LABEL,
  disclaimer,
  domainOf,
  scanDate,
  supplierEmail,
  type SupplierGap,
  type SupplierItem,
  supplierItems,
  type SupplierClaims,
  type SupplierReadiness,
  supplierSubject,
} from "@/lib/supplierQuestions";

type Scan = {
  origin: string;
  scannedAt: string;
  pages: { url: string; kind: string; title: string }[];
  gaps: SupplierGap[];
  readiness?: SupplierReadiness & { answered: number };
  claims?: SupplierClaims;
};

const LABEL: Record<SupplierItem["severity"], { label: string; pill: string }> = {
  high: { label: "Ask first", pill: "bg-destructive/10 text-destructive" },
  medium: { label: "Worth asking", pill: "bg-accent/15 text-foreground" },
  low: { label: "Also worth asking", pill: "bg-muted text-muted-foreground" },
};

const host = (u: string) => {
  try {
    const { hostname, pathname } = new URL(u);
    return `${hostname.replace(/^www\./, "")}${pathname === "/" ? "" : pathname}`;
  } catch {
    return u;
  }
};

const heading = (domain: string) => `What ${domain}'s public pages say about its AI`;

const intro = (scan: Scan, n: number, noAI: boolean) => {
  const pages = `${scan.pages.length} public page${scan.pages.length === 1 ? "" : "s"}`;
  const answered = !noAI && scan.readiness ? ` They answer ${scan.readiness.answered} of the 20 AI questions buyers usually ask.` : "";
  const found = noAI ? " We found no mention of AI on them." : "";
  return `We read ${pages}.${found}${answered} ${n ? `${n} question${n === 1 ? "" : "s"} worth asking them:` : "Nothing came up that's worth asking about."}`;
};

/** The supplier result: each gap as a question for the supplier, with the quote and source. A copy
 * is portalled under <body> for printing, so "Save as PDF" prints only this (see index.css). */
export const SupplierView = ({ scan, noAI }: { scan: Scan; noAI: boolean }) => {
  const domain = domainOf(scan.origin);
  const date = scanDate(scan.scannedAt);
  const items = supplierItems(scan.gaps, noAI, scan.readiness, scan.claims);
  const subject = supplierSubject(items);
  const body = supplierEmail(scan, items);
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");
  // When the clipboard is blocked, the email stays on screen to select by hand, with a mail link.
  const [fallback, setFallback] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
      setCopied("done");
      trackEvent("Supplier email copied", { questions: items.length });
    } catch {
      setCopied("failed");
      setFallback(true);
    }
    setTimeout(() => setCopied("idle"), 2500);
  };

  return (
    <>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">Supplier check</p>
        <h2 className="mt-1 font-display text-xl font-semibold leading-snug [overflow-wrap:anywhere]">{heading(domain)}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{intro(scan, items.length, noAI)}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copy}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          {copied === "done" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied === "done" ? "Copied" : copied === "failed" ? "Couldn't copy" : "Copy as email"}
        </button>
        <button
          type="button"
          onClick={() => {
            trackEvent("Supplier check printed");
            window.print();
          }}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium hover:border-primary/50"
        >
          <Printer className="h-4 w-4" /> Print or save as PDF
        </button>
      </div>

      {fallback && (
        <div className="space-y-2 rounded-xl border border-border bg-background p-4">
          <p className="text-sm">Your browser blocked copying. Select the text below, or open it in your email app.</p>
          <p className="text-xs text-muted-foreground">Subject: {subject}</p>
          <textarea
            readOnly
            value={body}
            onFocus={(e) => e.currentTarget.select()}
            aria-label="Email text"
            className="h-48 w-full rounded-lg border border-border bg-card p-2 font-mono text-xs"
          />
          <a
            href={`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium hover:border-primary/50"
          >
            <Mail className="h-4 w-4" /> Open in my email app
          </a>
        </div>
      )}

      <ol className="space-y-3">
        {items.map((it, i) => (
          <li key={it.id} className="rounded-xl border border-border bg-background p-4">
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${LABEL[it.severity].pill}`}>
              {LABEL[it.severity].label}
            </span>
            <h3 className="mt-2 font-medium leading-snug">
              {i + 1}. {it.question}
            </h3>
            {it.evidence.length > 0 && (
              <ul className="mt-3 space-y-2">
                {it.evidence.map((e, j) => (
                  <li key={j} className="border-l-2 border-primary/40 pl-3 text-sm">
                    <span className="text-muted-foreground">{EVIDENCE_LABEL[e.label]} </span>
                    <q className="italic">{e.quote}</q>{" "}
                    <a
                      href={e.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 text-xs text-primary hover:underline [overflow-wrap:anywhere]"
                    >
                      {host(e.url)} <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>

      <p className="text-xs text-muted-foreground">{disclaimer(date)} General information, not legal advice.</p>

      {mounted && createPortal(<PrintCopy scan={scan} items={items} domain={domain} date={date} />, document.body)}
    </>
  );
};

// Print-only: plain black on white, full URLs written out, no buttons or folded sections.
const PrintCopy = ({ scan, items, domain, date }: { scan: Scan; items: SupplierItem[]; domain: string; date: string }) => (
  <div className="print-root hidden" aria-hidden="true">
    <p style={{ fontSize: "10pt", textTransform: "uppercase", letterSpacing: "0.05em" }}>Supplier check · {date}</p>
    <h1 style={{ fontSize: "18pt", fontWeight: 600, margin: "4pt 0 8pt" }}>{heading(domain)}</h1>
    <p style={{ fontSize: "10pt", margin: "0 0 12pt" }}>Questions worth asking, from {scan.pages.length} public page{scan.pages.length === 1 ? "" : "s"} on {scan.origin}</p>
    <ol style={{ paddingLeft: "16pt", listStyle: "decimal" }}>
      {items.map((it) => (
        <li key={it.id} style={{ marginBottom: "10pt", breakInside: "avoid" }}>
          <p style={{ fontWeight: 600 }}>{it.question}</p>
          {it.evidence.map((e, j) => (
            <p key={j} style={{ fontSize: "10pt", margin: "3pt 0 0 0", paddingLeft: "8pt", borderLeft: "2px solid #999" }}>
              {EVIDENCE_LABEL[e.label]} “{e.quote}”<br />
              <span style={{ wordBreak: "break-all" }}>{e.url}</span>
            </p>
          ))}
        </li>
      ))}
    </ol>
    <p style={{ fontSize: "9pt", marginTop: "14pt" }}>{disclaimer(date)} General information, not legal advice.</p>
    <p style={{ fontSize: "9pt" }}>conorbliss.com/intelligence-on-tap</p>
  </div>
);
