---
title: "Your servers have monitoring. Your list of AI systems should too."
standfirst: "Customers ask which AI you run before they sign. A list kept by hand goes wrong without anyone noticing. It should check the systems itself and warn someone when one changes."
date: 2026-12-08
slug: your-list-of-ai-systems-needs-monitoring
cover: cover_site.jpg
theme: "Proving AI is under control"
medium: https://medium.com/@conor.bliss.henaghan/your-servers-have-monitoring-your-list-of-ai-systems-should-too-da78392f31d2
---
![Schematic line chart of three changes over time. A register checked against the systems dips at each of three changes (new model, new data, owner leaves) and returns to all true. A register kept by hand steps down at each change and never recovers.](img01.jpeg)

Picture one row in your company’s list of AI systems: “Support chatbot. Runs on AI model A. Reads customer emails only. Responsible: Anna. Approved by the risk team in January.” By June the team has switched to model B and the chatbot can also read billing records. Anna has left. The row hasn’t changed.

That list is the AI register, which customers, auditors and your own leaders rely on. It might be a spreadsheet with one row for each system, filled in just before an auditor visits.

Then a customer is about to sign. Their security team asks you, as CTO, which AI providers process their data, what each system can see, and who is responsible for it. You send Anna’s row, and it’s yours to explain when they find out. Could you answer today and be sure it’s true?

The usual response, more approval forms, makes the list less accurate. A register that checks itself makes it more accurate, and asks people to review only the changes that matter.

### An AI register starts going out of date the day after the audit

Switching models, connecting new data and changing jobs are all normal work, and none of it sends anyone back to the spreadsheet.

Asking each system’s owner, the person responsible for it, to keep the row current rarely works in a fast-moving company. Updating a register gives them nothing back, and it is one more task on top of the change they are shipping. So the list is at its best on audit day, and customers ask on all the other days.

### An approval form for every change makes the register less accurate

A growing company might change its AI tools every week, and a form for each change can’t keep up. Each one would need a review and an approval. Either the queue grows until people go around it and their changes never reach the register, or the reviews become a rubber stamp and wrong entries get through. Your teams have slowed down, and you still can't be sure the answer is true.

### An out-of-date row looks exactly like a true one, so nobody notices

Anna's row sits among correct ones, and no column tells you which is which.

Think of a sat-nav that never updates: the closed road looks exactly as real as the open one. That creates a false sense of security: a detailed record that’s out of date, and you only find out when a customer asks.

So the fix has two parts. The first is quick: show how fresh each row is. The second does the real work: automatic checks.

### A “last confirmed” date on each row shows how far to trust the register

The date can’t tell you what has changed since. But if the chatbot’s row says “last confirmed in January” and it’s June, you know to check it before you answer the customer.

### The register should check each live system against what its owner declared

The bigger fix is to change what the register holds. Today it holds a description someone wrote. It should hold a declaration: what the owner said the system would do when it was approved. That covers the model it uses, the data it may read, its purpose, its users and its owner.

The declaration can sit next to the system, where your team keeps its code and settings. Then software can compare the parts it can read, such as the model and the data, on every change and on a schedule. It works like the tests that run every time code ships. If a team switches models, or points the system at customer records it never declared, the check fails. The change waits while the owner is warned. They then either withdraw it, or update the declaration and send it for approval.

The owner's name can be checked too, against the staff list. If that person leaves, the warning goes to their manager. Owners keep managing their own systems, as they do now. For the model, data and owner, the register no longer depends on anyone remembering it exists. In Anna's case, her manager would have been warned at the next check, not when the customer found out.

### Routine changes can be recorded automatically, so people review only the risky ones

Most changes are routine: a bug fix, a new screen, a faster server. The checks only bring the queue back if every change needs a person.

The checks sort changes by what they affect. A change inside what was declared is recorded automatically. A change that matters waits for a decision: a new AI model or provider, new kinds of data, new groups of users, a new owner, or a new purpose. A support chatbot that starts approving refunds has a new purpose. Software may not see a new purpose or new users, so the owner has to declare them. Your risk or compliance team decides the risky ones, seeing in one line what changed and why it matters. Their time goes to the few changes that alter what you’d tell a customer.

### Checks at every stage of a system’s life keep the register accurate from plan to retirement

The owner writes the declaration at planning, each change is compared with it, and the record closes when the system is switched off. Ask about a system at any stage and you can compare it with what was approved.

![Five stages on one track: plan (declared, then approved), build (each change compared with the declaration), run (does it still match?), change (new model or new data, in orange), retire (record closes). An orange arrow, approve again, goes from change back to plan.](img02.jpeg)

The EU AI Act, Europe’s law on AI, also requires firms to monitor the uses it calls “high-risk” while they run, from December 2027 for most listed ones. A register that's right one day a year won't show that you do.

### Start with the AI you build, then use sign-ins, spending and contracts to find more

The strongest objection is that no company can see every AI tool its people use. That isn’t a reason to wait, because you can begin with what you already control.

Some AI never passes through your own code. It arrives inside tools you buy, or through a manager who signs up for a service with a company card. Software can watch where AI shows up: new apps your people sign in to at work, AI charges in spending data, and vendor contracts at renewal. An AI agent, a program that works through steps on its own, can read those signals and draft a new record. The draft stays a draft until a person confirms it.

Your annual audit keeps its place, checking that this process works. You can give a customer a straight answer once you know which rows are checked.

### In my own build, agreeing what each field meant was the hardest part

I built an AI register where owners update their own records and changes are reviewed. The same idea can be recorded several ways: think of “live” and “in production”. If two teams mean different things by “live”, a check can pass on a row that’s wrong. Settle the words before you build the checks.

### What you can do before the next questionnaire

**Add a “last confirmed” date to every row.** Leave it blank until someone has checked the row, and you can see straight away which rows to trust.

**Put one system’s declaration next to its code.** Pick the AI system customers ask about most. Ask the team to write down its model, data, purpose and owner where they keep its settings. Then add a check that warns the owner when the system stops matching it.

**Decide which changes need a person.** Agree the short list (a new model or provider, new data, new users, a new purpose or a new owner) and let everything else be recorded automatically.

A register that waits to be updated will always be behind. One that checks the systems tells you, on any day, what each checked system runs, who answers for it, and where its model, data or owner no longer matches what was approved. That is the list you can manage from, and the answer your customer’s questionnaire needs.

### About the author

*I build the agents, data foundations and governance that get AI into production. If you’re working on this, message me on [LinkedIn](https://www.linkedin.com/in/conor-bliss/) to compare notes.*

### About the sources

The EU AI Act duties cited apply to high-risk systems: Article 9 to their providers and Article 26 to the firms that deploy them. The design is a proposal; the lesson on definitions is from the author's own project.

### Sources

- Regulation (EU) 2024/1689 (AI Act), Article 9(2): risk management as “a continuous iterative process” across the lifecycle of a high-risk AI system; Article 26(5): deployers monitor the operation of high-risk AI systems

- Regulation (EU) 2026/1744 (Digital Omnibus), Article 1(40): application dates for high-risk duties

- Sections on declarations, checks and the first-hand section: author’s project, an AI asset register (2026)

*Views are my own.*
