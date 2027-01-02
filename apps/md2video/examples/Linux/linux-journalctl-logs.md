---
app: md2video
version: 1
title: Slice Service Logs Fast with journalctl
format: wide
theme: dark
accent: "#20d5a5"
transition: wipe
voice: am_michael
music: none
---

# Slice Service Logs Fast with journalctl

@use title

Filter systemd crashes by unit, time window, and priority

@say Use journalctl --since and -p err to jump straight to relevant failures during server triage.

## Key points to watch

@use cards

- :circle-check: Exact windows: Accept 'yesterday' or ISO timestamps
- :layers: Disk cap: Limit journal size in journald.conf
- :gauge: Follow live: Add -f while reproducing a failure

@say Exact windows, Accept 'yesterday' or ISO timestamps
@say Disk cap, Limit journal size in journald.conf
@say Follow live, Add -f while reproducing a failure

## Practical example

@use terminal

```console
$ journalctl -u api -p err --since "1 hour ago" -f
```

@say Filter systemd crashes by unit, time window, and priority

## Rollout checklist

@use checklist

- [x] Exact windows verified in staging
- [ ] Disk cap verified in staging
- [ ] Follow live verified in staging

@say Confirm exact windows and disk cap before shipping.
