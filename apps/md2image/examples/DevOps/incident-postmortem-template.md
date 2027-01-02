---
app: md2image
version: 1
title: Write a blameless incident postmortem
sizes: carousel, blog
theme: light
accent: "#7c2d12"
background: paper
font: bold
---

# Write a **blameless**<br>incident postmortem

@use title
@label SRE Culture

Fix the system that allowed the mistake, not the person

## Five sections every doc needs

@use steps

1. Summary & user impact (who broke, for how long).
2. Exact timeline in UTC from alert to recovery.
3. Contributing factors — look beyond one trigger.
4. What went well and what slowed response.
5. Concrete owners and dates for follow-up fixes.

## Blame vs systems thinking

@use versus
@background plain

### Blame-focused

- "Engineer ran wrong script"
- Encourages hiding mistakes
- Same bug happens again

### Systems-focused

- "No dry-run guard on prod CLI"
- Builds psychological safety
- Eliminates entire failure class

## Action item standard

@use cards

- :user: One clear owner: Avoid "team will fix"
- :calendar: Realistic due date: Prioritize top risks first
- :circle-check: Verifiable outcome: Add test, guard, or alert

## Postmortem checklist

@use checklist
@background plain

- [x] Published within 48 hours while memory is fresh
- [x] Shared openly across engineering
- [ ] Follow-up tickets tracked to completion

## Outages are **expensive lessons**

@use title
@background field

Share what you learned openly so the whole team never pays for the same outage twice.

@button Save for your engineering handbook

```caption
The best postmortems ask "how did our system make this mistake easy?" instead of "who typed the command?". Keep timelines exact, stay blameless, and track follow-up guardrails to completion.

#sre #devops #engineering #incidents
```
