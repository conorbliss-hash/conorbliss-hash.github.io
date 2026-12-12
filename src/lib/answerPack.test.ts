import { describe, expect, it } from "vitest";

import { aiPageMarkdown, BANK, buildPack, packCsv, STATUS_LABEL, toWriteTile, TRUST_IDS, type Readiness } from "./answerPack";

const r: Readiness = {
  answered: 2,
  contradicted: 1,
  web: 9,
  total: 20,
  checked: [
    { n: 19, id: "features", short: "", status: "answered", note: "", evidence: [{ quote: "Acme Triage is our AI-powered triage tool", url: "https://www.acme-health.example.com/en/" }] },
    { n: 14, id: "location", short: "", status: "contradicted", note: "", evidence: [{ quote: "Data stays in Sweden", url: "https://x.se/a" }, { quote: "Support may access data from the US", url: "https://x.se/b" }] },
    { n: 20, id: "ai-act-role", short: "", status: "claimed", note: "", evidence: [{ quote: "We follow the AI Act", url: "https://x.se/c" }] },
    { n: 2, id: "providers", short: "", status: "silent", note: "", evidence: [] },
  ],
};

describe("answer pack", () => {
  it("covers all 20 bank questions once, in bank order", () => {
    const p = buildPack(r);
    expect(p.total).toBe(20);
    expect(new Set(p.items.map((i) => i.id)).size).toBe(20);
    expect(p.items.map((i) => i.n)).toEqual(BANK.map((q) => q.n));
    expect(BANK.filter((q) => q.web)).toHaveLength(9);
  });

  it("drafts only from the site's own quotes and marks what to add", () => {
    const p = buildPack(r);
    const by = (id: string) => p.items.find((i) => i.id === id)!;
    expect(by("features").status).toBe("answered");
    expect(by("features").draft).toBe("Acme Triage is our AI-powered triage tool. (Source: acme-health.example.com/en)");
    expect(by("location").status).toBe("contradicted");
    expect(by("location").draft).toMatch(/^\[Fix before answering/);
    expect(by("ai-act-role").status).toBe("thin");
    expect(by("providers").status).toBe("missing");
    expect(by("monitoring").status).toBe("private");
    // A web question the scanner didn't return counts as missing, never as answered.
    expect(by("training").status).toBe("missing");
    expect(p.counts).toEqual({ answered: 1, contradicted: 1, thin: 1, trust: 0, missing: 6, private: 11 });
  });

  it("exports a CSV with a header, a note and 20 rows, quotes escaped", () => {
    const csv = packCsv(buildPack(r), "acme-health.example.com");
    const lines = csv.trim().split("\r\n");
    expect(lines).toHaveLength(22);
    expect(lines[1]).toBe('"#","Question","Status","Draft answer","Have ready if asked","Source pages"');
    // The "have ready" line is its own column, not part of the answer.
    expect(csv).toContain('"Acme Triage is our AI-powered triage tool. (Source: acme-health.example.com/en)","An AI inventory listing every AI feature."');
    expect(csv).not.toContain("Attach if asked");
    const quoted = packCsv(buildPack({ ...r, checked: [{ n: 19, id: "features", short: "", status: "answered", note: "", evidence: [{ quote: 'We call it "Triage"', url: "https://example.com/" }] }] }), "example.com");
    expect(quoted).toContain('"We call it ""Triage"". (Source: example.com)"');
  });

  it("builds a How-we-use-AI draft from the same answers", () => {
    const md = aiPageMarkdown(buildPack(r), "Acme");
    expect(md).toMatch(/^# How Acme uses AI/);
    expect(md).toContain("> Acme Triage is our AI-powered triage tool");
    expect(md).toContain("[Your pages disagree on this.");
    expect(md).toContain("[Write this: The model and provider for each feature");
  });

  describe("pasteable drafts", () => {
    const one = (evidence: { quote: string; url: string }[]) =>
      buildPack({ ...r, checked: [{ n: 2, id: "providers", short: "", status: "answered", note: "", evidence }] }).items.find((i) => i.id === "providers")!;

    it("is the firm's own sentences and the source page, with no lead-in and no attach note", () => {
      const i = one([
        { quote: "We use Microsoft as our AI provider.", url: "https://www.example.com/privacy" },
        { quote: "  models run   in the EU ", url: "https://www.example.com/privacy" },
        { quote: "No customer data leaves the EEA!", url: "https://example.com/security/" },
      ]);
      expect(i.draft).toBe("We use Microsoft as our AI provider. Models run in the EU. No customer data leaves the EEA! (Source: example.com/privacy, example.com/security)");
      expect(i.draft).not.toMatch(/As stated on our website|Attach if asked|\[/);
      expect(i.haveReady).toBe("The model and provider for each feature, as a sub-processor list.");
    });

    it("doesn't repeat a quote the scanner returned twice", () => {
      const i = one([
        { quote: "We use Microsoft.", url: "https://example.com/a" },
        { quote: "We use Microsoft.", url: "https://example.com/b" },
      ]);
      expect(i.draft).toBe("We use Microsoft. (Source: example.com/a, example.com/b)");
    });

    it("drops a quote that is only a fragment of a longer one", () => {
      const i = one([
        { quote: "ISO 42001", url: "https://example.com/" },
        { quote: "ISO 42001 certified by an accredited body and ISO 27001.", url: "https://example.com/trust" },
      ]);
      expect(i.draft).toBe("ISO 42001 certified by an accredited body and ISO 27001. (Source: example.com, example.com/trust)");
    });

    it("an answered item with no quote stays a placeholder, never a pasteable-looking answer", () => {
      const i = one([]);
      expect(i.draft).toMatch(/^\[/);
      expect(i.haveReady).toBeUndefined();
    });

    it("missing and private drafts stay bracketed placeholders, with no have-ready line", () => {
      const p = buildPack(r);
      for (const i of p.items.filter((x) => x.status === "missing" || x.status === "private")) {
        expect(i.draft).toMatch(/^\[.*\]$/);
        expect(i.haveReady).toBeUndefined();
      }
    });
  });

  describe("records questions", () => {
    it("say where the answer usually lives, not that a website can't show it", () => {
      const p = buildPack(r);
      const audit = p.items.find((i) => i.id === "audit")!;
      expect(audit.status).toBe("private");
      expect(audit.draft).toBe(
        "[Usually in your own records. If you publish it (for example in a trust centre), link to it. To answer, you need: An audit clause and an evidence pack you can send.]",
      );
      expect(p.items.some((i) => i.draft.includes("can't show"))).toBe(false);
    });

    it("the tile splits internal records from gaps on the site", () => {
      expect(toWriteTile(buildPack(r).counts)).toEqual({ n: 17, label: "11 need your internal records · 6 missing from your site" });
      expect(toWriteTile({ answered: 0, contradicted: 0, thin: 0, trust: 0, missing: 1, private: 11 }).label).toBe("11 need your internal records · 1 missing from your site");
      expect(toWriteTile({ answered: 0, contradicted: 0, thin: 0, trust: 3, missing: 0, private: 1 })).toEqual({ n: 4, label: "1 needs your internal records · 3 to check in your trust centre" });
      expect(toWriteTile({ answered: 20, contradicted: 0, thin: 0, trust: 0, missing: 0, private: 0 })).toEqual({ n: 0, label: "nothing left to write" });
    });
  });

  describe("trust centre", () => {
    const tc = { url: "https://trust.example.com", readable: false, platform: "vanta" };

    it("an unreadable trust centre turns its missing and private answers into 'Check your trust centre'", () => {
      const p = buildPack(r, { trustCentre: tc });
      expect(STATUS_LABEL.trust).toBe("Check your trust centre");
      for (const i of p.items) {
        const before = buildPack(r).items.find((x) => x.id === i.id)!;
        if (TRUST_IDS.has(i.id) && (before.status === "missing" || before.status === "private")) {
          expect(i.status).toBe("trust");
          expect(i.draft).toBe("[Check your trust centre covers this first.] See our trust centre: https://trust.example.com");
          expect(i.haveReady).toBe(i.needs);
        } else {
          expect(i.status).toBe(before.status);
        }
      }
      // providers (silent), assessment, documentation, incidents, accountability, attacks, audit, training (not returned).
      expect(p.counts.trust).toBe(8);
      // Answered, contradicted and thin answers are never replaced.
      expect(p.items.find((i) => i.id === "location")!.status).toBe("contradicted");
      expect(p.items.find((i) => i.id === "ai-act-role")!.status).toBe("thin");
      expect(p.trustCentre).toBe("https://trust.example.com");
      expect(aiPageMarkdown(p, "Example")).toContain("[Check your trust centre first (https://trust.example.com). Then write this: The model and provider");
    });

    it("a readable trust centre, or none (old cached results), changes nothing", () => {
      expect(buildPack(r, { trustCentre: { ...tc, readable: true } })).toEqual(buildPack(r));
      expect(buildPack(r, {})).toEqual(buildPack(r));
      expect(buildPack(r).trustCentre).toBeUndefined();
    });
  });
});

describe("records questions with public evidence (scanner 11 Dec)", () => {
  it("shows a partly public records answer as 'Mentioned, no detail' with the quote", () => {
    const r = {
      checked: [],
      records: [{ n: 5, id: "logging", short: "", status: "claimed" as const, note: "", evidence: [{ quote: "We keep audit logging on every privileged action.", url: "https://example.com/security" }] }],
      answered: 0,
      contradicted: 0,
      web: 9,
      total: 20,
    };
    const p = buildPack(r);
    const logging = p.items.find((i) => i.id === "logging")!;
    expect(logging.status).toBe("thin");
    expect(logging.draft).toContain("We keep audit logging on every privileged action.");
    expect(p.items.find((i) => i.id === "audit")!.status).toBe("private");
  });
});
