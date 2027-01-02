---
app: md2video
version: 1
title: Publish /.well-known/security.txt
format: tall
theme: light
accent: "#1ab783"
transition: push
voice: bf_emma
music: none
---

# Publish /.well-known/security.txt

@use title

Give ethical researchers a clear path to report bugs

@say Add a standard security.txt file listing your contact email and expiry date so reports reach you fast.

## Why it matters

@use cards

- :file-text: RFC 9116: Standard location scanners check first
- :activity: Keep fresh: Update Expires date annually
- :check: Respond fast: Acknowledge valid reports promptly

@say RFC 9116, Standard location scanners check first
@say Keep fresh, Update Expires date annually
@say Respond fast, Acknowledge valid reports promptly

## Quick snippet

@use code

```text
Contact: mailto:security@example.com
Expires: 2027-12-31T00:00:00.000Z
Preferred-Languages: en
```

@say Add a standard security.txt file listing your contact email and expiry date so reports reach you fast.

## The takeaway

@use words

Give ethical researchers a clear path to report bugs

@say Keep publish /.well-known/security.txt simple, repeatable, and verified in CI.
