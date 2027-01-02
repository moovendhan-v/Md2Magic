---
app: md2video
version: 1
title: Master Pick, Omit, Partial, and Record
format: square
theme: light
accent: "#26bfc0"
transition: slide
voice: bf_emma
music: none
---

# Master Pick, Omit, Partial, and Record

@use title

Derive DTOs from domain models without copy-pasting

@say Transform existing interfaces using built-in TypeScript utility types so schemas stay synced.

## Practical example

@use code

```ts
type CreateUser = Omit<User, "id" | "createdAt">;
type PatchUser = Partial<Pick<User, "name" | "bio">>;
```

@say Derive DTOs from domain models without copy-pasting

## Step by step

@use steps

1. Less duplication: Baseline current behavior first.
2. Omit safe: Make the smallest safe change.
3. Record maps: Monitor after rollout.

@say Start by checking less duplication.
@say Apply omit safe carefully.
@say Finish with record maps and watch metrics.

## Remember this

@use cards

- :eye: Less duplication: Renaming a field updates DTOs
- :tag: Omit safe: Be careful omitting unknown future fields
- :database: Record maps: Type dynamic lookup tables cleanly

@say Less duplication, Renaming a field updates DTOs
@say Omit safe, Be careful omitting unknown future fields
@say Record maps, Type dynamic lookup tables cleanly
