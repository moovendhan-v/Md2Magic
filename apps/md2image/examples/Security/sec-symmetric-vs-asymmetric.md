---
app: md2image
version: 1
title: AES-GCM vs RSA/Ed25519 Explained
sizes: carousel, blog
theme: dark
accent: "#dbcd24"
background: corner
font: mono
---

# AES-GCM vs RSA/Ed25519 **Explained**

@use title
@label Security

Pick fast symmetric encryption vs public-key signing

## Copy-paste pattern

@use code
@background plain

```text
Symmetric (same key):   AES-256-GCM (data), HMAC-SHA256
Asymmetric (pub/priv):  Ed25519 / RS256 (JWTs, SSH, TLS)
```

## Three things to remember

@use cards

- :network: Never ECB: Always use authenticated AEAD (GCM)
- :save: Unique nonce: Never reuse an AES-GCM IV with same key
- :file-text: Use libs: Never invent custom cryptography

## Before you ship

@use checklist
@background plain

- [x] Never ECB checked
- [ ] Unique nonce checked
- [ ] Use libs checked

## Save this **Security** note

@use title
@background field

Pick fast symmetric encryption vs public-key signing

@button Bookmark for later

```caption
Use AES-256-GCM to encrypt data and Ed25519/RS256 to sign tokens or verify webhooks.

Pick fast symmetric encryption vs public-key signing

#aesgcm #ed25519 #symmetricvsasymmetric
```
