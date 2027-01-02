---
app: md2video
version: 1
title: AWS SES Email Deliverability
format: tall
theme: light
accent: "#821a8e"
transition: push
voice: bm_george
music: none
---

# AWS SES Email Deliverability

@use title

Verify SPF, DKIM, and DMARC so emails hit the inbox

@say Configure Amazon SES domain verification, DKIM signing, and bounce handling before sending mail.

## Why it matters

@use cards

- :network: DKIM CNAMEs: Prove sender authenticity
- :save: DMARC policy: Start with p=none, move to quarantine
- :file-text: Bounce SNS: Suppress hard bounces immediately

@say DKIM CNAMEs, Prove sender authenticity
@say DMARC policy, Start with p=none, move to quarantine
@say Bounce SNS, Suppress hard bounces immediately

## Quick snippet

@use terminal

```console
$ aws sesv2 get-email-identity --email-identity example.com
```

@say Configure Amazon SES domain verification, DKIM signing, and bounce handling before sending mail.

## The takeaway

@use words

Verify SPF, DKIM, and DMARC so emails hit the inbox

@say Keep aws ses email deliverability simple, repeatable, and verified in CI.
