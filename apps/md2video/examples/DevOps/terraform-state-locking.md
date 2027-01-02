---
app: md2video
version: 1
title: Terraform state locking explained
format: wide
theme: dark
accent: "#7b42bc"
transition: fade
voice: bf_emma
music: none
---

# Stop Terraform state collisions

@use title

Why two simultaneous applies corrupt infrastructure

@say Terraform stores what exists in a single state file. If two engineers run apply at the same moment without a lock, one overwrites the other and infrastructure drifts.

## What goes wrong in CI

@use chat

- Dev A: Starting terraform apply for staging.
- Dev B: Pushing a hotfix — apply kicked off too!
- CI Bot: Both jobs wrote state. Resources orphaned.

@say Engineer A starts an apply right as Engineer B merges a hotfix.
@say Without a lock, both jobs read the old state, create conflicting resources, and overwrite each other's output.

## Add a remote lock backend

@use diagram

```md2arch
diagram architecture
direction right

ci "CI Runner" [icon: githubactions]
lock "DynamoDB Lock" [icon: aws-dynamodb]
s3 "S3 State Bucket" [icon: aws-s3]

1. ci -> lock : Acquire lock
2. ci -> s3 : Read and write state
3. ci --> lock : Release lock
```

@say A remote backend separates storing state from coordinating who can write it.
@step 1: Terraform acquires an exclusive lock in DynamoDB before changing anything.
@step 2: Only the lock holder reads and updates the encrypted S3 state file.
@step 3: Once apply finishes, Terraform releases the lock for the next run.

## Configure the S3 backend

@use code

```hcl backend.tf
terraform {
  backend "s3" {
    bucket         = "acme-tfstate-prod"
    key            = "app/terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true
    dynamodb_table = "terraform-locks"
  }
}
```

@say Enable encryption on the S3 bucket and turn on versioning so you can recover old snapshots.
@say Point dynamodb_table to a table with LockID as its string partition key.

## Keep teams moving safely

@use steps

1. Enable S3 versioning on the state bucket.
2. Deny direct local applies against production.
3. Run plan on PRs and apply on main only.

@say Versioning lets you inspect and restore previous state files if an apply stops halfway.
@say Channel all production applies through CI with concurrency control turned on.

## Readiness checklist

@use checklist

- [x] S3 bucket encryption and versioning enabled
- [x] Public access blocked on state bucket
- [ ] DynamoDB table created with LockID key
- [ ] CI serializes runs per workspace

@say Verify public access is completely blocked and serialize your CI jobs per environment.
@say One small lock table prevents hours of manual state repair.
