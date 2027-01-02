---
app: md2video
version: 1
title: Eliminate OS Command Injection
format: square
theme: dark
accent: "#df1693"
transition: circle
voice: am_michael
music: none
---

# Eliminate OS Command Injection

@use title

Use execFile argument arrays instead of shell strings

@say Never concatenate user input into shell commands; prefer native libraries or parameterized execFile.

## Practical example

@use diff

```diff
-exec(`convert ${file} out.png`);
+execFile("convert", [file, "out.png"]);
```

@say Use execFile argument arrays instead of shell strings

## Step by step

@use steps

1. No shell parser: Baseline current behavior first.
2. Validate paths: Make the smallest safe change.
3. Prefer libraries: Monitor after rollout.

@say Start by checking no shell parser.
@say Apply validate paths carefully.
@say Finish with prefer libraries and watch metrics.

## Remember this

@use cards

- :circle-check: No shell parser: Metacharacters lose special meaning
- :layers: Validate paths: Reject .. traversal before calling
- :gauge: Prefer libraries: Avoid spawning shells when possible

@say No shell parser, Metacharacters lose special meaning
@say Validate paths, Reject .. traversal before calling
@say Prefer libraries, Avoid spawning shells when possible
