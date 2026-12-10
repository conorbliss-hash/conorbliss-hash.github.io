import { describe, expect, it } from "vitest";

import { BLANK_PROFILE, type Profile } from "./rulemap";
import { isAIGap, noAIFound } from "./scanAI";

const scan = (over: Partial<Profile>, aiUse: "found" | "inferred" | "unknown" = "unknown") => {
  const prefill = { profile: { ...BLANK_PROFILE, ...over }, confidence: { aiUse } as Record<string, "found" | "inferred" | "unknown"> };
  return { ...prefill, prefill };
};

describe("noAIFound", () => {
  it("a site with no AI features, vendors or AI signals", () => {
    expect(noAIFound(scan({}))).toBe(true);
  });
  it("any AI signal means AI was found", () => {
    expect(noAIFound(scan({ aiUse: "product" }, "found"))).toBe(false);
    expect(noAIFound(scan({ aiUse: "product" }, "inferred"))).toBe(false);
    expect(noAIFound(scan({ facesUsers: true }))).toBe(false);
    expect(noAIFound(scan({ personalData: "yes" }))).toBe(false);
    expect(noAIFound(scan({ highRisk: ["hr"] }))).toBe(false);
  });
  it("non-AI facts (customers, size, devices) don't count as AI", () => {
    expect(noAIFound(scan({ customers: ["finance"], size: "large", installable: true, countries: ["SE"] }))).toBe(true);
  });
});

describe("noAIFound uses the whole scan", () => {
  const base = scan({});
  it("AI wording elsewhere in the scan counts as AI", () => {
    expect(noAIFound({ ...base, gaps: [{ id: "broad-ai-act-claim" }] })).toBe(false);
    expect(noAIFound({ ...base, gaps: [{ id: "high-risk-no-governance" }] })).toBe(false);
    expect(noAIFound({ ...base, prefill: { ...base, confidence: { aiUse: "unknown", highRisk: "inferred" } } })).toBe(false);
    expect(noAIFound({ ...base, pages: [{ kind: "ai" }] })).toBe(false);
    expect(noAIFound({ ...base, readiness: { answered: 1, contradicted: 0 } })).toBe(false);
  });
  it("non-AI gaps and pages don't", () => {
    expect(noAIFound({ ...base, gaps: [{ id: "finance-no-dora" }], pages: [{ kind: "privacy" }], readiness: { answered: 0, contradicted: 0 } })).toBe(true);
  });
});

describe("isAIGap", () => {
  it("splits AI gaps from the ones that matter without AI", () => {
    expect(isAIGap("ai-no-statement")).toBe(true);
    expect(isAIGap("vendor-not-on-subprocessor-list:openai")).toBe(true);
    expect(isAIGap("finance-no-dora")).toBe(false);
    expect(isAIGap("no-privacy-policy-found")).toBe(false);
    expect(isAIGap("inconsistency:0:location")).toBe(false);
    expect(isAIGap("placeholder-content")).toBe(false);
  });
});
