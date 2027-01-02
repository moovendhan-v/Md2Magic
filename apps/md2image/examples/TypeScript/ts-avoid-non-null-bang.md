---
app: md2image
version: 1
title: Stop Silencing Nulls with the ! Operator
sizes: carousel
theme: light
accent: "#b2154e"
background: dots
font: clean
---

# Stop Silencing Nulls with the ! **Operator**

@use title
@label TypeScript

Replace risky user!.name assertions with real guards

## Key takeaways

@use cards
@background plain

- :refresh-cw: Runtime honest: Crashes clearly with helpful context
- :eye: Strict tests: Fine strictly inside verified test setups
- :tag: ESLint guard: Enable no-non-null-assertion

## Quick reference

@use code

```diff
-const email = user!.email;
+if (!user) throw new Error("Missing user");
+const email = user.email;
```

## Action checklist

@use checklist
@background plain

- [x] Runtime honest checked
- [ ] Strict tests checked
- [ ] ESLint guard checked

## Save this **TypeScript** note

@use title
@background field

Replace risky user!.name assertions with real guards

@button Bookmark for later

```caption
The non-null assertion hides crashes from the compiler — check explicitly or narrow early.

Replace risky user!.name assertions with real guards

#nonnullassertion #typescript
```
