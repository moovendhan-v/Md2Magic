---
app: md2image
version: 1
title: Record<K, V> vs Map<K, V> Safety
sizes: linkedin, x
theme: light
accent: "#351d8b"
background: glow
font: narrow
---

# Record<K, V> vs Map<K, V> **Safety**

@use title
@label TypeScript

Remember plain Record lookups can return undefined

## Step by step

@use steps
@background plain

1. Use Map: Better for dynamic untrusted keys
2. Exhaustive keys: Record<Role, string> forces every role
3. Safe prototype: Map ignores '__proto__' completely

## At a glance

@use code

```text
Record<string, User> -> dict[k] might be undefined!
Map<string, User>    -> .get(k) always typed User | undefined
```

## Quick check

@use checklist
@background plain

- [x] Use Map checked
- [ ] Exhaustive keys checked
- [ ] Safe prototype checked

## Keep it **simple**

@use punch

```caption
Enable noUncheckedIndexedAccess or use Map.get() so missing keys never crash at runtime.

Remember plain Record lookups can return undefined

#typescriptrecordvsmap
```
