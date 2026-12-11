---
title: "AI speeds up the work, not the results"
standfirst: "AI has made drafts, options and analysis almost free. Some of that extra work finds better answers; much of it just piles up in front of the people who have to check it. The difference is decided before the work starts: name the result, then decide how wide to explore."
date: 2026-11-23
slug: ai-speeds-up-the-work-not-the-results
cover: cover_site.jpg
theme: "Where AI pays"
medium: https://medium.com/@conor.bliss.henaghan/ai-speeds-up-the-work-not-the-results-de962ad7572b
---
![AI raised activity far more than finished work. Funnel chart: after teams adopted AI coding agents, commits going in rose 240% while releases coming out rose 30%, so the extra work piles up in the middle.](img01.jpg)

Every team using AI can point to more output, from drafts and slide decks to reports and analyses. The dashboards that track AI use are climbing too, and it is natural to read that as the payoff arriving.

That output is not yet the payoff, but it is not automatically waste either. Some extra work is exploration: trying several options to find a better answer. The rest is bloat: work that nobody needed and somebody still has to read. Which one you get depends on the task, and on a decision most teams never make out loud. This post shows the gap where it can be counted, explains when extra work pays, and offers a simple way to decide how much exploring a piece of work deserves.

### Where work can be counted, far more is started than finished

Software is the one place where every step of the work is logged, so it shows the gap most clearly. A large study followed more than 500,000 developers as they adopted AI tools. With the most independent tools, the work they started rose by about 240%, while the work they finished and delivered to customers rose by only about 30%.

![Animated funnel. Work started rose 240% after teams adopted AI agents and pours into the wide end, where it jams. Work finished rose only 30% and leaves the narrow end as a thin orange stream.](img02.mp4)

It would be easy to call the gap pure waste, but that is too quick. Some of those extra starts were experiments that were meant to be thrown away, and a team that tries five approaches and ships the best one has done its job. The real question is whether anyone chose to explore, or whether the volume simply happened because it became cheap.

### Extra work pays only when you can check it

The clearest evidence on when extra options pay comes from AI research itself. When researchers let an AI model attempt the same coding problems many times, the share of problems solved by at least one attempt rose from about 16% with one try to 56% with 250 tries. Where automated tests could pick out the attempt that worked, those extra tries turned straight into results. Where no such test existed, the usual ways of picking the best answer stopped improving long before the attempts ran out.

That is the gap in the funnel, seen in the lab. Making options has become cheap, but choosing between them has not. Code with good tests sits at the cheap end, because a computer does the checking. A strategy paper sits at the expensive end, because a person has to read every option, and that person’s time does not grow with the AI budget.

Most managers meet this in documents rather than code. Think of a team that used to write one board paper a month and now drafts three in the same time. The board still meets once a month and makes one decision, but someone now has to read three papers to reach it. Research on choice suggests that this can make the decision worse, not just slower: too many options hurt most when the choice is complex and the criteria are unclear, which describes most strategy work.

### Decide how wide to explore before the work starts

Don’t ban exploration; size it before anyone starts producing. Name the result you want, then answer two questions.

![Decide how wide to explore before the work starts. Flow chart: name the result you want, then ask two questions. If a better answer is not worth a lot, make one version and move on. If it is and you can compare options cheaply, try many and keep the best one. If you can’t compare cheaply, build in steps and check each one.](img03.jpg)

**Is a better answer worth a lot?** If not, **make one version and move on.** A weekly status update has one acceptable form, so extra versions only add reading.

**If it is, can you compare options cheaply?** If yes, **try many and keep the best one.** Ask an AI tool for five code fixes, let the tests check them, and keep the one that passes.

**If you can’t compare them cheaply, build in steps and check each one.** For a strategy paper, share the first page, get a reaction, adjust, then write the next. The reader’s time goes into one improving paper, not three competing ones.

**Whichever path you take, narrow before review.** The people making the options make the first cut, so the reviewer sees one recommendation, not the whole pile.

### What I’ve seen

I see this well beyond software. Review documents get longer and slide decks get longer. It has become easy to generate analysis for its own sake, because the analysis now costs almost nothing to produce.

More thoroughness can raise quality. When a question really does need every stone turned, AI makes that affordable for the first time. The problem is volume nobody asked for, because extra pages only help when they answer the question that was actually asked. Plenty of drafts are fine if someone filters them before they reach a reviewer; unfiltered, the volume lands on whoever has to read it.

Knowing what is actually being asked for takes judgement, and AI doesn’t supply it. That judgement often has to come from leadership and from how a team is managed. Someone has to say what the work is for before anyone starts producing it.

### Three principles

**Name the result before the work starts.** Someone senior says what the work exists to produce, such as a decision made, a customer case closed or a product shipped, and writes it down with a number and a date. Then measure the AI spend against that result rather than against usage, because usage only tells you people are busy.

**Size the exploration to the task.** Ask whether a better answer is worth a lot and whether options can be checked cheaply. Go wide where both are true, take small reversible steps where the answer matters but can’t be tested in advance, and go straight to the answer everywhere else. Most work falls in the last group.

**Narrow before anyone reviews.** Make the people who generate options responsible for the first cut, and decide in advance who checks the rest and how much they can take. A reviewer’s hour is the scarce resource, so protect it.

AI will keep raising the pace of work, and that is the easy part. Whether the extra activity becomes better answers or just more reading is decided before the work starts, by someone who has named the result and chosen how wide to look. That matters most in mid-sized firms and high-wage markets, where the reviewer’s hour is the expensive one.

### About the author

*I build the agents, data foundations and governance that get AI into production. If you’re working on this, message me on [LinkedIn](https://www.linkedin.com/in/conor-bliss/) to compare notes.*

### About the data

The 500,000-developer study is an NBER working paper on public GitHub activity, is not yet peer reviewed, and describes patterns rather than a controlled test of cause. The repeated-attempts figures come from a benchmark of software bugs (SWE-bench Lite) run with one open model; the paper reports that the usual selection methods level off after roughly a hundred to a few hundred attempts. The choice research is a meta-analysis of consumer experiments, applied here by analogy to business decisions. The flow chart is the author’s framework, not a measured result.

### Sources

- Demirer, Musolff and Yang, “Writing Code vs. Shipping Code: Productivity Effects Across Generations of AI Coding Tools”, NBER Working Paper 35275 (May 2026, rev. Sep 2026): commits +240%, releases +30% for autonomous agents, 500,000+ developers

- Brown, Juravsky, Ehrlich, Clark, Le, Ré and Mirhoseini, “Large Language Monkeys: Scaling Inference Compute with Repeated Sampling”, arXiv 2407.21787 (v3, Dec 2024): issues solved 15.9% with one sample to 56% with 250; majority voting and reward models plateau

- Chernev, Böckenholt and Goodman, “Choice overload: A conceptual review and meta-analysis”, Journal of Consumer Psychology 25(2), 2015

- Weitzman, “Optimal Search for the Best Alternative”, Econometrica 47(3), 1979; Sommer and Loch, “Selectionism and Learning in Projects”, Management Science 50(10), 2004 (background for the flow chart)

- Section on my own work: author’s experience (2026)

Views are my own.
