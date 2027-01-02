---
app: md2video
version: 1
title: Extract Reusable Logic into Custom Hooks
format: wide
theme: light
accent: "#1ba18d"
transition: sheet
voice: bf_emma
music: none
---

# Extract Reusable Logic into Custom Hooks

@use title

Share fetch, debounce, or media queries cleanly

@say Group stateful behavior inside focused use* functions instead of duplicating effect boilerplate.

## Key points to watch

@use cards

- :clock: Clear contract: Name clearly starting with use
- :refresh-cw: One responsibility: Keep hooks short and testable
- :eye: Return clean: Prefer tuple or small object

@say Clear contract, Name clearly starting with use
@say One responsibility, Keep hooks short and testable
@say Return clean, Prefer tuple or small object

## Practical example

@use code

```tsx
function useDebounce<T>(value: T, ms = 250) {
  const [v, setV] = useState(value);
  useEffect(() => { const id = setTimeout(() => setV(value), ms); return () => clearTimeout(id); }, [value, ms]);
  return v;
}
```

@say Share fetch, debounce, or media queries cleanly

## Rollout checklist

@use checklist

- [x] Clear contract verified in staging
- [ ] One responsibility verified in staging
- [ ] Return clean verified in staging

@say Confirm clear contract and one responsibility before shipping.
