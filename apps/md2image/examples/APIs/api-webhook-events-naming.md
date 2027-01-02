---
app: md2image
version: 1
title: Clean Event Naming: noun.past_tense
sizes: linkedin, carousel
theme: dark
accent: "#4f34d5"
background: paper
font: bold
---

# Clean Event Naming: **noun.past_tense**

@use title
@label APIs

Make webhook event catalogs scannable and predictable

## Copy-paste pattern

@use code
@background plain

```text
Good: invoice.paid, user.invited, order.shipped
Bad:  PayInvoice, update_user, sendOrderHook
```

## Three things to remember

@use cards

- :database: Consistent verb: Past tense signals immutable fact
- :server: Include eventId: Essential for consumer deduplication
- :network: Include apiVersion: Lets partners upgrade cleanly

## Before you ship

@use checklist
@background plain

- [x] Consistent verb checked
- [ ] Include eventId checked
- [ ] Include apiVersion checked

## Save this **APIs** note

@use title
@background field

Make webhook event catalogs scannable and predictable

@button Bookmark for later

```caption
Use dotted resource.action names in past tense so subscribers know something already happened.

Make webhook event catalogs scannable and predictable

#webhooknaming #eventnaming #apidesign
```
