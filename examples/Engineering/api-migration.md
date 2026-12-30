---
app: md2image
version: 1
title: Rename an API field safely
sizes: linkedin
theme: light
accent: "#0f766e"
background: dots
font: bold
---

# Rename an **API field**

@use title
@label Client migration

Move a profile from full_name to display_name while older apps keep working.

## Keep the old contract

@use compare
@background plain

| Response field | /v1/me | /v2/me |
| --- | --- | --- |
| id | yes | yes |
| full_name | yes | no |
| display_name | no | yes |

## Ship the reader first

@use code

Support both response shapes before switching the client to v2.

```js profile.js
function nameOf(profile) {
  return profile.display_name
    ?? profile.full_name;
}
```

## Test both responses

@use code
@background plain

```js profile.test.js
const v1 = { full_name: 'River' };
const v2 = { display_name: 'River' };

expect(nameOf(v1)).toBe('River');
expect(nameOf(v2)).toBe('River');
```

## Move traffic **gradually**

@use steps

1. Check v1 with an unmodified client.
2. Switch a small cohort to v2.
3. Monitor missing names and response errors.
4. Keep a switch back to v1.

## When can v1 retire?

@use checklist
@background plain

- [ ] All supported clients use v2.
- [ ] Logs show no remaining v1 callers.
- [ ] The announced support window has closed.

```caption
A field rename can break an installed app that still reads the old key. Keep the v1 response stable, test both versions and use request logs to find clients that still need help moving over.
```
