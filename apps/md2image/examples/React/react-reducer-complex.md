---
app: md2image
version: 1
title: Switch to useReducer When States Move Together
sizes: instagram, linkedin
theme: light
accent: "#a39419"
background: paper
font: narrow
---

# Switch to useReducer When States Move **Together**

@use title
@label React

Model multi-step wizards and async transitions cleanly

## Key takeaways

@use cards
@background plain

- :circle-check: Valid transitions: Impossible combos disappear
- :layers: Easy testing: Reducer is a plain pure JS function
- :gauge: Stable dispatch: Never changes identity across renders

## Quick reference

@use code

```tsx
dispatch({ type: "SUBMIT_ERROR", message: err.message });
```

## Action checklist

@use checklist
@background plain

- [x] Valid transitions checked
- [ ] Easy testing checked
- [ ] Stable dispatch checked

## Save this **React** note

@use title
@background field

Model multi-step wizards and async transitions cleanly

@button Bookmark for later

```caption
Replace five tangled useState flags with one predictable reducer action switch.

Model multi-step wizards and async transitions cleanly

#usereducervsusestate #react
```
