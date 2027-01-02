---
app: md2image
version: 1
title: How to Undo Anything in Git Safely
sizes: instagram, linkedin
theme: dark
accent: "#df8016"
background: dots
font: bold
---

# How to Undo Anything in Git **Safely**

@use title
@label DevOps

Pick restore, reset --soft, revert, or reflog by situation

## Key takeaways

@use cards
@background plain

- :file-text: Golden rule: Revert pushed history; reset local only
- :activity: Keep edits: --soft keeps changes staged ready to edit
- :check: Safety net: Check reflog before assuming data lost

## Quick reference

@use code

```text
Unstaged edit:      git restore file.ts
Unpushed commit:    git reset --soft HEAD~1
Pushed commit:      git revert <sha> (safe!)
Lost commit/branch: git reflog
```

## Action checklist

@use checklist
@background plain

- [x] Golden rule checked
- [ ] Keep edits checked
- [ ] Safety net checked

## Save this **DevOps** note

@use title
@background field

Pick restore, reset --soft, revert, or reflog by situation

@button Bookmark for later

```caption
Never panic after a bad commit — match the exact undo command to whether you already pushed.

Pick restore, reset --soft, revert, or reflog by situation

#undogit #revertvsreset #reflog
```
