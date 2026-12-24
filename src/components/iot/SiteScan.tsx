import { useEffect, useRef, useState } from "react";
import { AlertTriangle, ExternalLink, Loader2, Search } from "lucide-react";

import { AnswerPack } from "@/components/iot/AnswerPack";
import { FollowUp } from "@/components/iot/FollowUp";
import { SupplierView } from "@/components/iot/SupplierView";
import type { Evidence, Readiness, TrustCentre } from "@/lib/answerPack";
import { trackEvent } from "@/lib/analytics";
import { disagreements, financeSignals, followUpActions, isAIGap, mapProfile, noAIFound, scanErrorMessage } from "@/lib/scanAI";
import type { Profile } from "@/lib/rulemap";

// Talks to the scan-site edge function in the private intelligence-on-tap-scanner repo.
// Until VITE_SCAN_ENDPOINT is set at build time, the box shows a "not switched on yet" state.
const ENDPOINT = import.meta.env.VITE_SCAN_ENDPOINT as string | undefined;
export const SCAN_ENABLED = Boolean(ENDPOINT);

type Confidence = "found" | "inferred" | "unknown";
/** Whose site is scanned: the visitor's own (defence) or a supplier's (vendor risk). ?mode=supplier links to the second. */
export type ScanWho = "own" | "supplier";
type Gap = { id: string; severity: "high" | "medium" | "low"; title: string; detail: string; evidence: Evidence[] };
export type ScanResult = {
  origin: string;
  scannedAt: string;
  pages: { url: string; kind: string; title: string }[];
  prefill: { profile: Profile; confidence: Record<keyof Profile, Confidence> };
  gaps: Gap[];
  readiness?: Readiness;
  claims?: { company_name?: string; financial_licence?: unknown[]; regulation_mentions?: { regulation: string; quote: string; url: string }[] };
  /** The firm's trust centre, if the scanner found one. Older cached results don't have it. */
  trustCentre?: TrustCentre;
  cached?: boolean;
};

const SEVERITY: Record<Gap["severity"], { label: string; pill: string }> = {
  high: { label: "Check first", pill: "bg-destructive/10 text-destructive" },
  medium: { label: "Worth checking", pill: "bg-accent/15 text-foreground" },
  low: { label: "Minor", pill: "bg-muted text-muted-foreground" },
};

// `clashes` is the same count the "where your pages disagree" tile and the "Fix first" cards use.
const packHeadline = (r: Readiness, clashes: number) => {
  const lead = r.answered
    ? `${r.answered} of the 20 questions customers ask about your AI, answered from your own pages`
    : "Your site doesn't yet answer any of the 20 questions customers ask about your AI";
  return clashes ? `${lead}, and ${clashes} place${clashes === 1 ? "" : "s"} where your pages disagree` : lead;
};

const host = (u: string) => {
  try {
    const { hostname, pathname } = new URL(u);
    return `${hostname.replace(/^www\./, "")}${pathname === "/" ? "" : pathname}`;
  } catch {
    return u;
  }
};

const cleanTitle = (t: string) => {
  const s = t.replace(/^Worth checking:\s*/i, "");
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const GapCard = ({ g }: { g: Gap }) => (
  <article className="rounded-xl border border-border bg-background p-4">
    <div className="flex flex-wrap items-center gap-2">
      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${SEVERITY[g.severity].pill}`}>
        {SEVERITY[g.severity].label}
      </span>
    </div>
    <h3 className="mt-2 font-medium leading-snug">{cleanTitle(g.title)}</h3>
    <p className="mt-1 text-sm text-muted-foreground">{g.detail}</p>
    {g.evidence.length > 0 && (
      <ul className="mt-3 space-y-2">
        {g.evidence.map((e, i) => (
          <li key={i} className="border-l-2 border-primary/40 pl-3 text-sm">
            <q className="italic">{e.quote}</q>{" "}
            <a href={e.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-xs text-primary hover:underline">
              {host(e.url)} <ExternalLink className="h-3 w-3" />
            </a>
          </li>
        ))}
      </ul>
    )}
  </article>
);

// onPrefill: the map's starting profile; aiAssumed when the scan saw AI but not how it's used (see mapProfile).
// onAIAnswer: the scan found no AI and the visitor answered whether they use it (staff tools, features not on the site).
export const SiteScan = ({
  onPrefill,
  onAIAnswer,
  onWhoChange,
}: {
  onPrefill: (p: Profile, aiAssumed: boolean) => void;
  onAIAnswer?: (usesAI: boolean) => void;
  onWhoChange?: (who: ScanWho) => void;
}) => {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  // Only asked when the scan found no AI: "unset" until the visitor answers.
  const [aiChoice, setAiChoice] = useState<"unset" | "yes" | "no">("unset");
  const [who, setWho] = useState<ScanWho>("own");
  // A supplier scan doesn't pre-fill the visitor's own rules map; switching to "My company" afterwards does.
  const prefilled = useRef(false);
  // Read after mount: the page is prerendered, so there's no window on the first render.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("mode") === "supplier") {
      setWho("supplier");
      onWhoChange?.("supplier");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const prefill = (r: ScanResult) => {
    const start = mapProfile(r);
    onPrefill(start.profile, start.aiAssumed);
    prefilled.current = true;
  };
  const choose = (next: ScanWho) => {
    if (next === who) return;
    setWho(next);
    onWhoChange?.(next);
    trackEvent("Scan mode chosen", { mode: next });
    const u = new URL(window.location.href);
    if (next === "supplier") u.searchParams.set("mode", "supplier");
    else u.searchParams.delete("mode");
    window.history.replaceState(window.history.state, "", u);
    if (next === "own" && result && !prefilled.current) prefill(result);
  };
  const supplier = who === "supplier";

  const scan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      document.getElementById("iot-url")?.focus();
      return;
    }
    if (!ENDPOINT || busy) return;
    setBusy(true);
    setError(null);
    setResult(null);
    setAiChoice("unset");
    prefilled.current = false;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 120_000);
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
        signal: ctrl.signal,
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        // The scanner's own text (TLS alerts, fetch errors) stays in the console.
        console.warn("Scan failed", res.status, body.error);
        setError(scanErrorMessage(res.status));
        return;
      }
      setResult(body as ScanResult);
      if (!supplier) prefill(body as ScanResult);
      trackEvent("Site scanned", { gaps: (body as ScanResult).gaps.length, cached: Boolean(body.cached), mode: who });
    } catch (err) {
      setError(
        err instanceof DOMException && err.name === "AbortError"
          ? "The scan took too long. Try again, or answer the questions instead."
          : err instanceof TypeError
            ? "Couldn't reach the scanner. Try again, or answer the questions instead."
            : scanErrorMessage(0),
      );
      if (!(err instanceof DOMException) && !(err instanceof TypeError)) console.warn("Scan failed", err);
    } finally {
      clearTimeout(timer);
      setBusy(false);
    }
  };

  const flagged = result ? result.gaps.filter((g) => g.severity !== "low").length : 0;
  const clashes = result ? disagreements(result.gaps) : [];
  // High-severity findings are shown open under "Fix first" with the clashes; medium and low stay folded.
  const high = result ? result.gaps.filter((g) => g.severity === "high" && !clashes.includes(g)) : [];
  const others = result ? result.gaps.filter((g) => !clashes.includes(g) && !high.includes(g)) : [];
  // No AI on the site: don't lead with 20 AI questions it "fails". Ask first; keep the non-AI findings.
  const noAI = result ? noAIFound(result) && aiChoice !== "yes" : false;
  const notAboutAI = result ? result.gaps.filter((g) => !isAIGap(g.id)) : [];
  const notAboutAIHigh = notAboutAI.filter((g) => g.severity === "high");
  const notAboutAIRest = notAboutAI.filter((g) => g.severity !== "high");
  const chooseAI = (yes: boolean) => {
    setAiChoice(yes ? "yes" : "no");
    trackEvent("No AI found answered", { usesAI: yes });
    onAIAnswer?.(yes);
  };

  return (
    <section aria-label={supplier ? "Check a supplier's website" : "Scan your website"}>
      <div role="radiogroup" aria-label="Whose website?" className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted-foreground">Whose website?</span>
        {(
          [
            ["own", "My company"],
            ["supplier", "A supplier"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={who === value}
            onClick={() => choose(value)}
            className={`inline-flex h-9 items-center rounded-full border px-4 font-medium transition-colors ${
              who === value ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground hover:border-primary/50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <form onSubmit={scan} className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="iot-url" className="sr-only">
          {supplier ? "Supplier website" : "Company website"}
        </label>
        <input
          id="iot-url"
          type="text"
          inputMode="url"
          autoComplete="url"
          placeholder={supplier ? "supplier.com" : "yourcompany.com"}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={!ENDPOINT || busy}
          className="h-12 w-full min-w-0 shrink-0 sm:flex-1 rounded-lg border border-border bg-card px-4 text-base shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!ENDPOINT || busy}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-base font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          {busy ? (supplier ? "Reading their pages…" : "Drafting your answers…") : supplier ? "Check this supplier" : "Get my free answers"}
        </button>
      </form>

      {!ENDPOINT && (
        <p className="mt-2 text-xs text-muted-foreground">Scanning isn't switched on in this build. Answer the questions instead.</p>
      )}
      {busy && <p className="mt-2 text-xs text-muted-foreground">This usually takes 30–60 seconds.</p>}
      {error && (
        <p role="alert" className="mt-3 flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </p>
      )}

      {result && (
        <div className="mt-6 space-y-6 rounded-2xl border border-border bg-card p-5" aria-live="polite">
          {supplier ? (
            <SupplierView scan={result} noAI={noAIFound(result)} />
          ) : noAI ? (
            <>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">Scan result</p>
                <h2 className="mt-1 font-display text-xl font-semibold leading-snug">We found no sign of AI on your site</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  We read {result.pages.length} public page{result.pages.length === 1 ? "" : "s"} and found no AI features, AI providers or AI wording. The 20 AI questions and
                  the AI Act duties only apply if you use AI.
                </p>
              </div>
              {aiChoice === "unset" ? (
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="font-medium">Does your company use AI anywhere?</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    That includes staff tools like ChatGPT or Copilot, and AI features your site doesn't mention yet.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => chooseAI(true)}
                      className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
                    >
                      Yes, show the AI questions
                    </button>
                    <button
                      type="button"
                      onClick={() => chooseAI(false)}
                      className="inline-flex h-10 items-center rounded-lg border border-border bg-card px-4 text-sm font-medium hover:border-primary/50"
                    >
                      No, we don't use AI
                    </button>
                  </div>
                </div>
              ) : (
                <p className="rounded-xl border border-border bg-background p-4 text-sm">
                  Then there's no AI to answer for. If you start using AI, including staff tools, scan again or change "How do you use
                  AI?" below.
                </p>
              )}
              {notAboutAIHigh.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-display text-base font-semibold">Fix first: not about AI, but a customer's reviewer would notice</h3>
                  {notAboutAIHigh.map((g) => (
                    <GapCard key={g.id} g={g} />
                  ))}
                </div>
              )}
              {notAboutAIRest.length > 0 && (
                <details className="group">
                  <summary className="cursor-pointer list-none text-sm font-medium text-primary hover:underline [&::-webkit-details-marker]:hidden">
                    {notAboutAIHigh.length ? `${notAboutAIRest.length} more` : `Not about AI: ${notAboutAIRest.length}`} thing
                    {notAboutAIRest.length === 1 ? "" : "s"} a customer's reviewer would still notice
                  </summary>
                  <div className="mt-3 space-y-3">
                    {notAboutAIRest.map((g) => (
                      <GapCard key={g.id} g={g} />
                    ))}
                  </div>
                </details>
              )}
            </>
          ) : result.readiness && result.readiness.checked.length > 0 ? (
            <>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">Your free AI answer pack</p>
                <h2 className="mt-1 font-display text-xl font-semibold leading-snug">
                  {packHeadline(result.readiness, clashes.length)}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  These are the 20 AI questions customers' security and procurement reviewers ask most. Open any question to see the draft,
                  copy it, or download all 20 for your next questionnaire. Read from {result.pages.length} public pages.
                </p>
              </div>
              {clashes.length + high.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-display text-base font-semibold">{high.length ? "Fix first" : "Fix first: your pages disagree"}</h3>
                  {[...clashes, ...high].map((g) => (
                    <GapCard key={g.id} g={g} />
                  ))}
                </div>
              )}
              <AnswerPack
                readiness={result.readiness}
                disagree={clashes.length}
                origin={result.origin}
                company={result.claims?.company_name}
                trustCentre={result.trustCentre}
              />
              {others.length > 0 && (
                <details className="group">
                  <summary className="cursor-pointer list-none text-sm font-medium text-primary hover:underline [&::-webkit-details-marker]:hidden">
                    {others.length} {clashes.length + high.length ? "more" : "other"} thing{others.length === 1 ? "" : "s"} a reviewer would notice
                  </summary>
                  <div className="mt-3 space-y-3">
                    {others.map((g) => (
                      <GapCard key={g.id} g={g} />
                    ))}
                  </div>
                </details>
              )}
              <FollowUp
                domain={result.origin}
                flags={flagged}
                only={followUpActions(result)}
                finance={financeSignals(result)}
                heading="Next, if you want it (also free)"
              />
            </>
          ) : (
            <>
              <div>
                <h2 className="font-display text-xl font-semibold">
                  {flagged > 0
                    ? `Yes: ${flagged} thing${flagged === 1 ? "" : "s"} a customer's reviewer would likely flag`
                    : "No big flags"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  From the {result.pages.length} pages we read. Treat these as questions a reviewer would ask, not verdicts. General information,
                  not legal advice.
                </p>
              </div>
              <div className="space-y-3">
                {result.gaps.map((g) => (
                  <GapCard key={g.id} g={g} />
                ))}
              </div>
              <FollowUp domain={result.origin} flags={flagged} finance={financeSignals(result)} />
            </>
          )}
          <details className="text-xs text-muted-foreground">
            <summary className="cursor-pointer">Pages we read</summary>
            <ul className="mt-2 space-y-1">
              {result.pages.map((p) => (
                <li key={p.url}>
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="hover:text-primary hover:underline">
                    {host(p.url)}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </div>
      )}
    </section>
  );
};
