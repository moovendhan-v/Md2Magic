---
app: md2video
version: 1
title: Generate Container SBOMs in CI
format: square
theme: dark
accent: "#2ed140"
transition: cut
voice: af_heart
music: none
---

# Generate Container SBOMs in CI

@use title

List every OS and library package inside your image

@say Create a Software Bill of Materials on every release so you can answer CVE questions in seconds.

## Practical example

@use terminal

```console
$ docker sbom api:1.4.0 --format spdx-json > sbom.json
```

@say List every OS and library package inside your image

## Step by step

@use steps

1. Instant answers: Baseline current behavior first.
2. Attach to release: Make the smallest safe change.
3. Automate check: Monitor after rollout.

@say Start by checking instant answers.
@say Apply attach to release carefully.
@say Finish with automate check and watch metrics.

## Remember this

@use cards

- :activity: Instant answers: Know if a new CVE hits any release
- :check: Attach to release: Store alongside image signature
- :circle-check: Automate check: Scan SBOM daily without rebuilding

@say Instant answers, Know if a new CVE hits any release
@say Attach to release, Store alongside image signature
@say Automate check, Scan SBOM daily without rebuilding
