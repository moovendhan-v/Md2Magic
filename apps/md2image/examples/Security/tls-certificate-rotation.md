---
app: md2image
version: 1
title: Never let a TLS cert expire in prod
sizes: story, x
theme: light
accent: "#155e75"
background: gradient
font: bold
---

# Never let a **TLS cert**<br>expire in prod

@use title
@label SRE & Security

Manual renewals fail the exact weekend nobody watches

## Automate from day one

@use cards

- :cloud: Cloud LB: Use AWS ACM for hands-free renewal
- :layers: Kubernetes: Run cert-manager with Let's Encrypt
- :clock: Renew early: Trigger renewal at 30 days remaining

## Check expiry right now

@use terminal
@background plain

```console
$ echo | openssl s_client -connect example.com:443 2>/dev/null \
  | openssl x509 -noout -dates
notBefore=Dec 01 00:00:00 2026 GMT
notAfter=Mar 01 23:59:59 2027 GMT
```

## Expiry safety checklist

@use checklist

- [x] Automate issuance and renewal via ACME or ACM
- [x] Alert at 21 days and page at 7 days left
- [ ] Verify full certificate chain after every renewal

## Treat certs as **automated code**

@use punch

Zero manual calendar reminders.

```caption
Expired TLS certificates still cause high-profile outages every year. Automate renewal with ACM or cert-manager, monitor remaining validity externally, and alert weeks before expiration.

#tls #https #sre #devops
```
