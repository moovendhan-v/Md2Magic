---
app: md2image
version: 1
title: Speed up slow CI pipelines
sizes: linkedin, infographic
theme: light
accent: "#c2410c"
background: grid
font: bold
---

# Cut slow **CI builds**<br>from minutes to seconds

@use title
@label DevOps

Five fixes that speed up pull request feedback

## Where CI minutes disappear

@use bars
@background plain

| Step | Seconds |
| --- | --- |
| Fresh dependency install | 140 |
| Sequential test suites | 110 |
| Uncached Docker build | 95 |
| Actual lint & typecheck | 20 |

## Biggest wins in order

@use steps

1. Cache package manager downloads and build outputs.
2. Split unit and integration tests into parallel jobs.
3. Skip irrelevant jobs using path filters on docs PRs.
4. Cancel superseded runs when a new commit pushes.

## Cancel stale PR runs automatically

@use code
@background plain

```yaml ci.yml
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
```

## CI speed checklist

@use checklist

- [x] Dependency cache keyed on lockfile hash
- [x] Stale workflow runs cancelled on push
- [ ] Slow end-to-end tests sharded across runners
- [ ] Docker Buildx layer caching enabled

## Fast CI protects **flow**

@use title
@background field

Every minute shaved off CI runs dozens of times a day across your whole team.

@button Try one fix in your workflow today

```caption
Slow CI kills focus and encourages batching huge PRs. Start with two quick lines: lockfile caching and cancel-in-progress concurrency.

What is the longest step in your pipeline right now?

#devops #githubactions #cicd #engineering
```
