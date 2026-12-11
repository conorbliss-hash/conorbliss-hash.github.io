import type { Evidence } from "@/lib/answerPack";

/** Supplier mode: the same site scan, read by a buyer checking a supplier. Each gap the scanner
 * finds becomes a question worth asking that supplier. Wording rule for this public page: these are
 * questions, never verdicts. No "compliant", "non-compliant", "breaches" or "violates". */

export type SupplierGap = { id: string; severity: "high" | "medium" | "low"; title: string; evidence: Evidence[] };
export type SupplierItem = { id: string; severity: SupplierGap["severity"]; question: string; evidence: Evidence[] };

// The scanner's titles start "Worth checking: ..." and carry the specifics (vendor, topic, item).
const after = (title: string, re: RegExp) => title.replace(/^Worth checking:\s*/i, "").match(re)?.[1]?.trim();

const QUESTIONS: Record<string, (g: SupplierGap) => string> = {
  "broad-ai-act-claim": () =>
    "Your site mentions the EU AI Act. Can you share the evidence behind that: how you classified your AI under the Act, and the documentation and human oversight you have in place?",
  "high-risk-no-governance": () =>
    "Your AI appears to be used for a purpose the AI Act treats as high-risk. Who is the provider under the Act, and how do you manage the risk (AI policy, risk assessment, human oversight)?",
  "vendor-not-on-subprocessor-list": (g) => {
    const vendor = after(g.title, /^(.+?) is named on your site/) ?? g.id.split(":")[1] ?? "the AI provider you name";
    return `Does our data reach ${vendor}? If so, where is it on your subprocessor list, and where does it process our data?`;
  },
  "no-subprocessor-list": () => "Can you share your subprocessor list, including the AI providers, and where each one processes our data?",
  "llm-provider-unnamed": () =>
    "Which AI provider or model is behind your AI features, where is our data processed, and is any of it used to train models?",
  "ai-no-statement": () =>
    "Do you have an AI policy or statement? Which features use AI, which models and vendors are behind them, and who approved their use?",
  "privacy-silent-on-ai": () =>
    "Does personal data pass through your AI features? If so, where do you explain that to the people concerned (GDPR Arts. 13–14 and 22)?",
  "ai-faces-users": () =>
    "When people interact with your AI, how are they told it's AI, and how is AI-generated content marked (AI Act Art. 50)?",
  "security-certified-ai-not": () =>
    "You show security certification. Do you have anything similar for AI, such as ISO/IEC 42001 or a documented AI governance process?",
  inconsistency: (g) => {
    const topic = after(g.title, /say different things about (.+)$/);
    return topic
      ? `Your pages say different things about ${topic}. Which version is current?`
      : "Two of your pages say different things. Which version is current?";
  },
  outdated: (g) => {
    const item = after(g.title, /out-of-date reference to (.+)$/);
    return item
      ? `One of your pages refers to ${item}, which looks out of date. Is that page current?`
      : "One of your pages has a reference that looks out of date. Is that page current?";
  },
  "placeholder-content": () =>
    "Some of your public pages show placeholder or test content. Are those pages maintained, and are the claims on them current?",
  "financial-no-dora": () =>
    "As a licensed financial firm, how do you handle DORA: ICT risk management, incident reporting, testing, and your register of ICT suppliers, including AI providers?",
  "finance-no-dora": () =>
    "You sell to banks and insurers. Can you share your DORA contract terms or addendum, and what we need for our register of ICT suppliers?",
  "nis2-buyers-no-security-page": () =>
    "We couldn't find a security or trust page, and customers in NIS2 sectors (public, health, infrastructure) need one for supply-chain reviews. Can you share your security documentation or a completed security questionnaire?",
  "no-privacy-policy-found": () => "We couldn't find a privacy policy from your public pages. Where can we read it?",
};

/** Ids are exact ("ai-faces-users") or a family with a suffix ("inconsistency:0:data-location",
 * "vendor-not-on-subprocessor-list:openai", "outdated:gdpr-2016"). Unknown ids get a generic question. */
export const supplierQuestion = (g: SupplierGap): string => {
  const make = QUESTIONS[g.id] ?? QUESTIONS[g.id.split(":")[0]];
  if (make) return make(g);
  const point = g.title.replace(/^Worth checking:\s*/i, "").replace(/[.?]+$/, "");
  return point ? `We noticed this on your public pages: ${point.charAt(0).toLowerCase()}${point.slice(1)}. Can you tell us more?` : "Can you tell us more about how you use AI with our data?";
};

/** Asked first when the scan found no sign of AI on the supplier's pages. */
export const NO_AI_QUESTION =
  "We found no mention of AI on your public pages. Do you use AI anywhere that touches our data, including staff tools like ChatGPT or Copilot, or AI services from your own suppliers?";

const ORDER = { high: 0, medium: 1, low: 2 } as const;

export const supplierItems = (gaps: SupplierGap[], noAI = false): SupplierItem[] => {
  const items = [...gaps]
    .sort((a, b) => ORDER[a.severity] - ORDER[b.severity])
    .map((g) => ({ id: g.id, severity: g.severity, question: supplierQuestion(g), evidence: g.evidence }));
  return noAI ? [{ id: "no-ai-found", severity: "high", question: NO_AI_QUESTION, evidence: [] }, ...items] : items;
};

export const domainOf = (origin: string) => {
  try {
    return new URL(origin).hostname.replace(/^www\./, "");
  } catch {
    return origin.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
  }
};

/** "10 December 2026", in UTC so a scan date doesn't shift with the reader's timezone. */
export const scanDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
};

export const disclaimer = (date: string, whose: "their" | "your" = "their") =>
  `Based on ${whose} public web pages on ${date}. These are questions worth asking, not findings that ${whose === "your" ? "you break" : "they break"} any rule.`;

/** Plain text for "Copy as email": a short intro, numbered questions with quotes and links, the scan date. */
export const supplierEmail = (scan: { origin: string; scannedAt: string; pages?: unknown[] }, items: SupplierItem[]): string => {
  const domain = domainOf(scan.origin);
  const date = scanDate(scan.scannedAt);
  const lines = [
    "Subject: Questions about your use of AI",
    "",
    "Hi,",
    "",
    items.length
      ? `As part of our supplier review we read the public pages on ${domain} about AI and data. A few questions are worth asking before we go further:`
      : `As part of our supplier review we read the public pages on ${domain} about AI and data, and no questions came up from them.`,
  ];
  items.forEach((it, i) => {
    lines.push("", `${i + 1}. ${it.question}`);
    for (const e of it.evidence) lines.push(`   Your site says: "${e.quote}"`, `   ${e.url}`);
  });
  const read = scan.pages?.length ? ` from ${scan.pages.length} public page${scan.pages.length === 1 ? "" : "s"}` : "";
  lines.push("", "Thanks in advance.", "", "---", `Scan date: ${date}${read}.`, disclaimer(date, "your"));
  return lines.join("\n");
};
