---
app: md2video
version: 1
title: Pack & Inspect Archives with tar
format: square
theme: light
accent: "#ac8c1b"
transition: slide
voice: bm_george
music: none
---

# Pack & Inspect Archives with tar

@use title

Remember the four flags for creating and listing .tar.gz

@say Create compressed backups safely and always list contents before extracting untrusted archives.

## Practical example

@use terminal

```console
$ tar -czf backup.tar.gz ./data
$ tar -tzf backup.tar.gz | head
```

@say Remember the four flags for creating and listing .tar.gz

## Step by step

@use steps

1. c=create x=extract: Baseline current behavior first.
2. Preview first: Make the smallest safe change.
3. Exclude junk: Monitor after rollout.

@say Start by checking c=create x=extract.
@say Apply preview first carefully.
@say Finish with exclude junk and watch metrics.

## Remember this

@use cards

- :database: c=create x=extract: t=list, z=gzip, f=file
- :server: Preview first: Guard against tar-bombs missing root dir
- :network: Exclude junk: Pass --exclude=node_modules

@say c=create x=extract, t=list, z=gzip, f=file
@say Preview first, Guard against tar-bombs missing root dir
@say Exclude junk, Pass --exclude=node_modules
