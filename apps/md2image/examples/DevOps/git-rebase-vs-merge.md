---
app: md2image
version: 1
title: Git merge vs squash vs rebase
sizes: linkedin, x
theme: dark
accent: "#7c3aed"
background: glow
font: bold
---

# Merge, squash, or **rebase**?

@use title
@label Git workflows

Pick the right strategy for clean, traceable history

## Compare the three strategies

@use compare
@background plain

| Strategy | Commit history | Best for |
| --- | --- | --- |
| Merge commit | Preserves branches | Long-lived releases |
| Squash merge | One commit per PR | Noisy feature PRs |
| Rebase merge | Linear commits | Small clean PRs |

## Keep your branch updated safely

@use terminal

```console
$ git fetch origin
$ git rebase origin/main
$ git push --force-with-lease
```

## Know when to rebase

@use versus
@background plain

### Rebase locally

- Your own feature branch
- Before opening or merging PR
- Turns WIP fixes into clean steps

### Never rebase

- Shared main branch
- Public release tags
- Branches others already pulled

## Team Git checklist

@use checklist

- [x] Use --force-with-lease instead of --force
- [x] Pick one PR merge strategy repo-wide
- [ ] Write commit messages explaining why, not what
- [ ] Protect main from direct pushes

## Keep history **readable**

@use title
@background field

Six months from now, `git log` should tell the story of why each change exists.

@button Save this Git cheat sheet

```caption
There is no single best Git strategy — only the right one for each branch. Squash keeps main tidy for noisy PRs, rebase gives linear history on clean branches, and --force-with-lease prevents overwriting a teammate's work.

#git #devops #developer #coding
```
