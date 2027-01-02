---
app: md2video
version: 1
title: KMS Envelope Encryption
format: square
theme: dark
accent: "#3caeec"
transition: slide
voice: am_michael
music: none
---

# KMS Envelope Encryption

@use title

Encrypt large files without KMS size limits

@say Use KMS-generated data keys to encrypt payloads locally while keeping master keys protected.

## Practical example

@use code

```ts
const { Plaintext, CiphertextBlob } =
  await kms.send(new GenerateDataKeyCommand({ KeyId }));
```

@say Encrypt large files without KMS size limits

## Step by step

@use steps

1. 4KB limit: Baseline current behavior first.
2. Data key: Make the smallest safe change.
3. Store both: Monitor after rollout.

@say Start by checking 4kb limit.
@say Apply data key carefully.
@say Finish with store both and watch metrics.

## Remember this

@use cards

- :refresh-cw: 4KB limit: KMS encrypts small keys directly
- :eye: Data key: Encrypts large files with AES-256
- :tag: Store both: Save encrypted data key beside payload

@say 4KB limit, KMS encrypts small keys directly
@say Data key, Encrypts large files with AES-256
@say Store both, Save encrypted data key beside payload
