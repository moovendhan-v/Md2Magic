---
app: md2video
version: 1
title: From an idea to a release
music: bright
accent: "#7c3aed"
---

# From an idea to a release

How a change gets to everybody, without anyone being afraid

@say A small change should be boring. Here is a workflow that makes it so.

## The workflow

```md2arch
diagram flowchart
direction right

idea "Idea" [icon: ai, shape: pill]
branch "Branch" [icon: git]
checks "Checks pass?" [shape: diamond]
review "Someone reads it" [icon: users]
live "Release" [icon: cloud]
watch "Healthy?" [shape: diamond]
back "Take it back" [icon: clock]
fix "Fix it" [icon: edit]

1. idea -> branch
2. branch -> checks
3. checks -> review : yes
4. review -> live
5. live -> watch
6. watch --> back : no
7. checks --> fix : no
```

@say This is the whole way of a change, from the first idea to the moment when everybody has it.
@step 1: Every idea gets its own branch, so nobody is in the way of anybody.
@step 2: The checks run by themselves, each time.
@step 7: If they fail, you find out in minutes, and not next week.
@step 3: Once they pass, someone else reads the change.
@step 4: Then it is released.
@step 6: And if something looks wrong afterwards, the last version comes back.

## What it looks like for you

```console
$ git switch -c shorter-emails
$ git commit -am "Shorter emails"
$ git push
✓ checks passed
✓ released
```

@say For you, it is three commands. The rest happens by itself.

## And then it starts again

@use cycle

- :lightbulb: Idea: Small enough for a day
- :git-pull-request: Change: Read by someone else
- :rocket: Release: Without fear
- :eye: Learn: What did it do?

@say You have an idea.
@say You change something.
@say You release it.
@say And you learn from it, which gives you the next idea.
