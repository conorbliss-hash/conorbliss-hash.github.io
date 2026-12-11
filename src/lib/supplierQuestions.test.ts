import { describe, expect, it } from "vitest";

import { NO_AI_QUESTION, domainOf, scanDate, supplierEmail, supplierItems, supplierQuestion, type SupplierGap } from "./supplierQuestions";

const gap = (id: string, title = "Worth checking: something", severity: SupplierGap["severity"] = "medium"): SupplierGap => ({
  id,
  severity,
  title,
  evidence: [],
});

// Every gap id the scanner emits (intelligence-on-tap-scanner src/gaps.ts).
const KNOWN = [
  "broad-ai-act-claim",
  "high-risk-no-governance",
  "vendor-not-on-subprocessor-list:openai",
  "no-subprocessor-list",
  "llm-provider-unnamed",
  "ai-no-statement",
  "privacy-silent-on-ai",
  "ai-faces-users",
  "security-certified-ai-not",
  "inconsistency:0:data-location",
  "outdated:gdpr-2016",
  "placeholder-content",
  "financial-no-dora",
  "finance-no-dora",
  "nis2-buyers-no-security-page",
  "no-privacy-policy-found",
];

const BANNED = /\b(non-?compliant|compliant|compliance|adherence|breach(es)?|violat\w*|price|€|\$|offer)\b/i;

describe("supplierQuestion", () => {
  it("has a specific question for every gap id the scanner emits, none of them generic", () => {
    for (const id of KNOWN) {
      const q = supplierQuestion(gap(id));
      expect(q, id).toMatch(/\?$/);
      expect(q, id).not.toMatch(/We noticed this/);
    }
  });

  it("never uses verdict words or prices", () => {
    for (const id of [...KNOWN, "something-new"]) expect(supplierQuestion(gap(id)), id).not.toMatch(BANNED);
    expect(NO_AI_QUESTION).not.toMatch(BANNED);
  });

  it("names the vendor, topic or item from the scanner's title", () => {
    expect(
      supplierQuestion(gap("vendor-not-on-subprocessor-list:openai", "Worth checking: OpenAI is named on your site but not on the subprocessor list we read")),
    ).toContain("Does our data reach OpenAI?");
    expect(supplierQuestion(gap("vendor-not-on-subprocessor-list:anthropic", "Worth checking: an AI provider isn't listed"))).toContain("reach anthropic");
    expect(
      supplierQuestion(gap("inconsistency:1:where", "Worth checking: your pages say different things about where data is stored")),
    ).toBe("Your pages say different things about where data is stored. Which version is current?");
    expect(supplierQuestion(gap("outdated:x", "Worth checking: an out-of-date reference to the GDPR of 2016"))).toContain("refers to the GDPR of 2016");
  });

  it("falls back to a generic question built from the title", () => {
    expect(supplierQuestion(gap("brand-new-check", "Worth checking: Your pages mention a new thing."))).toBe(
      "We noticed this on your public pages: your pages mention a new thing. Can you tell us more?",
    );
    expect(supplierQuestion(gap("brand-new-check", ""))).toMatch(/\?$/);
  });
});

describe("supplierItems", () => {
  it("orders by severity and keeps the evidence", () => {
    const ev = [{ quote: "Fully EU AI Act compliant", url: "https://x.io/trust" }];
    const items = supplierItems([gap("ai-faces-users", "", "low"), { ...gap("broad-ai-act-claim", "", "high"), evidence: ev }]);
    expect(items.map((i) => i.id)).toEqual(["broad-ai-act-claim", "ai-faces-users"]);
    expect(items[0].evidence).toBe(ev);
  });
  it("asks whether they use AI at all when the scan found none", () => {
    const items = supplierItems([gap("finance-no-dora")], true);
    expect(items[0].question).toBe(NO_AI_QUESTION);
    expect(items).toHaveLength(2);
  });
});

describe("helpers", () => {
  it("domainOf strips scheme, www and path", () => {
    expect(domainOf("https://www.acme.example.com/")).toBe("acme.example.com");
    expect(domainOf("beta.example.org/x")).toBe("beta.example.org");
  });
  it("scanDate is a UTC calendar date", () => {
    expect(scanDate("2026-12-10T23:59:00Z")).toBe("10 December 2026");
    expect(scanDate("nonsense")).toBe("nonsense");
  });
});

describe("supplierEmail", () => {
  const scan = { origin: "https://www.example.com/", scannedAt: "2026-12-10T20:55:00Z", pages: [1, 2, 3] };
  const items = supplierItems([
    { ...gap("broad-ai-act-claim", "", "high"), evidence: [{ quote: "Fully EU AI Act compliant", url: "https://www.example.com/trust" }] },
    gap("no-privacy-policy-found", "", "low"),
  ]);
  const text = supplierEmail(scan, items);

  it("has an intro, numbered questions with quotes and links, the date and the disclaimer", () => {
    expect(text).toMatch(/^Subject: Questions about your use of AI\n\nHi,\n\nAs part of our supplier review we read the public pages on example\.com/);
    expect(text).toContain("1. Your site mentions the EU AI Act.");
    expect(text).toContain('   Your site says: "Fully EU AI Act compliant"\n   https://www.example.com/trust');
    expect(text).toContain("2. We couldn't find a privacy policy");
    expect(text).toContain("Scan date: 10 December 2026 from 3 public pages.");
    expect(text.trimEnd().split("\n").at(-1)).toBe(
      "Based on your public web pages on 10 December 2026. These are questions worth asking, not findings that you break any rule.",
    );
  });

  it("is plain text, and only the supplier's own quotes use verdict words", () => {
    expect(text).not.toMatch(/<[a-z]/i);
    const ours = text
      .split("\n")
      .filter((l) => !l.includes("Your site says:"))
      .join("\n");
    expect(ours).not.toMatch(BANNED);
  });

  it("says so when there is nothing to ask", () => {
    expect(supplierEmail(scan, [])).toContain("no questions came up");
  });
});
