---
app: md2video
version: 1
title: GitHub Actions to AWS with OIDC
format: wide
theme: dark
accent: "#ff9900"
transition: slide
voice: am_michael
music: none
---

# Keyless AWS deploys with OIDC

@use title

Stop storing static AWS keys in GitHub Secrets

@say Static AWS access keys never expire until someone rotates them. OpenID Connect lets GitHub Actions request short-lived credentials for every run.

## Keys vs temporary tokens

@use versus

### Static access keys

- Live until manually rotated
- Shared across branches
- Hard to trace one job

### OIDC role assumption

- Expire within an hour
- Scoped to one repo and branch
- Logged per workflow run

@say Long-lived keys stay valid if leaked and often get shared across pipelines.
@say With OIDC, AWS verifies GitHub's signed token and issues credentials only for that workflow run.

## How the trust handshake works

@use diagram

```md2arch
diagram sequence
direction right

gh "GitHub Actions" [icon: githubactions]
sts "AWS STS" [icon: aws-iam]
aws "AWS Resources" [icon: aws-s3]

1. gh -> sts : Signed OIDC token
2. sts -> gh : Temporary credentials
3. gh -> aws : Deploy with role
```

@say First, the workflow asks GitHub for a short-lived signed token.
@step 1: It sends that token to AWS Security Token Service.
@step 2: STS checks the trust policy and returns temporary credentials.
@step 3: Now the job deploys using only the role's permissions.

## Configure the workflow

@use code

```yaml deploy.yml
permissions:
  id-token: write
  contents: read

steps:
  - uses: aws-actions/configure-aws-credentials@v4
    with:
      role-to-assume: arn:aws:iam::123456789012:role/ci-deploy
      aws-region: us-east-1
```

@say Grant id-token write permission so the job can request a token.
@say Pass your IAM role ARN and region. No access key or secret key is stored anywhere.

## Lock down the trust policy

@use steps

1. Register token.actions.githubusercontent.com as an IAM provider.
2. Restrict the sub claim to your org, repo, and branch.
3. Attach least-privilege permissions for that deploy target.

@say Add GitHub as an identity provider in IAM once per account.
@say Scope the condition claim tightly to the exact repository and branch or environment.
@say Keep the role policy minimal so a compromised build cannot touch unrelated resources.

## Before removing old keys

@use checklist

- [x] Trust policy restricts org, repo, and branch
- [ ] Workflow deploys cleanly via AssumeRoleWithWebIdentity
- [ ] CloudTrail confirms the assumed role session
- [ ] Static IAM access key deactivated and deleted

@say Verify the new pipeline runs green and confirm the role session appears in CloudTrail.
@say Once every workflow uses OIDC, deactivate and delete the old static keys.
