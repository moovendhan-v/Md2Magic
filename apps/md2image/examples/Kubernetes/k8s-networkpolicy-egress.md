---
app: md2image
version: 1
title: Lock Down Kubernetes Egress Traffic
sizes: story, instagram
theme: light
accent: "#212bc4"
background: corner
font: clean
---

# Lock Down Kubernetes Egress **Traffic**

@use title
@label Kubernetes

Stop compromised pods exfiltrating data to arbitrary IPs

## Step by step

@use steps
@background plain

1. Don't forget DNS: Blocking UDP 53 breaks all lookups
2. CIDR or namespace: Restrict by exact pod labels
3. Test safely: Verify logs before blocking live apps

## At a glance

@use code

```text
Default deny Egress -> Allow DNS (53) -> Allow DB (5432) -> Allow API
```

## Quick check

@use checklist
@background plain

- [x] Don't forget DNS checked
- [ ] CIDR or namespace checked
- [ ] Test safely checked

## Keep it **simple**

@use punch

```caption
Allow pod egress only to known internal services, DNS port 53, and approved external HTTPS hosts.

Stop compromised pods exfiltrating data to arbitrary IPs

#kubernetesegressnetworkpolicy #security
```
