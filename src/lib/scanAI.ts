import type { Profile } from "@/lib/rulemap";

type Confidence = "found" | "inferred" | "unknown";

/** True when a scan found no sign of AI on the pages it read: no AI features or AI vendors
 * (aiUse "none"), nothing AI-facing, no personal data going through AI, no high-risk use (even one
 * the pre-fill filtered out), no AI gap (e.g. an AI Act claim), no AI page read, and none of the
 * 20 AI questions answered. The 20 AI questions and the AI Act cards only matter if the company
 * uses AI, so the scan view asks before showing them. Works on cached scan results too. */
export const noAIFound = (scan: {
  prefill: { profile: Profile; confidence: Partial<Record<keyof Profile, Confidence>> };
  gaps?: { id: string }[];
  pages?: { kind: string }[];
  readiness?: { answered: number; contradicted: number; checked?: { id: string; status: string }[] };
}): boolean => {
  const p = scan.prefill.profile;
  const c = scan.prefill.confidence;
  return (
    p.aiUse === "none" &&
    c.aiUse !== "found" &&
    !p.facesUsers &&
    p.personalData !== "yes" &&
    p.highRisk.length === 0 &&
    c.highRisk !== "inferred" &&
    !(scan.gaps ?? []).some((g) => isAIGap(g.id)) &&
    !(scan.pages ?? []).some((x) => x.kind === "ai") &&
    !aiQuestionAnswered(scan.readiness)
  );
};

// Questions that aren't about AI: a privacy policy saying where data is stored answers "location"
// on almost any site, so it mustn't count as a sign of AI.
const NON_AI_QUESTIONS = new Set(["location"]);
const aiQuestionAnswered = (r?: { answered: number; contradicted: number; checked?: { id: string; status: string }[] }) =>
  r?.checked
    ? r.checked.some((q) => !NON_AI_QUESTIONS.has(q.id) && q.status !== "silent")
    : Boolean(r?.answered || r?.contradicted);

/** Gaps that are about AI. With no AI found they'd be noise; the rest (DORA, NIS2, privacy,
 * contradictions, placeholder text) still matter to a customer's reviewer. */
const AI_GAP = /^(broad-ai-act-claim|high-risk-no-governance|vendor-not-on-subprocessor-list|no-subprocessor-list|llm-provider-unnamed|ai-no-statement|privacy-silent-on-ai|ai-faces-users|security-certified-ai-not)/;
export const isAIGap = (id: string) => AI_GAP.test(id);

/** The profile the rules map starts from after a scan. When the scan saw signs of AI (so it isn't a
 * no-AI result) but couldn't tell how the company uses it, aiUse comes back "none", and the map
 * would say no AI rules apply right under an AI answer pack. "internal" is the least we can assume:
 * it shows only the duties every AI user has (AI literacy, GDPR), not the provider duties. The page
 * says it was set this way so the visitor can change it. */
export const mapProfile = (scan: Parameters<typeof noAIFound>[0]): { profile: Profile; aiAssumed: boolean } => {
  const p = scan.prefill.profile;
  if (p.aiUse === "none" && !noAIFound(scan)) return { profile: { ...p, aiUse: "internal" }, aiAssumed: true };
  return { profile: p, aiAssumed: false };
};

/** Where the site's pages disagree. One list drives the "Fix first" cards, the headline and the
 * "where your pages disagree" tile, so the numbers always match. */
export const disagreements = <G extends { id: string }>(gaps: G[]): G[] => gaps.filter((g) => g.id.startsWith("inconsistency"));

/** A visitor-friendly message for a failed scan. The scanner's own error text (TLS alerts, fetch
 * errors) is for the console, not the page. */
export const scanErrorMessage = (status: number): string => {
  if (status === 400) return "That doesn't look like a website address. Try something like yourcompany.com.";
  if (status === 429) return "You've reached the scan limit for now. Try again in an hour, or answer the questions instead.";
  if (status === 503) return "Scanning is paused for today. Answer the questions instead, or try tomorrow.";
  return "We couldn't open that site. Check the address or try it with www., or answer the questions instead.";
};

export type FollowUpAction = "questionnaire" | "fix" | "watch";

/** The next steps under an answer pack. "Send me the fixes" is offered only when there's something
 * to fix: a place the pages disagree, or a high-severity finding. */
export const followUpActions = (scan: {
  gaps: { id: string; severity: string }[];
  readiness?: { contradicted?: number; checked?: { status: string }[] };
}): FollowUpAction[] => {
  const clash =
    disagreements(scan.gaps).length > 0 ||
    Boolean(scan.readiness?.contradicted) ||
    Boolean(scan.readiness?.checked?.some((c) => c.status === "contradicted"));
  const high = scan.gaps.some((g) => g.severity === "high");
  return clash || high ? ["questionnaire", "fix", "watch"] : ["questionnaire", "watch"];
};

/** True when the scan shows the firm sells to banks or insurers (or is one), so DORA is worth
 * mentioning: finance or insurance customers, a financial firm, a licence, or a DORA finding. */
export const financeSignals = (scan: {
  prefill?: { profile?: Partial<Pick<Profile, "customers" | "firmType">> };
  gaps?: { id: string }[];
  claims?: { financial_licence?: unknown[] };
}): boolean => {
  const p = scan.prefill?.profile;
  return Boolean(
    p?.customers?.some((c) => c === "finance" || c === "insurance") ||
      p?.firmType === "financial" ||
      (scan.claims?.financial_licence?.length ?? 0) > 0 ||
      (scan.gaps ?? []).some((g) => /dora/i.test(g.id)),
  );
};
