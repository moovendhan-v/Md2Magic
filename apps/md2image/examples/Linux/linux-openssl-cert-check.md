---
app: md2image
version: 1
title: Inspect TLS Certificates & Chains with openssl
sizes: instagram, linkedin
theme: dark
accent: "#5c2ed1"
background: corner
font: mono
---

# Inspect TLS Certificates & Chains with **openssl**

@use title
@label Linux

Verify SAN domains, issuer, and expiry straight from terminal

## Key takeaways

@use cards
@background plain

- :network: Always SNI: Pass -servername for shared CDN hosts
- :save: Check chain: Ensure intermediate certs are served
- :file-text: Match SAN: Verify exact hostname/wildcard coverage

## Quick reference

@use terminal

```console
$ openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | openssl x509 -noout -dates -issuer
```

## Action checklist

@use checklist
@background plain

- [x] Always SNI checked
- [ ] Check chain checked
- [ ] Match SAN checked

## Save this **Linux** note

@use title
@background field

Verify SAN domains, issuer, and expiry straight from terminal

@button Bookmark for later

```caption
Debug HTTPS handshake failures and wrong certificates with one quick command.

Verify SAN domains, issuer, and expiry straight from terminal

#opensslsclient #tlsdebug #sni
```
