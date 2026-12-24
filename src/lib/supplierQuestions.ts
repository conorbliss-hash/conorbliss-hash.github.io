import type { Evidence } from "@/lib/answerPack";
import { isAIGap } from "@/lib/scanAI";

/** Supplier mode: the same site scan, read by a buyer checking a supplier. Each gap the scanner
 * finds becomes a question worth asking that supplier. Wording rule for this public page: these are
 * questions, never verdicts. No "compliant", "non-compliant", "breaches" or "violates". */

export type SupplierGap = { id: string; severity: "high" | "medium" | "low"; title: string; evidence: Evidence[] };
/** "why": the quote that made us ask. "says": what their site says on the point (a partial answer,
 * or an answer to part of the question, so the buyer can put it in the contract). */
export type SupplierEvidence = Evidence & { label: "why" | "says" };
export type SupplierItem = { id: string; severity: SupplierGap["severity"]; question: string; evidence: SupplierEvidence[]; ai: boolean };

/** The slice of the scanner's claims that supplier mode reads. */
export type SupplierClaims = { financial_licence?: unknown[]; regulation_mentions?: { regulation: string; quote: string; url: string }[] };

/** The slice of the scanner's readiness check that supplier mode reads: one row per web-answerable question. */
export type SupplierReadiness = { checked: { id: string; status: string; evidence: Evidence[] }[] };

export const EVIDENCE_LABEL: Record<SupplierEvidence["label"], string> = { why: "Why we ask:", says: "Their site already says:" };

// The scanner's titles start "Worth checking: ..." and carry the specifics (vendor, topic, item).
const after = (title: string, re: RegExp) => title.replace(/^Worth checking:\s*/i, "").match(re)?.[1]?.trim();

/** A question is a lead sentence plus parts. Each part can name the readiness question that answers
 * it: when the supplier's site already answers that one, the part is dropped and the site's own words
 * are shown instead. A question whose lead is empty and whose parts are all answered is dropped. */
type Part = { ask: string; answeredBy?: string };
type Spec = { lead?: (g: SupplierGap) => string; parts?: Part[]; context?: boolean };

const HIGH_RISK_PARTS: Part[] = [
  { ask: "Are you the provider under the Act, and how did you classify the system?", answeredBy: "ai-act-role" },
  { ask: "Who is accountable for the AI, and is there an AI policy and a risk assessment?", answeredBy: "accountability" },
  { ask: "How does human oversight work in practice?", answeredBy: "oversight" },
];

const SPECS: Record<string, Spec> = {
  "broad-ai-act-claim": {
    lead: () => "Your site mentions the EU AI Act. Can you share the evidence behind that, such as your AI Act documentation?",
    parts: [
      { ask: "How did you classify your AI under the Act?", answeredBy: "ai-act-role" },
      { ask: "What human oversight is in place?", answeredBy: "oversight" },
    ],
  },
  "high-risk-no-governance": {
    lead: () =>
      "Your AI appears to be used for a purpose the AI Act treats as high-risk. What will you give us as the deployer: instructions for use, logs, and what we must tell the people affected?",
    parts: HIGH_RISK_PARTS,
  },
  // A CE-marked device has its provider and risk file already; the buyer's questions are MDR and oversight.
  "high-risk-no-governance:medical-device": {
    lead: () =>
      "Your AI appears to sit inside a CE-marked medical device. What is the device's MDR class, and how does your MDR file cover the AI and the AI Act?",
    parts: [{ ask: "Where does a clinician confirm the AI's output?", answeredBy: "oversight" }],
  },
  "vendor-not-on-subprocessor-list": {
    lead: (g) => {
      const vendor = after(g.title, /^(.+?) is named on your site/) ?? g.id.split(":")[1] ?? "the AI provider you name";
      return `Does our data reach ${vendor}? If so, where is it on your subprocessor list, and where does it process our data?`;
    },
  },
  "no-subprocessor-list": { lead: () => "Can you share your subprocessor list, including the AI providers, and where each one processes our data?" },
  "llm-provider-unnamed": {
    parts: [
      { ask: "Which AI provider or model is behind your AI features?", answeredBy: "providers" },
      { ask: "Where is our data processed?", answeredBy: "location" },
      { ask: "Is any of our data used to train models?", answeredBy: "training" },
    ],
  },
  "ai-no-statement": {
    parts: [
      { ask: "Do you have an AI policy or statement, and who approved the use of AI?", answeredBy: "accountability" },
      { ask: "Which features use AI?", answeredBy: "features" },
      { ask: "Which models and vendors are behind them?", answeredBy: "providers" },
    ],
  },
  "privacy-silent-on-ai": {
    lead: () => "Does personal data pass through your AI features? If so, where do you explain that to the people concerned (GDPR Arts. 13–14 and 22)?",
  },
  "ai-faces-users": {
    parts: [{ ask: "When people interact with your AI, how are they told it's AI, and how is AI-generated content marked (AI Act Art. 50)?", answeredBy: "disclosure" }],
  },
  "security-certified-ai-not": {
    lead: () => "You show security certification. Do you have anything similar for AI, such as ISO/IEC 42001 or a documented AI governance process?",
  },
  inconsistency: {
    lead: (g) => {
      const topic = after(g.title, /say different things about (.+)$/);
      return topic ? `Your pages say different things about ${topic}. Which version is current?` : "Two of your pages say different things. Which version is current?";
    },
  },
  outdated: {
    lead: (g) => {
      const item = after(g.title, /out-of-date reference to (.+)$/);
      return item ? `One of your pages refers to ${item}, which looks out of date. Is that page current?` : "One of your pages has a reference that looks out of date. Is that page current?";
    },
  },
  "placeholder-content": { lead: () => "Some of your public pages show placeholder or test content. Are those pages maintained, and are the claims on them current?" },
  "financial-no-dora": {
    lead: () => "As a licensed financial firm, how do you handle DORA: ICT risk management, incident reporting, testing, and your register of ICT third-party providers, including AI providers?",
  },
  "finance-no-dora": {
    lead: () => "You sell to financial firms such as banks or insurers. Can you share your DORA contract terms or addendum, and the details a financial customer needs for its register of ICT third-party providers?",
  },
  // The scanner's evidence here is a quote about who they sell to, which doesn't explain why a buyer asks.
  "nis2-buyers-no-security-page": {
    lead: () => "We couldn't find a security or trust page on your site. Can you share your security documentation or a completed security questionnaire?",
    context: false,
  },
  "no-privacy-policy-found": { lead: () => "We couldn't find a privacy policy from your public pages. Where can we read it?" },
};

// A cookie notice saying where analytics data goes doesn't answer where a customer's data is processed.
const realAnswer = (e: Evidence) => !/\bcookies?\b/i.test(e.quote);
const specOf = (id: string): Spec | undefined => SPECS[id] ?? SPECS[id.split(":")[0]];

const answeredMap = (r?: SupplierReadiness) =>
  new Map(
    (r?.checked ?? [])
      .filter((c) => c.status === "answered")
      .map((c) => [c.id, c.evidence.filter(realAnswer)] as const)
      .filter(([, ev]) => ev.length > 0),
  );

const build = (g: SupplierGap, answered: Map<string, Evidence[]>): { question: string; says: Evidence[] } | null => {
  const spec = specOf(g.id);
  if (!spec) {
    const point = g.title.replace(/^Worth checking:\s*/i, "").replace(/[.?]+$/, "");
    return {
      question: point ? `We noticed this on your public pages: ${point.charAt(0).toLowerCase()}${point.slice(1)}. Can you tell us more?` : "Can you tell us more about how you use AI with our data?",
      says: [],
    };
  }
  const says: Evidence[] = [];
  const asks: string[] = [];
  for (const p of spec.parts ?? []) {
    const ev = p.answeredBy ? answered.get(p.answeredBy) : undefined;
    if (ev?.length) says.push(ev[0]);
    else asks.push(p.ask);
  }
  const lead = spec.lead?.(g);
  if (!lead && !asks.length) return null;
  return { question: [lead, ...asks].filter(Boolean).join(" "), says };
};

/** Ids are exact ("ai-faces-users") or a family with a suffix ("inconsistency:0:data-location",
 * "vendor-not-on-subprocessor-list:openai", "outdated:gdpr-2016"). Unknown ids get a generic question.
 * Without readiness, every part is asked. */
export const supplierQuestion = (g: SupplierGap, readiness?: SupplierReadiness): string =>
  build(g, answeredMap(readiness))?.question ?? "";

/** Asked first when the scan found no sign of AI on the supplier's pages. */
export const NO_AI_QUESTION =
  "We found no mention of AI on your public pages. Do you use AI anywhere that touches our data, including staff tools like ChatGPT or Copilot, or AI services from your own suppliers?";

/** Asked when the site describes decisions about people made by automated means. */
export const AUTOMATED_DECISIONS_QUESTION =
  "Your site mentions automated decision-making. Do you make any fully automated decisions about people? If so, how can a person ask for a human to review one, and where do you explain this to them (GDPR Art. 22)?";
const AUTOMATED = /\bautomated (individual )?decision|\bdecisions?\b[^.]{0,60}\bautomat|\bautomat\w*\b[^.]{0,40}\bdecisions?\b/i;
// Standard rights wording ("the right not to be subject to a decision based solely on automated
// processing") is in almost every EU privacy notice, and denials ("is not used") aren't signs either.
const RIGHTS_WORDING = /\bright(s)? (not )?to\b|\bbased solely on\b|\bobject to\b/i;
const DENIES_AUTOMATED =
  /\b(no|neither|nor|not|never|don't|doesn't|do not|does not)\b[^.]{0,40}\b(automat|profiling)|\bautomat[^.]{0,60}\b(not|never)\b|\bdoes not take place\b/i;

/** A licensed financial firm is in DORA's scope itself; the own-company scan raises no gap when its site
 * mentions DORA, but a buyer still asks for the detail. */
export const DORA_DETAIL_QUESTION =
  "Your site mentions DORA. Can you share how you meet it: your ICT risk framework, incident reporting, resilience testing, and your register of ICT third-party providers, including AI providers?";

/** Questions the site touches on without the detail a reviewer needs ("claimed"), worded for a buyer. */
const CLAIMED_QUESTIONS: Record<string, string> = {
  testing: "How was the AI tested (accuracy, bias, robustness) before release, and can you share the test report?",
  providers: "Which third-party models or AI providers process our data?",
  accountability: "Who is accountable for the AI, and can you share your AI policy?",
  oversight: "Where exactly does a person review the AI's outputs, and who does it?",
  location: "Where is our data processed, how long is it kept, and how is it deleted?",
  training: "Is our data used to train or improve any model, and where is that set?",
  disclosure: "How are people told they are dealing with AI, and how is generated content labelled?",
  features: "Which features in your product use AI?",
  "ai-act-role": "What is your EU AI Act role and risk class for each AI feature?",
};

// Which readiness questions each gap's question already asks, so a "claimed" row doesn't ask it twice.
const COVERS: Record<string, string[]> = {
  "broad-ai-act-claim": ["ai-act-role", "oversight"],
  "high-risk-no-governance": ["ai-act-role", "accountability", "oversight"],
  "vendor-not-on-subprocessor-list": ["providers", "location"],
  "no-subprocessor-list": ["providers", "location"],
  "llm-provider-unnamed": ["providers", "location", "training"],
  "ai-no-statement": ["accountability", "features", "providers"],
  "ai-faces-users": ["disclosure"],
};

// "whether triage is AI-based", "whether the chatbot uses AI": the clash is about whether it's AI at all.
const IS_IT_AI = /\bwhether\b.*\b(ai|machine learning)\b|\b(is|uses?) ai\b|\bai[- ]based\b/i;
const topicOf = (g: SupplierGap) => after(g.title, /say different things about (.+)$/) ?? "";
const isItAIClash = (g: SupplierGap) => g.id.startsWith("inconsistency") && IS_IT_AI.test(topicOf(g));

// "whether triage is AI-based" → "If triage uses AI:"; anything else → "If it uses AI:".
const ifAI = (g: SupplierGap) => {
  const subject = topicOf(g).match(/^whether (?:the |your )?(.+?) (?:is|uses?|are|use)\b/i)?.[1];
  return subject ? `If ${subject} uses AI:` : "If it uses AI:";
};

const sameQuote = (a: Evidence, b: Evidence) => a.quote.trim() === b.quote.trim();

/** Two clashes that quote the same sentence are one question to the supplier. */
const mergeClashes = (gaps: SupplierGap[]): SupplierGap[] => {
  const out: SupplierGap[] = [];
  for (const g of gaps) {
    const twin = g.id.startsWith("inconsistency") && out.find((o) => o.id.startsWith("inconsistency") && o.evidence.some((e) => g.evidence.some((f) => sameQuote(e, f))));
    if (twin) twin.evidence = [...twin.evidence, ...g.evidence.filter((e) => !twin.evidence.some((f) => sameQuote(e, f)))];
    else out.push({ ...g, evidence: [...g.evidence] });
  }
  return out;
};

const ORDER = { high: 0, medium: 1, low: 2 } as const;

/** The questions for a supplier, most important first. Built from the scanner's gaps and, when the
 * readiness check is passed, from what the site already says: answered parts are dropped (their quote
 * is shown instead), partly answered questions are asked, and automated decisions get a GDPR question. */
export const supplierItems = (gaps: SupplierGap[], noAI = false, readiness?: SupplierReadiness, claims?: SupplierClaims): SupplierItem[] => {
  const answered = answeredMap(readiness);
  const merged = mergeClashes(gaps);
  const aiClash = merged.find(isItAIClash);
  const items: (SupplierItem & { rank: number })[] = [];

  for (const g of merged) {
    const built = build(g, answered);
    if (!built) continue;
    let question = built.question;
    // If the pages disagree on whether it's AI at all, the high-risk question can only be conditional.
    if (aiClash && g.id.startsWith("high-risk-no-governance")) question = `${ifAI(aiClash)} ${question.charAt(0).toLowerCase()}${question.slice(1)}`;
    const spec = specOf(g.id);
    const why = spec?.context === false ? [] : g.evidence.map((e) => ({ ...e, label: "why" as const }));
    const says = built.says.map((e) => ({ ...e, label: "says" as const }));
    const ai = isAIGap(g.id) || g === aiClash;
    items.push({ id: g.id, severity: g.severity, question, evidence: [...why, ...says], ai, rank: g === aiClash ? -1 : ORDER[g.severity] });
  }

  const covered = new Set(merged.flatMap((g) => COVERS[g.id] ?? COVERS[g.id.split(":")[0]] ?? []));
  for (const c of readiness?.checked ?? []) {
    if (c.status !== "claimed" || covered.has(c.id) || !CLAIMED_QUESTIONS[c.id]) continue;
    items.push({
      id: `claimed:${c.id}`,
      severity: "low",
      question: CLAIMED_QUESTIONS[c.id],
      // The site touches on the topic without the detail, so its quote is why we ask, not an answer.
      evidence: c.evidence.slice(0, 1).map((e) => ({ ...e, label: "why" as const })),
      ai: true,
      rank: ORDER.low,
    });
  }

  const mentions = claims?.regulation_mentions ?? [];
  const dora = mentions.find((m) => m.regulation === "DORA");
  if ((claims?.financial_licence?.length ?? 0) > 0 && dora && !gaps.some((g) => /dora/i.test(g.id)))
    items.push({ id: "dora-detail", severity: "medium", question: DORA_DETAIL_QUESTION, evidence: [{ quote: dora.quote, url: dora.url, label: "says" }], ai: false, rank: ORDER.medium });

  const quotes: Evidence[] = [
    ...mentions.filter((m) => m.regulation === "GDPR_AUTOMATED_DECISIONS"),
    ...(readiness?.checked ?? []).flatMap((c) => c.evidence),
    ...gaps.flatMap((g) => g.evidence),
  ].map(({ quote, url }) => ({ quote, url }));
  const auto = quotes.find((e) => AUTOMATED.test(e.quote) && !RIGHTS_WORDING.test(e.quote) && !DENIES_AUTOMATED.test(e.quote) && realAnswer(e));
  if (auto) items.push({ id: "automated-decisions", severity: "high", question: AUTOMATED_DECISIONS_QUESTION, evidence: [{ ...auto, label: "why" }], ai: true, rank: ORDER.high });

  const sorted = items.sort((a, b) => a.rank - b.rank).map(({ rank: _rank, ...it }) => it);
  return noAI ? [{ id: "no-ai-found", severity: "high", question: NO_AI_QUESTION, evidence: [], ai: true }, ...sorted] : sorted;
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

/** The subject says what the questions are about: AI only when at least one of them is. */
export const supplierSubject = (items: SupplierItem[]) =>
  items.some((i) => i.ai) ? "Questions about your use of AI" : "Questions about your public pages";

/** Plain text for "Copy as email" (no subject line; see supplierSubject): a short intro, numbered
 * questions with quotes and links, the scan date. */
export const supplierEmail = (scan: { origin: string; scannedAt: string; pages?: unknown[] }, items: SupplierItem[]): string => {
  const domain = domainOf(scan.origin);
  const date = scanDate(scan.scannedAt);
  const lines = [
    "Hi,",
    "",
    items.length
      ? `As part of our supplier review we read the public pages on ${domain} about AI and data. A few questions are worth asking before we go further:`
      : `As part of our supplier review we read the public pages on ${domain} about AI and data, and no questions came up from them.`,
  ];
  items.forEach((it, i) => {
    lines.push("", `${i + 1}. ${it.question}`);
    for (const e of it.evidence) lines.push(`   ${e.label === "why" ? "Why we ask" : "Your site already says"}: "${e.quote}"`, `   ${e.url}`);
  });
  const read = scan.pages?.length ? ` from ${scan.pages.length} public page${scan.pages.length === 1 ? "" : "s"}` : "";
  lines.push("", "Thanks in advance.", "", "---", `Scan date: ${date}${read}.`, disclaimer(date, "your"));
  return lines.join("\n");
};
