---
app: md2image
version: 1
title: When Aurora Serverless v2 Fits
sizes: carousel, slide
theme: dark
accent: "#e5a52e"
background: grid
font: bold
---

# When Aurora Serverless v2 **Fits**

@use title
@label AWS

Match spiky dev, staging, and variable prod traffic

## Copy-paste pattern

@use code
@background plain

```text
0.5 ACU min -> scales smoothly on traffic bursts
Great for: staging, spiky SaaS, unpredictable peaks
```

## Three things to remember

@use cards

- :eye: Set min/max: Cap max ACU to prevent runaway bills
- :tag: Always-on math: Provisioned wins for flat 24/7 load
- :database: Check cold wake: Auto-pause trades wake latency for $0 idle

## Before you ship

@use checklist
@background plain

- [x] Set min/max checked
- [ ] Always-on math checked
- [ ] Check cold wake checked

## Save this **AWS** note

@use title
@background field

Match spiky dev, staging, and variable prod traffic

@button Bookmark for later

```caption
Scale ACUs smoothly without idle overprovisioning, and compare costs against provisioned RDS.

Match spiky dev, staging, and variable prod traffic

#auroraserverlessv2 #acu #awsdatabase
```
