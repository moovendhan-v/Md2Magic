---
app: md2video
version: 1
title: Debug Slow APIs with curl Timing Breakdown
format: wide
theme: light
accent: "#33b31e"
transition: dip
voice: bf_emma
music: none
---

# Debug Slow APIs with curl Timing Breakdown

@use title

Separate DNS, TCP, TLS, and TTFB latency in one command

@say Pass a write-out format to curl to see exactly which phase stalled an HTTP request.

## Key points to watch

@use cards

- :file-text: Pinpoint slowness: DNS lag vs TLS vs slow server
- :activity: Check redirects: Add -L -I to trace every hop
- :check: Verbose mode: Add -v to inspect exact headers

@say Pinpoint slowness, DNS lag vs TLS vs slow server
@say Check redirects, Add -L -I to trace every hop
@say Verbose mode, Add -v to inspect exact headers

## Practical example

@use terminal

```console
$ curl -o /dev/null -s -w "dns:%{time_namelookup} tls:%{time_appconnect} ttfb:%{time_starttransfer} total:%{time_total}\n" https://example.com
```

@say Separate DNS, TCP, TLS, and TTFB latency in one command

## Rollout checklist

@use checklist

- [x] Pinpoint slowness verified in staging
- [ ] Check redirects verified in staging
- [ ] Verbose mode verified in staging

@say Confirm pinpoint slowness and check redirects before shipping.
