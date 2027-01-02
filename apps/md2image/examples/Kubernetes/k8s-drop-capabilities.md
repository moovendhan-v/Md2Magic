---
app: md2image
version: 1
title: Drop All Linux Capabilities in Pods
sizes: carousel, blog
theme: dark
accent: "#7be740"
background: gradient
font: bold
---

# Drop All Linux Capabilities in **Pods**

@use title
@label Kubernetes

Grant only exact kernel privileges a container truly needs

## Copy-paste pattern

@use code
@background plain

```yaml
securityContext:
  allowPrivilegeEscalation: false
  capabilities: { drop: ["ALL"] }
```

## Three things to remember

@use cards

- :layers: Standard web apps: Usually need zero extra capabilities
- :gauge: Avoid port 80: Listen on 8080 without NET_BIND_SERVICE
- :clock: CIS baseline: Required by Restricted pod policy

## Before you ship

@use checklist
@background plain

- [x] Standard web apps checked
- [ ] Avoid port 80 checked
- [ ] CIS baseline checked

## Save this **Kubernetes** note

@use title
@background field

Grant only exact kernel privileges a container truly needs

@button Bookmark for later

```caption
Add capabilities.drop: [ALL] in every container securityContext to block container exploits.

Grant only exact kernel privileges a container truly needs

#linuxcapabilities #dropall #kubernetes
```
