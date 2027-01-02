---
app: md2image
version: 1
title: Treat `as unknown as T` as a Code Smell
sizes: square, linkedin
theme: light
accent: "#bc2025"
background: grid
font: clean
---

# Treat `as unknown as T` as a Code **Smell**

@use title
@label TypeScript

Replace blind double casts with runtime schema checks

## Step by step

@use steps
@background plain

1. Spot fast: Flag double casts during PR review
2. Catch API drift: Runtime checks fail loudly on changes
3. Test boundary: Valid only in rare low-level shims

## At a glance

@use code

```text
Avoid: const data = raw as unknown as User;
Fix:   const data = UserSchema.parse(raw);
```

## Quick check

@use checklist
@background plain

- [x] Spot fast checked
- [ ] Catch API drift checked
- [ ] Test boundary checked

## Keep it **simple**

@use punch

```caption
Every `as unknown as` bypasses TypeScript safety — document why or parse with Zod instead.

Replace blind double casts with runtime schema checks

#asunknownas #typescriptsmell
```
