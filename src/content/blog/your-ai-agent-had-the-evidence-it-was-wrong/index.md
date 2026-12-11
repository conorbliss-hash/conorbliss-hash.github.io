---
title: "Your AI agent had the evidence it was wrong. It kept going."
standfirst: "Checks made while an agent works can catch errors you can't see in the finished report. They also leave the proof your customers ask for."
date: 2026-12-07
slug: your-ai-agent-had-the-evidence-it-was-wrong
cover: cover_site.jpg
theme: "Getting AI to work"
medium: https://medium.com/@conor.bliss.henaghan/your-ai-agent-had-the-evidence-it-was-wrong-it-kept-going-278cff0909de
---
![Four panels of dots, one dot per failed agent task in one study, by the stage where the fault began: brief 13, plan 24, do the work 44 (orange), hand back 14. Brackets mark the brief and hand-back as easy to check, and the stages between as easy to skip (author’s view).](img01.jpeg)

You hand an AI agent an hour of work, such as research, a contract review or a reconciliation. An agent is software that works through a task step by step on its own. It comes back with a polished report, and you read it carefully. Think of a figure it read correctly at step four and reported wrongly on page two. Nothing on the page tells you.

That is how these failures tend to go. In about seven in ten of the failed tasks in a November 2026 research paper, evidence that contradicted the agent was already in its own record before the problem showed. The agent acted on it in only a few. Someone who reads only the finished report may never see it.

So careful reading at the end isn’t enough. The checking has to happen while the agent works, and it’s less effort than it sounds.

### In one study, almost half of agent failures began while the agent was doing the work

The same paper traced each of the 95 failures back to where the fault began. The largest group started while the agent was reading sources, running steps and updating its notes. Fewer began in the brief or the plan. A good brief still matters, but checks need to continue during the work.

Small mistakes also add up over a long task. Think of a long column of figures added by hand. One slip in the middle and the total is wrong, however carefully you check the last line.

By the researchers' assessment, a separate checker could have reached about three in four of all the failures. It would read the agent’s evidence while it worked, before errors reached the result.

### On one project, scoring a sample first changed the plan before any errors could spread

The same logic applies one step earlier, before a repeated task runs at scale. We used AI to pull structured facts out of long documents. Before scaling up, we agreed what to extract and how accurate it had to be. Then we built hand-checked answers and scored a first sample.

Only a minority of values passed every check, so we fixed the rules before running it on everything. Without that sample, we'd have run the same faulty rules on every document, and we’d have had no test to show.

### A check at each stage of agent work catches faults early and leaves a record

The tools you have will do. What’s new is writing the checks down and keeping them.

**Before the work: a finish line someone else can test.** Write a few things a person other than the author could verify when the task is done. “Every figure ties to a source line” is a finish line; “a good summary” is not. Kept with the task, that finish line and its result show what this piece of work was tested against.

**During the work: every claim traceable, and a second reader.** Require the agent to put the source next to every figure and fact, and to write UNSOURCED rather than guess. Then have a separate checker read the output while there is still time to fix it.

The checker can be a colleague or a second agent told “you did not write this; confirm or reject each claim against its source”. The sources and the checker’s verdicts are your log and your trail back to the source. A checker that runs on every task gives you monitoring you can show.

![Invented contract review in three steps. The agent says the end date, the liability cap and whether it is within limit; a second reader checks each in the contract. Steps 1 and 3 match. Step 2 does not: the agent said 1 million euros, the contract says 2 million, so it is fixed before step 3.](img02.jpeg)

**When it hands the work back: tick only what it can prove.** The agent points to the evidence for each finish-line item, and a named person ticks it. Anything left open means the task is not done. The ticked list is the record of what was checked and by whom.

**Before you use it everywhere: test on 50.** Before you run a repeated task across everything, score the agent on about 50 real examples with hand-checked answers. Agree the pass mark in advance. Fifty is small enough to check by hand and will show the common errors. Rare ones need a bigger sample. That score is your proof of testing before release.

Hard-to-check work, such as a recommendation or a choice between suppliers, doesn’t need to be kept from agents. Split it: let the agent assemble the facts and options, which can be checked, and record the person who made the judgement.

For everyday agent tasks I fill in a short task card first: the goal, where the agent may look, the finish line and the actions that need a yes. Those are the tasks I can explain to someone else afterwards.

### The same record answers several questions that banks, insurers and public bodies now ask

If you sell to regulated customers, you’ll know the questions: how was the AI tested before release, how is it watched once live, what is logged, and how are incidents handled? I went through eight of the laws, standards and guidance documents they draw on, and nearly all of them ask how the AI was tested before release. A weak answer can stall a renewal or a new deal.

![Four rows linking a check, the record it leaves and what the customer asks. Finish line set by a person: test and its result, how was it tested? Claims sourced by the agent: source beside each figure, can you trace an output? Second reader: what it caught and when, how is it monitored? Owner signs off: name and date, who is accountable?](img03.jpeg)

Several of these questions ask for evidence about a specific use of AI, such as a test result, a log or a named owner. Your company AI policy answers none of that. If nobody kept a record while the agent worked, it’s hard to recreate one when the questionnaire arrives.

### Try one of these this week

**Put a second reader on one long task.** Pick the agent task you’d least like to redo by hand. Have a colleague or a second agent check its claims against their sources while it runs.

**Keep the record with the output.** Store the finish line, the sources, the checker’s verdicts and the sign-off next to the result, by default. The next time a questionnaire asks how your AI is tested, you'll already have the test and the log.

**Match the oversight to what the agent can change.** An agent that only reads non-sensitive material and reports back can run alone with a checker. One that drafts messages leaves the sending to a person. Anything that changes shared records waits for a named person’s yes.

Better models will make each step more reliable, but your customer will still ask how a long task was tested.

### About the author

*I build the agents, data foundations and governance that get AI into production. If you’re working on this, message me on [LinkedIn](https://www.linkedin.com/in/conor-bliss/) to compare notes.*

### About the data

The study is a preprint on test tasks, with failures labelled by an AI model; applying it to everyday work is my own reading. The question counts are my own mapping of eight public frameworks, not a survey.

### Sources

- Wang et al., “Dependable Long-Horizon LLM Agents”, arXiv 2611.13254 (9 Nov 2026), §4.1, §4.2, §4.3, Table 4

- Customer AI questions: author’s mapping of CSA AI Controls Matrix, ISO/IEC 42001 Annex A (titles), EU AI Act, DORA, NIST AI RMF, FS-ISAC guidance, EU model contractual clauses for AI procurement, OMB M-25–22 (checked 23 Nov 2026)

- Sections on the task card and testing on 50: author’s practice (2026)

*Views are my own.*
