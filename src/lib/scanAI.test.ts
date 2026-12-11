import { describe, expect, it } from "vitest";

import { BLANK_PROFILE, type Profile } from "./rulemap";
import { disagreements, financeSignals, followUpActions, isAIGap, mapProfile, noAIFound, scanErrorMessage } from "./scanAI";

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

describe("noAIFound ignores non-AI questions", () => {
  const base = scan({});
  const r = (checked: { id: string; status: string }[]) => ({ answered: checked.filter((q) => q.status === "answered").length, contradicted: 0, checked });
  it("a data-location answer alone is not a sign of AI", () => {
    expect(noAIFound({ ...base, readiness: r([{ id: "location", status: "answered" }, { id: "features", status: "silent" }]) })).toBe(true);
  });
  it("an answered or claimed AI question is", () => {
    expect(noAIFound({ ...base, readiness: r([{ id: "training", status: "answered" }]) })).toBe(false);
    expect(noAIFound({ ...base, readiness: r([{ id: "ai-act-role", status: "claimed" }]) })).toBe(false);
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

describe("mapProfile", () => {
  it("signs of AI with no stated use: the map assumes the least (internal use), and says so", () => {
    const s = { ...scan({}), readiness: { answered: 2, contradicted: 0 } };
    expect(mapProfile(s)).toEqual({ profile: { ...BLANK_PROFILE, aiUse: "internal" }, aiAssumed: true });
  });
  it("a no-AI scan stays no AI until the visitor answers", () => {
    expect(mapProfile(scan({}))).toEqual({ profile: BLANK_PROFILE, aiAssumed: false });
  });
  it("a stated AI use is kept as it is", () => {
    expect(mapProfile(scan({ aiUse: "product" }, "found")).profile.aiUse).toBe("product");
  });
});

describe("disagreements", () => {
  it("counts only the clashes between pages", () => {
    const gaps = [{ id: "inconsistency:0:markets" }, { id: "inconsistency:1:data" }, { id: "finance-no-dora" }];
    expect(disagreements(gaps).length).toBe(2);
  });
});

describe("scanErrorMessage", () => {
  it("never passes on the scanner's raw text", () => {
    for (const code of [400, 422, 429, 500, 503]) expect(scanErrorMessage(code)).not.toMatch(/error sending request|fatal alert/i);
    expect(scanErrorMessage(422)).toMatch(/couldn't open that site/);
  });
});

describe("followUpActions", () => {
  it("offers the fixes only when there's a clash or a high-severity finding", () => {
    expect(followUpActions({ gaps: [{ id: "ai-no-statement", severity: "medium" }] })).toEqual(["questionnaire", "watch"]);
    expect(followUpActions({ gaps: [] })).toEqual(["questionnaire", "watch"]);
    expect(followUpActions({ gaps: [{ id: "inconsistency:0:data-location", severity: "medium" }] })).toEqual(["questionnaire", "fix", "watch"]);
    expect(followUpActions({ gaps: [{ id: "broad-ai-act-claim", severity: "high" }] })).toEqual(["questionnaire", "fix", "watch"]);
    expect(followUpActions({ gaps: [], readiness: { contradicted: 1 } })).toEqual(["questionnaire", "fix", "watch"]);
    expect(followUpActions({ gaps: [], readiness: { contradicted: 0, checked: [{ status: "contradicted" }] } })).toEqual(["questionnaire", "fix", "watch"]);
  });
});

describe("financeSignals", () => {
  it("finance or insurance customers, a financial firm, a licence or a DORA finding", () => {
    expect(financeSignals({ prefill: { profile: { customers: ["finance"] } } })).toBe(true);
    expect(financeSignals({ prefill: { profile: { customers: ["insurance"] } } })).toBe(true);
    expect(financeSignals({ prefill: { profile: { customers: [], firmType: "financial" } } })).toBe(true);
    expect(financeSignals({ gaps: [{ id: "finance-no-dora" }] })).toBe(true);
    expect(financeSignals({ claims: { financial_licence: [{ quote: "Licensed by the FSA" }] } })).toBe(true);
  });
  it("nothing for health, HR or no scan at all", () => {
    expect(financeSignals({ prefill: { profile: { customers: ["health", "public"], firmType: "software" } }, gaps: [{ id: "high-risk-no-governance" }] })).toBe(false);
    expect(financeSignals({})).toBe(false);
  });
});
