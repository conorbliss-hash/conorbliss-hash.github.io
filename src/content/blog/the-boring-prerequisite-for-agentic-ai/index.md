---
title: "Define your metrics before you let an agent calculate them"
standfirst: ""
date: 2026-07-16
slug: the-boring-prerequisite-for-agentic-ai
theme: "Getting AI to work"
cover: cover_site.jpg
medium: https://medium.com/@conor.bliss.henaghan/the-boring-prerequisite-for-agentic-ai-07deb166ab7b
---
![An orange folder labelled Definition, with three cords running to a dashboard, an agent and a report: one written definition that every tool reads.](img01.jpeg)

*Part of my Foundations series: 1. [The real bottleneck in AI is infrastructure](https://medium.com/p/507c41d98a21) · 2. Define your metrics before you let an agent calculate them · 3. [Making data authoritative](https://medium.com/p/61c728612421) · 4. [Decide what data means once, then let the pipeline enforce it](https://medium.com/p/cabf63b797d7)*

Many companies piloting AI agents are solving the wrong problem first.

They’re testing models, testing prompts, building workflows. Meanwhile the thing that actually decides whether an agent can be trusted with real work is sitting untouched: do key terms like “net revenue retention” mean the same thing everywhere they are calculated?

Ask an AI system to work out NRR and it will hand you back a number with total confidence. There’s no single, universal formula for NRR. There’s only *your* company’s version of it, and the model has no way of knowing that unless someone told it. It will calculate a plausible, wrong answer and present it exactly as confidently as a right one. A human doing the same task at least has a nagging sense that “wait, is that how we define this here?” An agent doesn’t have that instinct. It has an API connection to whatever definition happens to sit in the table it reads from.

That’s the real risk in agentic AI. Everyone worries about the model doing something wrong. Almost nobody worries about it doing something *based on a definition that was already wrong* — confidently, everywhere, before a person can catch it.

### Why this breaks now, and not before

Mismatched metric definitions aren’t new. Any company with more than one reporting system has some version of this mess. What’s changed is the cost of leaving it alone.

A human pulling two conflicting growth numbers stops and asks someone. The mismatch gets caught before it spreads. An agent doesn’t stop the same way. It acts on whatever definition it finds, across every report and every system downstream, before anyone notices the two numbers never matched. The mistake doesn’t stay in one spreadsheet. It spreads.

I learned this the hard way on a system migration. Two systems needed to agree on what counted as an active deal, and I underestimated how many edge-case fields would need mapping between them to keep that definition consistent. It took longer than planned, because the definition wasn’t written down before the migration started. It just lived implicitly in whichever system you happened to be looking at.

The same failure shows up in the code AI writes, not just the numbers it reports. Good practice has always been that a function should do one small, well-defined thing, so when you need to change how something is calculated, you change it in exactly one place. I’ve watched AI-written code ignore this constantly. Left to itself, it produces sprawling files that do everything at once, because nothing forces it to separate concerns the way a definition-first process does. It’s the same discipline in two places: don’t let the same logic exist twice. Two copies will eventually disagree, and you won’t know which one is right.

### Five rules for a dictionary that lasts

The fix is dull, which is probably why people skip it: one dictionary of key metrics, each with a plain-English definition and one agreed formula, kept in exactly one place. Not a new platform. Not a procurement process. Just an agreed source of truth that every existing system points back to.

A few choices I’ve found make this last, instead of becoming another document nobody updates:

**Keep the plain-English meaning and the formula separate.** They’re two different things, kept apart, so you can clarify what a number means without touching code, and fix how it’s calculated without reopening a business debate.

**Give every metric one owner.** Not a committee. One person who’s the contact point when the business wants to change what a number means. Change requests go through them, so the definition doesn’t drift through five side conversations that never line up.

**Make sign-off cheap, and make silence count for something.** The people who need to approve definitions are usually the busiest people around. If sign-off needs a meeting, it won’t happen. A clear deadline and a default-to-agreed rule gets you real answers without eating anyone’s calendar. It does something else too: if someone objects later, they’re not raising an emergency. They already had their window. A late objection becomes a considered change request, not a fire.

**Split access on purpose.** Everyone should see the agreed definitions. Working notes on what’s still being hashed out shouldn’t leak into that shared view. Half-finished thinking dressed up as settled fact is worse than having no dictionary at all.

**Lock down how it’s shared before you open it up.** The moment other tools can pull from the dictionary automatically, it needs an authenticated path, not an open one. An open door is easy to build and easy to regret. Check the content itself carries nothing sensitive before it’s exposed more broadly, too. This is the same discipline the dictionary brings to your metrics, applied to itself.

The shape of it is simple: one dictionary, kept aligned in both forms, feeding every system downstream.

![Define a metric once. Every tool reads the same definition. Diagram: one written definition feeds a dashboard, an agent and a report.](img02.jpeg)

### Break metrics down until someone can act on them

Get all this right and there’s still a trap hiding in a well-run dictionary: the metrics leadership cares about most, like revenue growth or retention, aren’t things any one person can directly touch. Nobody wakes up and decides to increase retention. It’s too abstract to act on. And a dictionary nobody feels ownership over is a dictionary that quietly rots, which is exactly the failure mode the rest of this piece is trying to prevent.

The fix I’ve landed on is to break each top-level metric down into the smaller things that feed it, and keep going until you hit something a person can actually influence. Retention breaks down into churn, and churn breaks down further into specific, ownable levers, the things someone can point to and say “that’s what I moved this quarter.” Do this for a handful of top-level metrics and the dictionary stops being a compliance artifact people tolerate. It becomes the thing that shows someone how their work ladders up to what the business says it cares about. A dictionary people actually use is a dictionary that stays accurate, which is what makes it safe to hand to an agent in the first place.

### What this doesn’t do

None of this forces anything. A dictionary that every system *should* pull from isn’t the same as one every system *must* pull from. That means wiring the definitions into the platform itself, which is harder, comes later, and usually needs dedicated engineering, not a side project.

It’s also not a call for total uniformity. Not every difference in how a metric is calculated is drift that needs fixing. “Retention” measured at the individual-user level and “retention” measured at the plan or account level can both be correct, deliberately different things for different parts of the business. The dictionary’s job isn’t to flatten every distinction. It’s to make sure the differences that exist are intentional and documented, not accidental and silent.

### The prerequisite the frontier keeps skipping

AI capability headlines will keep coming. Models will reason better, hold more context, act with less oversight. None of that lowers the need for this. If anything it raises the stakes: the more capable and independent the agent, the more damage one bad, unexamined definition can do before a person catches it.

Companies chasing the frontier while skipping this step are building on sand. I’ve spent the better part of a year on unglamorous definition work, and it’s still the highest-leverage thing I’ve built. One number, defined once, trusted everywhere, isn’t an exciting place to start. It’s just where you have to start.

*About the author. I build the agents, data foundations and governance that get AI into production. If you’re working on this, message me on LinkedIn to compare notes.*
