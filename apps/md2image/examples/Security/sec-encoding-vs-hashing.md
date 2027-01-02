---
app: md2image
version: 1
title: Encoding vs Encryption vs Hashing
sizes: story, instagram
theme: light
accent: "#1f7a93"
background: plain
font: narrow
---

# Encoding vs Encryption vs **Hashing**

@use title
@label Security

Never confuse Base64, AES, and Argon2id in reviews

## Step by step

@use steps
@background dots

1. Base64 != safe: Anyone decodes it in one second
2. Encrypt PII: Use KMS-managed keys for reversible data
3. Hash secrets: Passwords & high-entropy API keys

## At a glance

@use code

```text
Encoding (Base64):   reversible, NO secret (transport)
Encryption (AES):    reversible WITH key (privacy)
Hashing (Argon2id):  one-way only (passwords)
```

## Quick check

@use checklist
@background dots

- [x] Base64 != safe checked
- [ ] Encrypt PII checked
- [ ] Hash secrets checked

## Keep it **simple**

@use punch

```caption
One classic diagram clarifying reversible encoding, keyed encryption, and one-way hashing.

Never confuse Base64, AES, and Argon2id in reviews

#encodingvsencryptionvshashing
```
