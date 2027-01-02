---
app: md2image
version: 1
title: Harden your npm supply chain
sizes: linkedin, carousel
theme: light
accent: "#9a3412"
background: paper
font: bold
---

# Harden your **npm**<br>supply chain

@use title
@label App Security

One compromised transitive dependency runs inside your CI

## Safe CI install command

@use terminal

```console
$ npm ci --ignore-scripts
$ npm audit --audit-level=high
```

## Four habits that cut risk

@use cards

- :save: Commit lockfiles: Guarantee identical transitive hashes
- :circle-check: Use npm ci in CI: Never silently bump versions
- :eye: Audit new deps: Check maintenance and downloads before adding
- :lock: Disable scripts where safe: Block malicious postinstall code

## npm install vs npm ci

@use versus
@background plain

### npm install in CI

- Can mutate lockfile
- Non-reproducible drift
- Slower dependency graph check

### npm ci in CI

- Fails if lockfile mismatches
- Installs exact pinned versions
- Clean reproducible builds

## Supply-chain checklist

@use checklist
@background plain

- [x] Enable automated PR updates (Dependabot/Renovate)
- [x] Review lockfile diffs on dependency PRs
- [ ] Turn on npm provenance verification where supported

## Fewer deps, **smaller risk**

@use title
@background field

Every tiny utility package you skip is one less maintainer account you have to trust.

@button Share with your JS/TS team

```caption
Most supply chain incidents enter through transitive packages or malicious postinstall scripts. Use npm ci, review lockfile diffs, keep CI tokens scoped tightly, and prefer built-in platform APIs over tiny helper deps.

#security #nodejs #npm #devops
```
