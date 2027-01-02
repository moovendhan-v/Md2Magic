---
app: md2video
version: 1
title: ConfigMap vs Secret Handling
format: tall
theme: dark
accent: "#1eb4eb"
transition: fade
voice: af_heart
music: none
---

# ConfigMap vs Secret Handling

@use title

Keep plain config separate from sensitive credentials

@say Mount ConfigMaps for non-sensitive settings and encrypt Secrets at rest or via External Secrets.

## Why it matters

@use cards

- :save: Base64 is not encryption: Enable KMS etcd encryption
- :file-text: Immutable flag: Speeds kubelet watches on static config
- :activity: External Secrets: Sync straight from AWS Secrets Manager

@say Base64 is not encryption, Enable KMS etcd encryption
@say Immutable flag, Speeds kubelet watches on static config
@say External Secrets, Sync straight from AWS Secrets Manager

## Quick snippet

@use terminal

```console
$ kubectl create configmap api-cfg \
  --from-literal=LOG_LEVEL=info
```

@say Mount ConfigMaps for non-sensitive settings and encrypt Secrets at rest or via External Secrets.

## The takeaway

@use words

Keep plain config separate from sensitive credentials

@say Keep configmap vs secret handling simple, repeatable, and verified in CI.
