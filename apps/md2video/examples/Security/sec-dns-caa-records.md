---
app: md2video
version: 1
title: Restrict Certificate Issuers with CAA
format: square
theme: dark
accent: "#e96c20"
transition: slide
voice: am_michael
music: none
---

# Restrict Certificate Issuers with CAA

@use title

Tell the web which CAs may issue TLS certs for your domain

@say Publish DNS CAA records so rogue certificate authorities cannot mint certs for your domain.

## Practical example

@use code

```dns
example.com.  IN  CAA  0 issue "letsencrypt.org"
example.com.  IN  CAA  0 issue "amazon.com"
```

@say Tell the web which CAs may issue TLS certs for your domain

## Step by step

@use steps

1. Fast setup: Baseline current behavior first.
2. Matches ACM/ACME: Make the smallest safe change.
3. Pair monitor: Monitor after rollout.

@say Start by checking fast setup.
@say Apply matches acm/acme carefully.
@say Finish with pair monitor and watch metrics.

## Remember this

@use cards

- :save: Fast setup: One tiny DNS record per approved CA
- :file-text: Matches ACM/ACME: Keep updated before switching CAs
- :activity: Pair monitor: Watch Certificate Transparency logs

@say Fast setup, One tiny DNS record per approved CA
@say Matches ACM/ACME, Keep updated before switching CAs
@say Pair monitor, Watch Certificate Transparency logs
