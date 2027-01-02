---
app: md2image
version: 1
title: Set CPU & Memory Caps in Compose
sizes: github, blog
theme: light
accent: "#26c037"
background: corner
font: clean
---

# Set CPU & Memory Caps in **Compose**

@use title
@label Docker

Match production container limits right on your laptop

## Key takeaways

@use cards
@background plain

- :gauge: Early warning: Reproduce OOMs locally in seconds
- :clock: Protect laptop: One runaway service won't freeze host
- :refresh-cw: Consistent spec: Mirrors prod task definitions

## Quick reference

@use code

```yaml
deploy:
  resources:
    limits: { cpus: "1.0", memory: "512M" }
```

## Action checklist

@use checklist
@background plain

- [x] Early warning checked
- [ ] Protect laptop checked
- [ ] Consistent spec checked

## Save this **Docker** note

@use title
@background field

Match production container limits right on your laptop

@button Bookmark for later

```caption
Add deploy.resources limits to catch OOM issues and slow GC before deploying to Kubernetes.

Match production container limits right on your laptop

#dockercomposelimits #memorycpu
```
