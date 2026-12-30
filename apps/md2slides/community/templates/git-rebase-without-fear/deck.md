^ Git rebase
# Tidy your commits before others read them
And how to undo it when it goes wrong

---
^ What the reviewer sees now
# Four commits, one of them useful

:::terminal git log --oneline
$ git log --oneline main..
f91c0aa fix fix
c2207de works now
88a1b3f wip
41d9e07 Add invoice export
:::

---
^ The picture
# Merge ties a knot, rebase moves the line

:::cards style=glass cols=2
- git-merge | Merge | Both lines stay, and one more commit joins them. Nothing is rewritten
- git-commit | Rebase | Your commits are made again, on top of the newest main. They get new ids
:::

---
^ Interactive
# Decide what happens to each commit

```bash git rebase -i main {1|2-3|4}
pick   41d9e07 Add invoice export
fixup  88a1b3f wip
fixup  c2207de works now
reword f91c0aa fix fix
```

Save and close the file. Git goes through it from top to bottom.

---
^ Even less work
# Say where a fix belongs while you make it

:::terminal zsh
$ git commit --fixup 41d9e07
$ git rebase -i --autosquash main
Successfully rebased and updated refs/heads/export.
:::

---
^ In a conflict
# “Ours” is not yours

| During a rebase | It means |
|---|---|
| ours | The branch you move onto, such as main |
| theirs | Your own commit that is being replayed |
| git rebase --continue | Solved, go on with the next one |
| git rebase --abort | Put everything back as it was |

---
^ The one rule
# Never rebase what others build on

:::list style=check
- My own branch, nobody else pushes to it: fine
- Push with --force-with-lease, never with --force
- main, or a branch we share: merge instead
:::

---
^ It went wrong
# The old commits are still there

:::terminal zsh
$ git reflog
7be03d1 HEAD@{0}: rebase (finish)
f91c0aa HEAD@{5}: commit: fix fix
$ git reset --hard HEAD@{5}
HEAD is now at f91c0aa fix fix
:::

> [!TIP] Git keeps them for weeks. Commit first, then try things out.
