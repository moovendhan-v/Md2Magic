---
app: md2video
version: 1
title: S3 Object Lock Ransomware Shield
format: square
theme: light
accent: "#166cbb"
transition: circle
voice: bf_emma
music: none
---

# S3 Object Lock Ransomware Shield

@use title

Make critical backups truly immutable with WORM

@say Protect database backups from accidental or malicious deletion using S3 Object Lock.

## Practical example

@use terminal

```console
$ aws s3api put-object-retention --bucket backups \
  --key db.dump --retention Mode=COMPLIANCE,RetainUntilDate=2027-02-01
```

@say Make critical backups truly immutable with WORM

## Step by step

@use steps

1. Governance mode: Baseline current behavior first.
2. Compliance mode: Make the smallest safe change.
3. Pair with MFA: Monitor after rollout.

@say Start by checking governance mode.
@say Apply compliance mode carefully.
@say Finish with pair with mfa and watch metrics.

## Remember this

@use cards

- :file-text: Governance mode: Admins with bypass can adjust
- :activity: Compliance mode: Nobody can delete before expiry
- :check: Pair with MFA: Require extra approval on policy changes

@say Governance mode, Admins with bypass can adjust
@say Compliance mode, Nobody can delete before expiry
@say Pair with MFA, Require extra approval on policy changes
