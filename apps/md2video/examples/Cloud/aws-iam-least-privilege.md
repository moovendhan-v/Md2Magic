---
app: md2video
version: 1
title: Lock down wildcard IAM policies
format: wide
theme: dark
accent: "#e11d48"
transition: push
voice: bf_emma
music: none
---

# Lock down wildcard IAM policies

@use title

Shrink the blast radius before an incident happens

@say Wildcard permissions feel fast during setup, but one leaked role token exposes every bucket and table in the account.

## Broad vs least privilege

@use versus

### Overly broad policy

- Action set to s3:*
- Resource set to *
- Grants delete and admin access

### Least-privilege policy

- Only s3:GetObject and PutObject
- Scoped to one bucket prefix
- Explicit conditions where needed

@say Wildcard actions let a read-only service delete backups or change bucket policies.
@say Scoping both Action and Resource limits what any compromised task can touch.

## Tighten the JSON policy

@use diff

```diff policy.json
 {
   "Effect": "Allow",
-  "Action": "s3:*",
-  "Resource": "*"
+  "Action": ["s3:GetObject", "s3:PutObject"],
+  "Resource": "arn:aws:s3:::app-uploads/prod/*"
 }
```

@say List the exact actions your code calls and scope the ARN to the bucket prefix it owns.

## Generate policies from reality

@use steps

1. Run the service in staging with CloudTrail enabled.
2. Generate a draft policy with IAM Access Analyzer.
3. Review every action and commit the policy in Terraform.

@say CloudTrail records every AWS API call the role actually makes.
@say Let IAM Access Analyzer draft the baseline, then tighten resource ARNs before deploying.

## Audit checklist

@use checklist

- [x] No AdministratorAccess on app roles
- [x] No Resource: "*" without justification
- [ ] IAM Access Analyzer enabled per account
- [ ] Permissions reviewed on every PR

@say Review IAM diffs just as carefully as production database migrations.
