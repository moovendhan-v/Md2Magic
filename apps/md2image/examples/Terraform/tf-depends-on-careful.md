---
app: md2image
version: 1
title: Use Implicit Dependencies Over depends_on
sizes: carousel, slide
theme: dark
accent: "#2567e4"
background: paper
font: bold
---

# Use Implicit Dependencies Over **depends_on**

@use title
@label Terraform

Avoid over-constraining Terraform plans unnecessarily

## Copy-paste pattern

@use code
@background plain

```text
Good: subnet_id = aws_subnet.app.id  (implicit edge)
Rare: depends_on = [aws_iam_role_policy_attachment.x]
```

## Three things to remember

@use cards

- :database: Better parallel: Fewer false blocking edges
- :server: Avoid module trap: Module depends_on forces slow refresh
- :network: Document rare use: Explain hidden cloud delay

## Before you ship

@use checklist
@background plain

- [x] Better parallel checked
- [ ] Avoid module trap checked
- [ ] Document rare use checked

## Save this **Terraform** note

@use title
@background field

Avoid over-constraining Terraform plans unnecessarily

@button Bookmark for later

```caption
Let resource references express ordering automatically; reserve depends_on for hidden IAM waits.

Avoid over-constraining Terraform plans unnecessarily

#dependson #terraform #implicitedge
```
