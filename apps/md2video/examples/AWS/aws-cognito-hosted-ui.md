---
app: md2video
version: 1
title: AWS Cognito User Pool Security
format: square
theme: dark
accent: "#31e39c"
transition: slide
voice: af_heart
music: none
---

# AWS Cognito User Pool Security

@use title

Configure MFA, password rules, and token lifetimes

@say Set safe defaults on Amazon Cognito user pools with SRP auth, optional MFA, and short access tokens.

## Practical example

@use code

```hcl
password_policy {
  minimum_length    = 12
  require_lowercase = true
  require_numbers   = true
}
```

@say Configure MFA, password rules, and token lifetimes

## Step by step

@use steps

1. Short access JWT: Baseline current behavior first.
2. App client: Make the smallest safe change.
3. MFA: Monitor after rollout.

@say Start by checking short access jwt.
@say Apply app client carefully.
@say Finish with mfa and watch metrics.

## Remember this

@use cards

- :server: Short access JWT: Keep at 15-60 minutes
- :network: App client: Disable secret for public SPAs + PKCE
- :save: MFA: Enforce TOTP for admin groups

@say Short access JWT, Keep at 15-60 minutes
@say App client, Disable secret for public SPAs + PKCE
@say MFA, Enforce TOTP for admin groups
