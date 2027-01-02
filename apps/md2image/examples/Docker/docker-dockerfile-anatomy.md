---
app: md2image
version: 1
title: Dockerfile Instructions at a Glance
sizes: story, instagram
theme: light
accent: "#1d758b"
background: glow
font: narrow
---

# Dockerfile Instructions at a **Glance**

@use title
@label Docker

Know FROM, WORKDIR, COPY, RUN, ENV, EXPOSE, USER, CMD

## Step by step

@use steps
@background plain

1. EXPOSE note: Documents port; does not publish it
2. WORKDIR clean: Replaces cd chains in RUN steps
3. Exec CMD: Use JSON array for clean signal delivery

## At a glance

@use code

```text
FROM    base image       ENV    runtime env
WORKDIR active folder    EXPOSE doc port
COPY    add files        USER   non-root UID
RUN     build step       CMD    default start
```

## Quick check

@use checklist
@background plain

- [x] EXPOSE note checked
- [ ] WORKDIR clean checked
- [ ] Exec CMD checked

## Keep it **simple**

@use punch

```caption
One clear reference of the eight core Dockerfile commands and what each actually does.

Know FROM, WORKDIR, COPY, RUN, ENV, EXPOSE, USER, CMD

#dockerfilecheatsheet #instructions
```
