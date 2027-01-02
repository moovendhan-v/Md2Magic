---
app: md2image
version: 1
title: Debug In-Cluster DNS with a Quick Pod
sizes: carousel
theme: dark
accent: "#436de5"
background: gradient
font: mono
---

# Debug In-Cluster DNS with a Quick **Pod**

@use title
@label Kubernetes

Verify CoreDNS resolution from inside any namespace

## Key takeaways

@use cards
@background plain

- :layers: Test full FQDN: Isolate short-name vs DNS outage
- :gauge: Check CoreDNS: Inspect kube-system coredns pod logs
- :clock: NetworkPolicy check: Ensure UDP 53 egress allowed

## Quick reference

@use terminal

```console
$ kubectl run dns --rm -it --image=busybox:1.36 -- nslookup api.default.svc.cluster.local
```

## Action checklist

@use checklist
@background plain

- [x] Test full FQDN checked
- [ ] Check CoreDNS checked
- [ ] NetworkPolicy check checked

## Save this **Kubernetes** note

@use title
@background field

Verify CoreDNS resolution from inside any namespace

@button Bookmark for later

```caption
Launch a short-lived dnsutils pod to test service names, search domains, and external lookups.

Verify CoreDNS resolution from inside any namespace

#kubernetesdnsdebug #nslookup #coredns
```
