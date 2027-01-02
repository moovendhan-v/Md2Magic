---
app: md2video
version: 1
title: Zero Layout Shift Fonts with next/font
format: tall
theme: dark
accent: "#74e31c"
transition: push
voice: am_michael
music: none
---

# Zero Layout Shift Fonts with next/font

@use title

Self-host Google Fonts automatically with zero extra RTT

@say Load Inter or Geist through next/font to eliminate FOIT flashes and external privacy requests.

## Why it matters

@use cards

- :activity: Auto self-host: No runtime browser call to Google
- :check: Metric adjust: Fallback matches glyph width cleanly
- :circle-check: Minimal weights: Load only weights your UI uses

@say Auto self-host, No runtime browser call to Google
@say Metric adjust, Fallback matches glyph width cleanly
@say Minimal weights, Load only weights your UI uses

## Quick snippet

@use code

```ts
import { Inter } from "next/font/google";
const inter = Inter({ subsets: ["latin"], display: "swap" });
```

@say Load Inter or Geist through next/font to eliminate FOIT flashes and external privacy requests.

## The takeaway

@use words

Self-host Google Fonts automatically with zero extra RTT

@say Keep zero layout shift fonts with next/font simple, repeatable, and verified in CI.
