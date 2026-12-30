---
app: md2image
version: 1
title: Clean up a React listener
sizes: linkedin, blog
theme: dark
accent: "#f789bd"
background: plain
font: clean
---

# A **listener** survives unmount

@use code
@label React · Memory leak

Mount and close the panel twice. After closing, resizing should trigger zero panel callbacks.

```tsx Panel.tsx
useEffect(() => {
  const resize = () => fitPanel();

  window.addEventListener('resize', resize);
  return () => {
    window.removeEventListener('resize', resize);
  };
}, [fitPanel]);
```

```caption
The window holds a reference to each registered callback. Return a cleanup function that removes that same callback. Count calls for one resize event after each mount and unmount. Expect one while open and none while closed.
```
