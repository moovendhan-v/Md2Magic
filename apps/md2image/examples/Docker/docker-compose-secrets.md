---
app: md2image
version: 1
title: Use Compose secrets for Local Passwords
sizes: carousel
theme: light
accent: "#a9144d"
background: paper
font: clean
---

# Use Compose secrets for Local **Passwords**

@use title
@label Docker

Mount sensitive dev creds as files instead of env dumps

## Key takeaways

@use cards
@background plain

- :circle-check: Not in docker inspect: Cleaner than plain ENV vars
- :layers: Read at /run/secrets: Matches Swarm and K8s mounts
- :gauge: Gitignore folder: Never commit local secret files

## Quick reference

@use code

```yaml
secrets:
  db_pass:
    file: ./secrets/db_pass.txt
```

## Action checklist

@use checklist
@background plain

- [x] Not in docker inspect checked
- [ ] Read at /run/secrets checked
- [ ] Gitignore folder checked

## Save this **Docker** note

@use title
@background field

Mount sensitive dev creds as files instead of env dumps

@button Bookmark for later

```caption
Use Docker Compose secrets to mimic production file-mounted credentials cleanly.

Mount sensitive dev creds as files instead of env dumps

#dockercomposesecrets #runsecrets
```
