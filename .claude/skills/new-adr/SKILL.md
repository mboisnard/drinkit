---
name: new-adr
description: Records a structuring choice of DrinkIt as a short ADR that someone who was not there understands, and supersedes the ADR it replaces. Use it when asked for an ADR or a decision record, as soon as the maintainer settles a new technical concept, a new starter or an architecture choice for the whole project, in a session or an issue, and when a decision replaces an earlier one.
paths:
  - "docs/content/en/2.decisions/**"
---

# Recording a decision

An ADR, architecture decision record, tells a future reader which choice the project made, why, and what it
costs. The guideline pages say how DrinkIt works, an ADR says why it works that way rather than another. ADRs live
in `docs/content/en/2.decisions/`, and the menu of the site lists them all. The
sections are in [template.md](template.md), and the prose follows the
[documentation-change](../documentation-change/SKILL.md) skill.

## 1. Check that it deserves an ADR

An ADR records a choice that:

- was made between at least two real options, the status quo counting as one
- costs a lot to reverse
- shapes the structure, a quality such as security or performance, an interface or a tool that later contributors
  work with

A new technical concept, such as event sourcing or tracing, a new starter, or an architecture choice for the whole
project, such as the layout of the schema or a convention every contributor follows, qualifies. Another structuring
choice of `AGENTS.md`, such as a dependency, a change to the API contract or to a security rule, does not on its own,
nor a detail inside a pattern already decided, a version bump or a bug fix, a library swapped for the framework's own
feature, or a choice about the documentation site alone: the pull request's "Choices" keeps those. A decision that
extends the topic of an ADR, without reversing it, enriches that ADR (§7).

One ADR holds one decision. A choice made of independent parts gets one ADR per part.

## 2. Make sure the maintainer decided

The maintainer makes the structuring choices. A choice settled in the session or the issue is recorded as
`accepted`. A choice still open is asked first, in the question format of `AGENTS.md`, or recorded as `proposed`
when the maintainer wants it written before deciding. An agent never records its own preference as a decision.

## 3. Gather the facts

- Take them from the issue, the pull request and the session: the problem, the constraints, the options compared
  and what each one offered. Leave out the story of the session.
- Check each fact against the code or the tool's documentation. A fact that ages carries its version or date,
  such as "measured on PostgreSQL 18.6".
- Keep the links of outside material for "Sources".

A decision already in force but never recorded is backfilled the same way. Its date is the day it is written, so
that the dates follow the numbers.

## 4. Create the file

Take the next free number in `docs/content/en/2.decisions/`, on three digits, never reused. Numbers and dates follow the
order of writing. The file name is the number and the title in kebab case, reworded where the title holds the word
"index": the site takes a page whose name holds it for the page of a folder, and nests it in the menu. The title
states the decision, such as "Architecture tests with Konture", not the question it answered.

An ADR names no issue: an issue number ages and sends the reader elsewhere. It links the ADRs and the pages that
give its context.

## 5. Write each section

[template.md](template.md) gives the order.

- **Summary.** One or two sentences under the header: the decision and the reason that weighed most. A reader
  who stops there knows what was decided and why.
- **Context.** The problem and the forces at play, for a reader who was not there: what hurt, what constrained
  the choice, the facts measured. No option is argued here.
- **Decision.** What the project does from now on, in the present tense and in full sentences, and what it does
  not do.
- **Consequences.** What becomes easier, and what becomes harder, slower or more expensive, one bullet each, each
  one something a contributor will notice. A consequence may name what would reopen the decision.
- **Alternatives.** Each real option, opening with why it was rejected, so that a reader sees the intent at once,
  then what it offered: "**Maven.** Rejected because a module inherits from one parent POM only. It offered a
  well-known, declarative build." One or two sentences each, for the few strongest options, never a benchmark of
  every provider.
- **Sources.** Two or three references a reader would open, the title as link text, then the publisher. One of
  them argues another way when such a source exists, with a few words that say so, such as "the case against".

One screen is enough, two at most. The how-to and the detailed rules go to the guideline page, which links the ADR.

## 6. Avoid the known traps

Olaf Zimmermann names the ways an ADR fails its reader:

- **Fairy tale.** Gains only. Every decision costs something: write it down.
- **Sales pitch.** Marketing adjectives. Give the fact behind each one.
- **Free lunch coupon.** A cost left out because it is awkward, such as a Kotlin upgrade that now waits for a
  library release.
- **Dummy alternative.** An option nobody would pick, listed to make the choice look weighed.
- **Mega-ADR.** Several decisions, or a design document with its rollout plan. Split it, and move the design to a
  page.
- **Policy in disguise.** A list of rules without their reason. The rules go to the guideline page, the ADR keeps
  the why.

## 7. Supersede, never rewrite

A merged ADR keeps its text: only its `status` changes, along with a typo or a dead link. The site shows the
`status`, the `date` and `explainedIn` of the frontmatter in the header of the ADR. When a decision
changes:

1. Write a new ADR whose `supersedes` names the old one, and whose context says what changed.
2. Set the `status` of the old one to `superseded`, and its `supersededBy` to the new one.

A decision that extends the same topic without reversing it, such as a new channel for the emails, enriches the
Decision, Consequences and Alternatives of that ADR in the same pull request, rather than taking a new number.

A decision dropped with no replacement becomes `deprecated`, with the reason in the pull request. A `proposed`
ADR the maintainer turns down becomes `rejected` and stays, so that the question does not start again from
scratch.

## 8. Wire it

- The menu of the site lists the ADR by its `navigation.title`, in the order of the numbers, so nothing else
  registers it.
- Link it from the guideline page closest to the decision, with a sentence such as "ADR 003 records why the
  changelogs are organized as below", as `database.md` does. That sentence follows the `documentation-change`
  skill, but it does not commit you to rewriting the rest of the page.
- The pull request that carries the decision carries its ADR.

## Before you finish

- [ ] The summary gives the decision and its main reason.
- [ ] Each alternative is real, and the consequences include at least one cost.
- [ ] The "Before you finish" list of the `documentation-change` skill passes for the ADR.
- [ ] The index and the guideline page link the ADR.

## Sources

- [Documenting Architecture Decisions](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions), Michael Nygard
- [MADR](https://adr.github.io/madr/)
- [How to create ADRs, and how not to](https://ozimmer.ch/practices/2023/04/03/ADRCreation.html), Olaf Zimmermann
- [ADR process](https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html), AWS Prescriptive Guidance
- [When should I write an Architecture Decision Record](https://engineering.atspotify.com/2020/04/when-should-i-write-an-architecture-decision-record), Spotify
