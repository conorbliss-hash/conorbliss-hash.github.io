import { describe, expect, it } from "vitest";

import {
  AUTOMATED_DECISIONS_QUESTION,
  DORA_DETAIL_QUESTION,
  NO_AI_QUESTION,
  domainOf,
  scanDate,
  supplierEmail,
  supplierItems,
  supplierQuestion,
  supplierSubject,
  type SupplierGap,
  type SupplierReadiness,
} from "./supplierQuestions";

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
    expect(items[0].evidence).toEqual([{ ...ev[0], label: "why" }]);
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
    expect(text).toMatch(/^Hi,\n\nAs part of our supplier review we read the public pages on example\.com/);
    expect(text).not.toContain("Subject:");
    expect(text).toContain("1. Your site mentions the EU AI Act.");
    expect(text).toContain('   Why we ask: "Fully EU AI Act compliant"\n   https://www.example.com/trust');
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
      .filter((l) => !/Why we ask:|Your site already says:/.test(l))
      .join("\n");
    expect(ours).not.toMatch(BANNED);
  });

  it("says so when there is nothing to ask", () => {
    expect(supplierEmail(scan, [])).toContain("no questions came up");
  });
});

// Fixes from the 11 Dec supplier persona test (strategy/supplier_persona_test_2026-12-11.md).
const answered = (id: string, quote: string) => ({ id, status: "answered", evidence: [{ quote, url: `https://x.io/${id}` }] });

describe("persona-test fixes", () => {
  it("doesn't ask what the site already answers, and shows the site's words instead", () => {
    const readiness: SupplierReadiness = {
      checked: [answered("providers", "We use OpenAI GPT-4o."), answered("training", "Customer data is never used for training."), { id: "location", status: "silent", evidence: [] }],
    };
    const [item] = supplierItems([gap("llm-provider-unnamed")], false, readiness);
    expect(item.question).toBe("Where is our data processed?");
    expect(item.evidence.map((e) => [e.label, e.quote])).toEqual([
      ["says", "We use OpenAI GPT-4o."],
      ["says", "Customer data is never used for training."],
    ]);
  });

  it("drops a question whose every part the site answers", () => {
    const readiness = { checked: [answered("disclosure", "You are chatting with our AI assistant.")] };
    expect(supplierItems([gap("ai-faces-users")], false, readiness)).toEqual([]);
  });

  it("doesn't count a cookie notice as saying where customer data is processed", () => {
    const readiness = { checked: [answered("location", "Cookies may transmit data about your visit to servers in the US.")] };
    expect(supplierItems([gap("llm-provider-unnamed")], false, readiness)[0].question).toContain("Where is our data processed?");
  });

  it("asks without readiness exactly as before", () => {
    expect(supplierQuestion(gap("llm-provider-unnamed"))).toBe(
      "Which AI provider or model is behind your AI features? Where is our data processed? Is any of our data used to train models?",
    );
  });

  it("asks the 'is it AI?' clash first and makes the high-risk question conditional", () => {
    const shared = { quote: "Launches AI triage", url: "https://x.io/news" };
    const items = supplierItems([
      { ...gap("high-risk-no-governance:medical-device", "", "high"), evidence: [shared] },
      { ...gap("inconsistency:0:ai", "Worth checking: your pages say different things about whether triage is AI-based", "medium"), evidence: [shared] },
    ]);
    expect(items[0].id).toBe("inconsistency:0:ai");
    expect(items[1].question).toMatch(/^If triage uses AI: your AI appears to sit inside a CE-marked medical device\. What is the device's MDR class/);
  });

  it("merges two clashes that quote the same sentence", () => {
    const a = { quote: "Data stays in Sweden.", url: "https://x.io/a" };
    const b = { quote: "We use US data centres.", url: "https://x.io/b" };
    const c = { quote: "Hosted in the EU.", url: "https://x.io/c" };
    const items = supplierItems([
      { ...gap("inconsistency:0:where", "Worth checking: your pages say different things about where data is stored"), evidence: [a, b] },
      { ...gap("inconsistency:1:hosting", "Worth checking: your pages say different things about hosting"), evidence: [b, c] },
    ]);
    expect(items).toHaveLength(1);
    expect(items[0].evidence.map((e) => e.quote)).toEqual([a.quote, b.quote, c.quote]);
  });

  it("asks about automated decisions the site describes, even when that answer isn't a gap", () => {
    const readiness = { checked: [answered("oversight", "Some credit decisions are made by automated means, without human involvement.")] };
    const items = supplierItems([gap("inconsistency:0:markets", "Worth checking: your pages say different things about number of markets")], false, readiness);
    expect(items[0].question).toBe(AUTOMATED_DECISIONS_QUESTION);
    expect(items[0].evidence[0].label).toBe("why");
    expect(AUTOMATED_DECISIONS_QUESTION).not.toMatch(BANNED);
    for (const q of [
      "There is neither profiling nor automated decision-making.",
      "Automated decision-making is not used.",
      "You have the right not to be subject to a decision based solely on automated processing, including profiling.",
      "Right to object to automated decision making",
      "We use profiling to personalise our newsletters.",
    ])
      expect(supplierItems([], false, { checked: [answered("oversight", q)] }).map((i) => i.id), q).not.toContain("automated-decisions");
  });

  it("asks a question the site only partly answers, once", () => {
    const readiness = { checked: [{ id: "testing", status: "claimed", evidence: [{ quote: "Bias tested.", url: "https://x.io/t" }] }] };
    const items = supplierItems([], false, readiness);
    expect(items.map((i) => i.id)).toEqual(["claimed:testing"]);
    expect(items[0].evidence[0]).toMatchObject({ label: "why", quote: "Bias tested." });
    const covered = { checked: [{ id: "providers", status: "claimed", evidence: [] }] };
    expect(supplierItems([gap("llm-provider-unnamed")], false, covered).map((i) => i.id)).toEqual(["llm-provider-unnamed"]);
  });

  it("subject says AI only when a question is about AI", () => {
    expect(supplierSubject(supplierItems([gap("inconsistency:0:markets", "Worth checking: your pages say different things about markets")]))).toBe(
      "Questions about your public pages",
    );
    expect(supplierSubject(supplierItems([gap("ai-faces-users")]))).toBe("Questions about your use of AI");
  });

  it("shows no 'why' quote for the security-page question (the scanner's quote is about who they sell to)", () => {
    const [item] = supplierItems([{ ...gap("nis2-buyers-no-security-page"), evidence: [{ quote: "Hiring for public services.", url: "https://x.io" }] }]);
    expect(item.evidence).toEqual([]);
    expect(item.question).not.toMatch(/NIS2 sectors/);
  });

  it("asks a licensed financial firm for its DORA detail when it only mentions DORA, plus its automated decisions (the Brite case)", () => {
    const claims = {
      financial_licence: [{ licence: "payment institution" }],
      regulation_mentions: [
        { regulation: "GDPR_AUTOMATED_DECISIONS", quote: "Some payment decisions are made automatically, based on your transaction data.", url: "https://x.io/privacy" },
        { regulation: "DORA", quote: "Our controls are mapped to PSD2, GDPR and DORA.", url: "https://x.io/business" },
      ],
    };
    const items = supplierItems([gap("inconsistency:0:markets", "Worth checking: your pages say different things about markets")], false, undefined, claims);
    expect(items.map((i) => i.id)).toEqual(["automated-decisions", "inconsistency:0:markets", "dora-detail"]);
    expect(items[2].question).toBe(DORA_DETAIL_QUESTION);
    expect(items[2].evidence[0]).toMatchObject({ label: "says", quote: "Our controls are mapped to PSD2, GDPR and DORA." });
    expect(supplierSubject(items)).toBe("Questions about your use of AI");
    expect(DORA_DETAIL_QUESTION).not.toMatch(BANNED);
    // No licence, or a DORA gap already raised: no extra DORA question.
    expect(supplierItems([], false, undefined, { regulation_mentions: claims.regulation_mentions }).map((i) => i.id)).toEqual(["automated-decisions"]);
    expect(supplierItems([gap("financial-no-dora")], false, undefined, claims).filter((i) => /dora/.test(i.id))).toHaveLength(1);
  });
});
