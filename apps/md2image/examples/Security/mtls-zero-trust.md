---
app: md2image
version: 1
title: Mutual TLS (mTLS) for zero trust
sizes: carousel
theme: dark
accent: "#0f7090"
background: grid
font: clean
---

# **Mutual TLS (mTLS)**<br>for zero trust

@use title
@label Security

Regular TLS checks the server. mTLS checks both sides.

## Standard TLS vs mTLS

@use compare
@background plain

| Feature | TLS | mTLS |
| --- | --- | --- |
| Server proves identity | yes | yes |
| Client proves identity | no | yes |
| Best for | Public web | Service-to-service |

## Handshake at a glance

@use steps

1. Client connects and verifies server cert.
2. Server requests client X.509 certificate.
3. Server verifies client against trusted CA.
4. Both exchange encrypted traffic safely.

## Where mTLS fits best

@use cards

- :network: Internal APIs: Stop unauthenticated lateral movement
- :layers: Service meshes: Envoy/Istio automates cert rotation
- :webhook: B2B webhooks: Strong cryptographic partner identity

## Operational checks

@use checklist
@background plain

- [x] Keep client cert lifetimes short
- [x] Automate certificate issuance and renewal
- [ ] Monitor upcoming expiry dates continuously

## Verify **every hop**

@use title
@background field

Never assume traffic inside your private network is automatically trustworthy.

@button Bookmark for zero-trust prep

```caption
With mutual TLS, being inside the VPC is no longer enough to call an internal service — every caller must present a valid certificate signed by your internal CA. Automate rotation so short-lived certs stay painless.

#mtls #zerotrust #security #kubernetes
```
