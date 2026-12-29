---
app: md2image
version: 1
title: Before you merge
sizes: carousel, story
theme: dark
accent: "#c026d3"
background: glow
brand: Your name
handle: "@yourname"
---

# Five questions before you **merge**

@label Code review

A short list for tired reviewers

## Can I say what it does in **one sentence**?

- :circle-check: Yes: Then the title should be that sentence
- :circle-x: No: Then it is two pull requests

## Does the test fail **without** the change?

```ts cart.test.ts
test("an empty cart costs nothing", () => {
  const cart = new Cart();

  expect(cart.total()).toBe(0);
});
```

## What happens when it goes wrong?

```md2arch
diagram flowchart
direction right

live "Release" [icon: cloud, shape: pill]
ok "Errors go up?" [shape: diamond]
back "Go back" [icon: git]
stay "Go home" [icon: check]

1. live -> ok
2. ok -> back : yes
3. ok -> stay : no
```

## Who will read this in a year?

### Hard to read

- A name such as `tmp2`
- A comment that says what
- One file for everything

### Kind to others

- A name that says it all
- A comment that says why
- One file for one thing

# Would I want to be **on call** for it?

@button Save it for your next review

```caption
Five questions that I ask before I merge.

The last one is the one that changed the most for me: would I want to be on call for this?

Which one would you add?

#codereview #softwareengineering
```
