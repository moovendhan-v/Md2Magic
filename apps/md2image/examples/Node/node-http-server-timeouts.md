---
app: md2image
version: 1
title: Tune Node HTTP Keep-Alive Above Load Balancers
sizes: linkedin, carousel
theme: light
accent: "#20a9b1"
background: gradient
font: narrow
---

# Tune Node HTTP Keep-Alive Above Load **Balancers**

@use title
@label Node

Fix mysterious intermittent 502s behind AWS ALB

## Copy-paste pattern

@use code
@background plain

```js
server.keepAliveTimeout = 65_000; // ALB default 60s
server.headersTimeout = 66_000;
```

## Three things to remember

@use cards

- :server: Classic AWS bug: Node closes socket mid-request from ALB
- :network: Always +1s: headersTimeout must exceed keepAliveTimeout
- :save: Easy fix: Two lines remove random 502 spikes

## Before you ship

@use checklist
@background plain

- [x] Classic AWS bug checked
- [ ] Always +1s checked
- [ ] Easy fix checked

## Save this **Node** note

@use title
@background field

Fix mysterious intermittent 502s behind AWS ALB

@button Bookmark for later

```caption
Set server.keepAliveTimeout slightly higher than your load balancer's idle timeout.

Fix mysterious intermittent 502s behind AWS ALB

#keepalivetimeoutalb #node502fix
```
