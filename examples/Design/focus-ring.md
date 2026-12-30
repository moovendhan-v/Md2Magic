---
app: md2image
version: 1
title: Make focus visible
sizes: blog, linkedin
theme: dark
accent: "#67e8f9"
background: grid
font: mono
---

# Make **focus** visible

@use code
@label CSS · Keyboard navigation

Try pressing Tab on a white page.

```css buttons.css
button:focus-visible {
  outline: 3px solid #4338ca;
  outline-offset: 4px;
}
```

```caption
Put your mouse aside and tab through the page. Can you spot the focused button at every step? Check the outline against each background you use.
```
