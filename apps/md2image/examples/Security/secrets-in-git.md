---
app: md2image
version: 1
title: Leaked secret in Git response
sizes: story, instagram
theme: dark
accent: "#e11d48"
background: glow
font: bold
---

# You pushed an **API key**.<br>Do this right now.

@use title
@label Incident response

Deleting the line in a new commit does NOT remove it

## First five minutes

@use steps

1. Revoke and rotate the key immediately.
2. Assume automated scanners already copied it.
3. Check provider logs for unexpected usage.
4. Purge the secret from Git history.

## Rewrite history locally

@use terminal
@background plain

```console
$ git filter-repo --replace-text replacements.txt
$ git push --force-with-lease --all
```

## What works vs what fails

@use versus

### Fails to protect

- New commit deleting the key
- Making the repo private later
- Hoping nobody saw it

### Actually fixes it

- Rotate credential immediately
- Enforce least-privilege scopes
- Block commits with secret scanning

## Prevention checklist

@use checklist
@background plain

- [x] Put .env in .gitignore before first commit
- [x] Enable GitHub secret scanning and push protection
- [ ] Run gitleaks in pre-commit or CI
- [ ] Replace static keys with OIDC roles

## Revoke the key **before**<br>touching Git history.

@use punch

```caption
Bots scrape public commits for API keys in seconds. Always rotate the leaked credential FIRST, review audit logs, then rewrite Git history and turn on push protection so it cannot happen again.

#security #git #devops #cloudsecurity
```
