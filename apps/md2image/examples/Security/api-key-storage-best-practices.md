---
app: md2image
version: 1
title: Store API keys the right way
sizes: carousel
theme: dark
accent: "#4c1d95"
background: dots
font: mono
---

# Store **API keys**<br>the right way

@use title
@label API Security

Stop saving customer API keys in plaintext database rows

## Anatomy of a safe key

@use code

```text key-format.txt
sk_live_4f9b2c8e1a7d3065...
^^^^^^^
Prefix makes leaked keys easy for secret scanners to spot.
```

## Hash high-entropy keys at rest

@use code
@background plain

```ts apikey.ts
const raw = "sk_live_" + crypto.randomBytes(24).toString("hex");
const prefix = raw.slice(0, 12);
const hash = crypto.createHash("sha256").update(raw).digest("hex");
// Store { prefix, hash, scopes, expiresAt } — return raw ONCE
```

## Why SHA-256 works here

@use points

- Random 192-bit keys cannot be dictionary-guessed.
- Passwords need Argon2id; high-entropy API tokens use fast SHA-256.
- Comparing hashes with timingSafeEqual blocks timing leaks.

## API key checklist

@use checklist
@background plain

- [x] Display full key only once on creation
- [x] Add distinct prefix for secret scanning
- [ ] Support per-key scopes and expiration
- [ ] Allow instant revocation and zero-downtime rotation

## If your DB leaks, keys stay **safe**

@use title
@background field

A read-only database dump should never hand out working customer API credentials.

@button Save for your SaaS backend

```caption
Model API keys like GitHub and Stripe: recognizable prefix for secret scanners, shown exactly once, SHA-256 hashed in Postgres, scoped tightly, and revocable in one click.

#api #security #backend #saas
```
