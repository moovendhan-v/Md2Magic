^ Decision records
# “Why on earth did we build it like this?”
One page for each decision ends the guessing

---
<!-- layout: statement -->
# The code says how. Nobody wrote down why

---
^ An ADR
# One page, five headings

| Heading | It answers |
|---|---|
| Title | What did we decide, in one line? |
| Status | Proposed, accepted, or replaced? |
| Context | What was true on that day? |
| Decision | We will … |
| Consequences | What gets easier, and what gets harder? |

---
^ A real one is this short
# Number 12

```md docs/adr/0012-queue-in-postgres.md
# 12. Keep the job queue in Postgres
Status: accepted, 4 March 2027

We run 2,000 jobs a day, and nobody here has run Kafka.
We will use a jobs table with SKIP LOCKED.

Easier: one backup, one thing to watch.
Harder: at about 500 jobs a second, we must look again.
```

---
^ Is it worth a page?
# Ask how hard it is to go back

:::cards cols=3
- file-text | Yes | Database, login, language, how services talk
- chat-circle | Perhaps | A library that is used everywhere
- x | No | Names, folders, what a formatter decides
:::

---
^ Never edit an old one
# A new page replaces it

:::timeline
- March 2027 | No. 12: queue in Postgres
- Oct 2028 | No. 31: move to a message broker
- Same day | No. 12: “replaced by 31”
:::

The wrong turns are the most useful part for the next person.

---
^ As part of the work
# It goes through the pull request

:::flow style=steps
- pencil | Write | Half an hour
- git-pull-request | Open it | Alone, or with the code
- chats | Talk | In the comments
- check | Merge | Decided
:::

---
^ Start on Monday
# The first three pages

:::list style=check
- “We keep decision records”, that is number one
- The decision that new people always ask about
- The one you are arguing about right now
:::
