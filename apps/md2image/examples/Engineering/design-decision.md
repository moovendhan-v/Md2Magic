---
app: md2image
version: 1
title: Choose where search runs
sizes: carousel
theme: light
accent: "#6938a0"
background: paper
font: serif
brand: Architecture decisions
---

# Where should **search** run?

@use title
@label Decision record · Field notes app

Our field team needs to search private notes without a signal.

## What must work?

@use points

- Find a saved note in airplane mode.
- Keep note text on the device.
- Return results on our oldest supported phone.

## Compare the options

@use versus

### Server index

- One shared index
- Needs a connection
- Receives note text

### Local index

- One index per device
- Works offline
- Uses device storage

## Keep search **local**

@use post

Index each note when it changes. Remove its entry when the note is deleted. The extra storage buys us offline search.

## Test the decision

@use checklist

- [ ] Load a large notebook on the oldest phone.
- [ ] Restart in airplane mode.
- [ ] Find an edited note by its new title.
- [ ] Confirm deleted notes stay out of results.
- [ ] Measure search time and index size.

## When should we **revisit**?

@use title
@background gradient

Reopen this decision if notebooks outgrow device storage or teams need shared search.

@button Record the test results

```caption
A short decision record for an offline app. Start with the constraints, compare two designs and write down the evidence that would make you reconsider.
```
