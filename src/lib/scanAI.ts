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
  readiness?: { answered: number; contradicted: number };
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
    !scan.readiness?.answered &&
    !scan.readiness?.contradicted
  );
};

/** Gaps that are about AI. With no AI found they'd be noise; the rest (DORA, NIS2, privacy,
 * contradictions, placeholder text) still matter to a customer's reviewer. */
const AI_GAP = /^(broad-ai-act-claim|high-risk-no-governance|vendor-not-on-subprocessor-list|no-subprocessor-list|llm-provider-unnamed|ai-no-statement|privacy-silent-on-ai|ai-faces-users|security-certified-ai-not)/;
export const isAIGap = (id: string) => AI_GAP.test(id);
