---
app: md2image
version: 1
title: Encrypt Kubernetes Secrets at Rest
sizes: carousel
theme: dark
accent: "#7716df"
background: dots
font: bold
---

# Encrypt Kubernetes Secrets at **Rest**

@use title
@label Kubernetes

Stop raw Base64 secrets sitting readable inside etcd

## Key takeaways

@use cards
@background plain

- :file-text: External Secrets: Even better — fetch straight from vault
- :activity: Never commit: Keep Secret YAML out of plain Git
- :check: Rotate regularly: Re-encrypt etcd on key updates

## Quick reference

@use code

```text
Base64 is encoding, NOT encryption!
Enable KMS envelope encryption on kube-apiserver etcd
```

## Action checklist

@use checklist
@background plain

- [x] External Secrets checked
- [ ] Never commit checked
- [ ] Rotate regularly checked

## Save this **Kubernetes** note

@use title
@background field

Stop raw Base64 secrets sitting readable inside etcd

@button Bookmark for later

```caption
Enable EncryptionConfiguration backed by AWS KMS so etcd backups never expose plaintext credentials.

Stop raw Base64 secrets sitting readable inside etcd

#kubernetesetcdencryption #base64secret
```
