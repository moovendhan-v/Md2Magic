---
app: md2video
version: 1
title: Work on Two Branches with git worktree
format: square
theme: light
accent: "#1c8a8d"
transition: slide
voice: bf_emma
music: none
---

# Work on Two Branches with git worktree

@use title

Review urgent hotfixes without stashing your active branch

@say Check out a second branch into a sibling folder sharing the same Git history and objects.

## Practical example

@use terminal

```console
$ git worktree add ../api-hotfix main
```

@say Review urgent hotfixes without stashing your active branch

## Step by step

@use steps

1. Zero stash juggling: Baseline current behavior first.
2. Shared repo: Make the smallest safe change.
3. Clean up: Monitor after rollout.

@say Start by checking zero stash juggling.
@say Apply shared repo carefully.
@say Finish with clean up and watch metrics.

## Remember this

@use cards

- :network: Zero stash juggling: Keep dev server running untouched
- :save: Shared repo: Instant creation, tiny extra disk
- :file-text: Clean up: Remove with git worktree remove

@say Zero stash juggling, Keep dev server running untouched
@say Shared repo, Instant creation, tiny extra disk
@say Clean up, Remove with git worktree remove
