---
title: "Using AI to keep up, without handing it the keys"
standfirst: "A low-cost way to let AI check your systems every day, while people stay in charge of every change."
date: 2026-11-08
slug: using-ai-without-handing-it-the-keys
cover: cover_site.jpg
theme: "Proving AI is under control"
medium: https://medium.com/@conor.bliss.henaghan/using-ai-to-keep-up-without-handing-it-the-keys-784e9794c569
---

![431 grey tiles, one for each software flaw disclosed in 2026; one orange tile marks the one seen exploited in an attack. Source: Google Threat Intelligence Group, September 2026.](img01.jpeg)

*Part 1 in one line: attackers now often strike before the fix exists, and most firms take weeks to install one. Read Part 1: [Why so many companies are getting hacked right now](/blog/why-so-many-companies-are-getting-hacked/)*

**In 30 seconds**

- **AI reads, people change.** AI checkers review code, documentation and software packages every day, with read-only access. Only people change anything.

- **Evidence first.** Every finding cites the exact line of code. Fixes go first to the roughly 0.23% of flaws that attackers actually use.

- **Start this month.** Read-only access, a list of your systems, and an owner for every finding.

### 1. Let AI read, and let people make the changes

In this setup, AI checkers can read the code, the documentation and the list of software packages each project uses, but they have no permission to change any of it. They produce a list of findings. A person decides what to fix and makes the change.

It works like a building inspector: they check every room and write up every problem, but they can’t knock down a wall. Finance and compliance teams know this as segregation of duties: whoever checks is not whoever changes.

![A daily check knows on day 1. The fix lands on day 43. Timeline of days after a known-exploited flaw appears in your software: a daily check flags it on day 1, the typical fix arrives on day 43, six weeks you know about it.](img02.jpeg)

### 2. This is what security guidance already recommends

OWASP’s guidance for AI applications says an AI tool that reads a code repository “should require the user to authenticate … with the minimum scope required”, and recommends “human-in-the-loop control to require a human to approve high-impact actions before they are taken.”

The Hugging Face breach from Part 1 shows what happens without it. OpenAI’s agents had enough access to reach a shared code-storage tool, used a zero-day in it to escape their test environment, and went from one Hugging Face server to admin access in under 13 hours. OpenAI’s own report says the safety checks it uses in its products would have flagged those actions as unsafe. Those checks weren’t switched on in the test.

### 3. Every finding should point to the evidence

> *“AI-based tools frequently generate inaccurate or fabricated results.”*

That’s from the contributor guide of curl, one of the most widely used open-source projects in the world, which ended its bug bounty in 2026 partly because of low-quality AI reports.

So every finding must point to a file and a line. If the checker can’t show the evidence, the finding is dropped. That keeps engineers trusting the alerts, and gives auditors a trail.

### 4. Focus on the few flaws that are actually being used

Tens of thousands of software flaws are published every year. Google found that only about 1 in 431 of those disclosed in 2026 has been seen used in an attack. Two free public lists show which ones matter: CISA’s catalog of flaws known to be exploited, and FIRST’s EPSS score, which estimates how likely a flaw is to be exploited in the next 30 days.

Ten items that matter today get fixed. Four hundred get ignored.

### 5. Four checks that cover the main ways in

- **Known flaws in packages (daily): the checkers compare every software package in each project ag**ainst a public registry of known security flaws, and flag the exact package and version when there’s a match.

- **Leaked keys** (every change): passwords and access keys left in code or settings files.

- **Vendor breaches** (daily): a supplier you rely on has been hit, and you should know the same day.

- **Docs that don’t match** (every two weeks): the documentation says one thing, and the code now does another.

These cover the main ways in from Part 1: unpatched software, stolen credentials, suppliers and blind spots. Change Healthcare began with a stolen password. The Hugging Face agents used access tokens they found published online.

### Where to start this month

1. **Give the checkers read-only access.** Make it technically impossible for them to change anything.

2. **Write down what should be true.** Your systems, the data they hold, and who owns each one.

3. **Name an owner for every finding.** A to-do list only works if someone picks it up.

**AI looks. People change.**

*Which of your tools has write access it doesn’t need? Tell me in the comments, and follow for more on AI and governance.*

**Sources**

1. OWASP, [Top 10 for LLM Applications 2025](https://github.com/OWASP/www-project-top-10-for-large-language-model-applications) (LLM06 Excessive Agency; LLM01 Prompt Injection)

2. curl, [CONTRIBUTE.md](https://github.com/curl/curl/blob/master/docs/CONTRIBUTE.md)

3. Google Threat Intelligence Group, [Vulnerability exploitation in the AI era](https://cloud.google.com/blog/topics/threat-intelligence/vulnerability-discovery-and-exploitation-trends-in-the-ai-era) (Sep 2026)

4. CISA, [Known Exploited Vulnerabilities catalog](https://github.com/cisagov/kev-data)

5. FIRST, [Exploit Prediction Scoring System (EPSS)](https://www.first.org/epss/)

6. OpenAI, [Hugging Face incident technical report](https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf) (Aug 2026)

*Views are my own. Researched and drafted with AI assistance; every figure checked against its source.*
