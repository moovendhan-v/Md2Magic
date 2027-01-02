---
app: md2image
version: 1
title: Slice Unions Cleanly with Extract & Exclude
sizes: square, linkedin
theme: dark
accent: "#23e797"
background: paper
font: mono
---

# Slice Unions Cleanly with Extract & **Exclude**

@use title
@label TypeScript

Reuse subsets of string unions without retyping them

## Step by step

@use steps
@background plain

1. Single source: Master union drives every derivative
2. Cleaner APIs: Prevent passing POST to read-only helper
3. Zero drift: Adding HEAD updates derived types cleanly

## At a glance

@use code

```ts
type Method = "GET" | "POST" | "PUT" | "DELETE";
type SafeMethod = Extract<Method, "GET">;
type Mutating = Exclude<Method, "GET">;
```

## Quick check

@use checklist
@background plain

- [x] Single source checked
- [ ] Cleaner APIs checked
- [ ] Zero drift checked

## Keep it **simple**

@use punch

```caption
Build narrower prop or route unions directly from one master union type.

Reuse subsets of string unions without retyping them

#extractexclude #typescriptunions
```
