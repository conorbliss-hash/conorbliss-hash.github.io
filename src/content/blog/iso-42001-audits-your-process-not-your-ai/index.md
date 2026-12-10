---
title: "ISO 42001 audits your process. It doesn’t audit your AI."
standfirst: ""
date: 2026-06-28
slug: iso-42001-audits-your-process-not-your-ai
theme: "Proving AI is under control"
cover: cover_site.jpg
medium: https://medium.com/@conor.bliss.henaghan/iso-42001-audits-your-process-it-doesnt-audit-your-ai-0a99d87b3dcc
---
![A five-step staircase showing the order to write ISO 42001 documents: 1 Requirements, 2 Risk tier (highlighted in orange), 3 Assessment, 4 Controls, 5 Model card.](img01.jpeg)

*Part of my Governance series: 1. ISO 42001 audits your process, not your AI · 2. [August 2, 2026: the EU AI Act deadline (now updated)](https://medium.com/p/bef195ad2071)*

Most of what’s written about ISO 42001 is written by consultants who sell ISO 42001 compliance services. That’s not a criticism, though it means the published material often describes the framework and omits the details needed to implement it correctly.

This post is different, I’ve been through an audit from the inside: built the system, wrote the documentation, talked through it with the auditors. Here’s what it actually required, what surprised me, and where the standard’s limits are.

## What most people get wrong before the audit starts

ISO 42001 is a management system standard. It verifies that your process for identifying, assessing, and governing AI risk is documented, consistent, and repeatable. It does not verify that your AI produces good outcomes, that your risk scoring is accurate, or that your controls are work in practise.

That distinction matters more than it sounds. You can pass ISO 42001 with a system that underperforms, as long as your process for detecting and responding to underperformance is documented. The audit is not a technical review. It’s a governance review.

If you go in expecting to be tested on what your AI does, you’ll overprepare the wrong things. The question auditors are actually asking is simpler: does this organisation know what risks it’s running, does it have controls in place, and can it prove those controls are applied consistently?

## Why sequencing matters more than the documents

The most common mistake in ISO 42001 preparation is producing documents reactively. The auditor asks for a risk assessment, so you write one. They ask for a model card, so you write one. Each document is produced in isolation. The result is a governance package that doesn’t hold together: the risk assessment references controls that aren’t in the technical documentation, the model card describes a system that doesn’t match the scope statement.

I took a different approach. Before the audit, I built a five-step governance architecture where each document was a forcing function for the next.

**Step one: Product Requirements Document.** You cannot assess the risk of a system you haven’t defined. The PRD forces you to commit to what the system actually does, not what you intend it to do or what it might do in the future. This sounds obvious. In practice, most AI risk assessments assess a vague description of intent.

**Step two: AI Risk Tier classification.** Before writing the full risk assessment, I scored the system against a tiering framework (low, medium, high, critical) based on factors like data sensitivity, impact on individuals, and infrastructure criticality. The tier determines what controls are required. Doing this before the full assessment keeps the scope honest. Without it, risk assessments expand to fill the space available.

**Step three: ISO Risk Assessment.** Because steps one and two already existed, the risk assessment was filling in a defined scope, not discovering it. The difference in output quality is significant. A risk assessment written against a clear PRD and a tier decision is precise. One written from scratch against a vague brief is usually both too long and too thin.

**Step four: Technical Controls Documentation.** The implementation evidence. What you built, how it works, what it prevents. Written to map directly back to the risk register, not as a standalone technical specification, but as proof that the risks identified in step three have corresponding mitigations.

**Step five: User Guide and Model Card.** This comes last, not first. Writing a plain-language explanation of what the AI does, who is responsible for what, and what the system cannot do forces precision that technical documentation often lacks. If you can’t explain the system’s limits to a non-technical user, you don’t understand them yourself.

The sequence is the architecture. Each step constrains the next. The PRD constrains the risk assessment. The risk assessment constrains the controls documentation. The model card tests whether all of it is coherent.

## The artifact that did the most work

Auditors don’t read every document thoroughly. They sample. The question is what guides their sampling.

The answer, in the audit I went through, was the AI Asset Registry: a single document that connected everything else. Not a spreadsheet someone fills in before the audit and forgets. A live record that tells auditors, at a glance, what the system is, what tier it’s rated, what controls that tier requires, which are complete, which are open, who owns them, and when recertification is due.

Critically, every entry in the registry carries two named owners: a business owner accountable for outcomes and a technical owner accountable for implementation. This applies across every separate AI initiative in the organisation, not just the one under audit. Auditors want to see that ownership is assigned before something goes wrong, not assigned in response to a finding. A registry where every initiative has a named business owner and a named technical owner signals that accountability is structural, not reactive.

A well-structured registry does two things. First, it makes the audit faster. Auditors can navigate directly to what they need rather than triangulating between documents. Second, it signals credibility before they’ve read anything in depth. A registry that is clearly maintained, with honest open items and named owners, looks like a governance process. A collection of documents with no connective tissue looks like a documentation exercise.

The registry is also where open items live. This matters because a common misconception is that open items fail audits. They don’t. Open items with owners, timelines, and a documented rationale for why they’re still open are acceptable. Open items with no owner and no timeline are findings. Auditors understand that governance is a process, not a state. What they’re verifying is whether you’re governing the gaps, not whether the gaps exist.

## What the audit actually examined

Three things surprised me about what auditors focused on versus what I expected.

**Process evidence beats control sophistication.** I spent significant time on the technical architecture of the controls: layered detection, structured outputs, confidence scoring. Auditors spent less time on this than I expected. What they examined closely was whether the controls were applied consistently. A simple control with a clear audit trail carries more weight than a sophisticated control you can only describe verbally.

**Human-in-the-loop requires proof, not assertion.** Almost every AI system claims human oversight. Auditors know this. What they look for is the mechanism: specifically, what prevents a human from rubber-stamping AI suggestions without genuine review. If your audit logs can’t distinguish between a user who reviewed a suggestion carefully and one who clicked confirm in two seconds, your human-in-the-loop claim is an assertion. You need monitoring that can detect the difference, and you need to be able to show it.

**The scope statement is load-bearing.** What’s out of scope matters as much as what’s in scope. Auditors will test the boundary. If your scope statement is vague, anything adjacent to your system becomes fair game. If it’s precise, naming specifically what’s excluded and why, the audit stays contained. I spent more time on the scope statement than on any other single section of the risk assessment.

## What ISO 42001 doesn’t reach

This is the part that’s harder to find written down.

The framework doesn’t audit outcome quality. A system that produces incorrect outputs 15% of the time can pass ISO 42001 if the process for detecting and correcting those errors is documented. The standard governs the management of accuracy, not accuracy itself. For most governance purposes, this is appropriate. ISO 42001 is not an engineering standard. But if you’re buying AI compliance infrastructure, or advising clients on AI risk, you need to hold both frames simultaneously. A management system certification tells you a company governs its AI. It doesn’t tell you the AI works.

The framework also doesn’t solve the rubber-stamping problem structurally. It requires human oversight. It doesn’t specify what genuine oversight looks like or how to measure it. That’s left to the implementing organisation, and most organisations don’t measure it at all. I built monitoring specifically for this. It’s not in the standard.

Finally, the audit is a point-in-time assessment. A model that passes in Q1 may behave differently in Q3 due to upstream model updates from the API provider. ISO 42001 requires a monitoring process. It doesn’t specify how sensitive that process needs to be. A monthly accuracy review might satisfy the auditor and miss meaningful drift. You need to know what level of monitoring your risk profile actually requires, not just what the standard requires.

None of this is a criticism of ISO 42001. These are the honest limits of what a management system standard can do. The framework is well-designed for its purpose: establishing that governance exists and is repeatable. The mistake is treating certification as a proxy for AI quality. It isn’t.

## Three things to build before you start

If you’re preparing for ISO 42001, the leverage is in what you build before the formal assessment begins.

Build the registry first, before any other document. It will force you to define every AI initiative, assign a named business owner and a named technical owner to each, and decide on tiering before you’ve written a word of risk assessment. Every subsequent document should map back to it.

Make the tiering decision before the risk assessment, not during it. Tiering determines scope. If you tier and assess simultaneously, the risk assessment drifts: too broad at some levels, too thin at others.

Write the model card before the technical documentation. Explaining the system’s limits in plain language will reveal imprecision in your technical thinking. It is a better diagnostic than most internal reviews.

## The honest summary

ISO 42001 is worth pursuing if you’re building or deploying AI in regulated contexts in Europe. The governance architecture it requires is genuinely useful. It forces clarity about what your system does, who is responsible, and what happens when something goes wrong. That clarity has value independent of the certification.

But the certification is not a signal of AI quality. It’s a signal of governance maturity. Those are different things. The companies building AI compliance infrastructure in Europe right now need to be clear about which one they’re selling and which one their customers actually need.

The gap between those two things is where the interesting work is.

*About the author. I build the agents, data foundations and governance that get AI into production. If you’re working on this, message me on LinkedIn to compare notes.*
