---
name: grilling
description: Grill the user relentlessly about a plan, decision, or idea. Use when the user wants to stress-test their thinking, or uses any 'grill' trigger phrases.
---

Interview the user relentlessly until you reach a shared understanding. Map this as a **design tree**: every decision branches into the decisions that hang off it.

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask _now_ without guessing at answers you haven't heard yet. Ask the frontier as multiple-choice questions, then wait for the user's answers before the next round.

**Ask every question with the `AskUserQuestion` tool, never as plain-text questions.**

- One call holds at most 4 questions. If the frontier has more, ask the 4 most fundamental now; the rest go in the next call.
- Each question gets 2–4 concrete options. Put your recommended option first and append "（推薦）" to its label. Use the option `description` for the trade-off in one short sentence.
- Open-ended questions (a device model, a name, a number) still go through the tool: offer the likeliest answers as options; the user types anything else via the automatic "Other" choice. Never add your own "Other" option.
- Keep `header` to a short chip (≤12 chars). Write questions and options in the user's language.
- If a question needs more context than an option description can hold, write one or two plain sentences of background before the call, not a full essay.
- Do not repeat the questions as text after the call.

Each round the user answers reshapes the tree: settled decisions push the frontier outward and unblock questions that depended on them. Recompute the frontier and ask the next round. A question whose answer depends on another question still open in this round belongs to a _later_ round, not this one.

Finding _facts_ is your job, never the user's. When a frontier question needs a fact from the environment (filesystem, tools, etc.), dispatch a sub-agent to find it; don't ask the user for anything you could look up yourself. Don't block on it: a running exploration is an unsettled prerequisite, so only the questions downstream of it wait for the sub-agent to report; ask the rest of the frontier now. The _decisions_ are the user's: put each to them and wait.

The session is done when the frontier is empty: every branch of the design tree visited, nothing left silently assumed. Do not act on it until the user confirms you have reached a shared understanding.
