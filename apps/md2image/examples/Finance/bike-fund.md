---
app: md2image
version: 1
title: A bike by June
sizes: linkedin
theme: light
accent: "#4338ca"
background: grid
font: clean
---

# A bike by **June**

@use title
@label Savings plan · Worked example

Start in January with $60 already saved.

## What will it cost?

@use bars
@background plain

| Item | Example price |
| --- | --- |
| Used bike | $240 |
| Helmet | $40 |
| Lock | $20 |

## Five monthly deposits

@use number
@background field

**$48** each month covers the $240 still needed.

## Watch the fund grow

@use line
@background plain

| Month | Balance |
| --- | --- |
| Start | $60 |
| Jan | $108 |
| Feb | $156 |
| Mar | $204 |
| Apr | $252 |
| May | $300 |

## Set **your** target

@use steps

1. Add up the full cost.
2. Subtract what you’ve saved.
3. Divide by the months left.

@button Try it with your own numbers

```caption
A bike, a helmet and a lock add up to $300 in this example. With $60 already in the fund, five deposits of $48 get you there by June.
```
