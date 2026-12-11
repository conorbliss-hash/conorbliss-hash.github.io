---
title: "Your managers can now build their own software"
standfirst: "A manager with no engineering background can now build a working tool around their own job in days, using an AI coding agent. That is a cheap way to get more done without hiring. It is also a new route for customer data into AI services nobody approved. The answer is to say yes, with five rules."
date: 2026-11-24
slug: managers-can-build-their-own-software
cover: cover_site.jpg
theme: "Getting AI to work"
medium: https://medium.com/@conor.bliss.henaghan/your-managers-can-now-build-their-own-software-fc2141c89cfc
---
![Customers will ask about every AI service your managers pick. Diagram: five managers’ tools each send data to an AI service, one approved and four never assessed, all leading to one customer question, “Which AI providers process our data?”, which 6 of 8 public frameworks ask.](img01.jpg)

Most executives file AI coding agents under engineering productivity: developers write code faster, and the gains show up in the product roadmap. That is true, and it is the smaller story. The same agents now build software for people who have never written any.

Some of your managers have probably built one already. This post covers what such a tool does, why it is worth having, where it puts your firm at risk, and the five rules that let you say yes.

### Days, not a project

Picture the kind of tool a manager can now build. Each morning, before they open their inbox, it has read the meeting notes, emails and calendar entries from the day before. Every promise, request and deadline becomes one item, linked back to where it came from, ranked with a one-line reason and given a short plan. The manager picks what to start. An AI agent, software that carries out the steps on its own, then does the legwork and leaves every message as a draft for them to send.

A year ago that would have been an IT project with a budget and a queue. Now a manager can build one in days with a coding agent, an AI tool that writes software from plain-language instructions. The AI itself is the easy part. The hard part is getting the work into it: connecting the meeting notes, the mail and the calendar so that each promise turns up once, and only once.

![Getting your work into the tool is the hard part, not the AI. Flow chart: meetings, mail and calendar reach your tool read-only; it checks each source was reached and shows what was skipped; it keeps one ranked list with a plan per item; you pick what to start; an agent does the legwork and only drafts; you check and send it yourself.](img02.jpg)

### The upside is more work done without more people

Most coordination failures aren’t failures of effort. They are promises made in a meeting that never reach a list, and the cost is the follow-up that didn’t happen and the trust that went with it. A tool that catches them each morning gives a senior person back part of their day. It costs about as much as a subscription to an AI service.

That matters to firms trying to grow without hiring. The gain doesn’t come from a central AI programme; it comes from the people closest to the work fixing their own bottlenecks. Research points the same way. One test was built from a payments company’s real procedures. The same AI completed about four in ten tasks when it had to ask for the facts as it went. Given all the facts up front, it completed seven in ten. What the AI knows about the work matters as much as how clever it is. So a tool built by the person who knows the work can beat a bigger one that doesn’t.

![The same AI completes far more tasks with all the facts up front. Dot chart of tasks passed out of 10 by one AI model in BizAgentBench: 43% with only the task, 50% with the right documents added, 70% with all the facts of the request up front.](img03.jpg)

### The exposure is customer data you can’t account for

The same tool reads mail and meeting notes, and those hold customers’ names, contract terms and personal details. Each morning it sends them to an outside AI company to be read and summarised. If a manager picked that company themselves, your customers’ data now sits with a supplier your firm never checked.

Your customers will ask about exactly that. Banks, insurers and public bodies now send their suppliers a questionnaire about AI before they sign or renew, and a weak answer can stall the deal. The questions come from a short list of rulebooks and standards, such as the EU’s AI Act and its rules for the tech suppliers of banks. I went through eight of them. Six ask the same thing: “Which AI providers process our data?”

A firm whose managers have quietly built five tools on five different AI services can’t answer it honestly. Europe’s data protection law, GDPR, adds a second problem. It makes the firm answerable for every supplier that handles customers’ personal data, and it expects a contract with each one. That falls on the firm, not on the manager who built the tool.

Banning these tools rarely works. The build is too easy, and the people most likely to build one are the ones you most want to keep. The practical move is to make the safe version the easy version.

### Five rules to say yes with

These rules let a manager build a tool for their own work without creating a problem for the firm, and let you check it without reading any code:

- **Approved AI services only.** The tool may only send data to an AI company the firm has already checked and approved for work data.

- **Read-only, drafts only.** It can read the manager’s own mail, calendar and notes, but it cannot send, change or delete anything. A draft for the manager to send is all it produces.

- **Keep as little as possible.** The tool saves a one-line summary of each item and a link back to the original email or note, never copies of whole emails. If it is ever breached, or a customer asks for their data to be deleted, there is little to lose or find.

- **Written down and registered.** One page on what it reads, where the data goes and who owns it. It goes into the firm’s AI register, the list of every AI system the firm uses. If you don’t have one yet, this is the moment to start it.

- **Handed over when it grows.** Once a team depends on it, it moves to the people who run the firm’s software.

The fourth rule is the one that pays back fastest. A register entry per tool turns “we don’t know” into a list you can hand to a customer.

### What to ask your managers to do

Ask anyone who wants to build one to start small. Trace last week’s promises and requests to where they first appeared, count how many slipped, and connect only the one source where most work begins. Forwarding notes to the tool is enough; it doesn’t need a login to company systems. A month in, count the slipped promises again. That number, not the tool, is the result, and it is the figure that justifies letting the next manager do the same.

### Close

Software used to be something a firm bought or asked IT to build. It is now something any capable manager can make in days, and most firms will find out how many such tools they have when a customer asks. The firms that get ahead of it will set five simple rules now and collect the gains in more work done without more people. When the AI questionnaire arrives, they will answer with a list rather than a guess.

### About the author

*I build the agents, data foundations and governance that get AI into production. If you’re working on this, message me on [LinkedIn](https://www.linkedin.com/in/conor-bliss/) to compare notes.*

### About the data

BizAgentBench covers 50 tasks from one payments company’s procedures and its context experiment uses a single model, so it shows the effect of context rather than how well agents perform in general. The question counts are my own mapping of eight public frameworks, checked against the texts on 23 November 2026; a ranking, not a survey. The example tool and the build time are based on the author’s practice.

### Sources

- Ant International and Peking University, BizAgentBench (arXiv 2610.20424, v3, 5 Nov 2026), §5.3 Table 2. arxiv.org/abs/2610.20424

- Customer AI questions: author’s mapping of CSA AI Controls Matrix, ISO/IEC 42001 Annex A (titles), EU AI Act, DORA, NIST AI RMF, FS-ISAC guidance, EU model contractual clauses for AI procurement, OMB M-25–22 (checked 23 Nov 2026)

- The tool and the five rules: author’s practice (2026)

*Views are my own.*
