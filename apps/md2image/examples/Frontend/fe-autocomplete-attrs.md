---
app: md2image
version: 1
title: Add autocomplete Attributes on Auth & Address Forms
sizes: carousel, slide
theme: light
accent: "#2c20b1"
background: gradient
font: narrow
---

# Add autocomplete Attributes on Auth & Address **Forms**

@use title
@label Frontend

Help password managers and mobile keyboards fill forms in one tap

## Copy-paste pattern

@use code
@background plain

```html
<input type="email" autocomplete="email" />
<input type="password" autocomplete="current-password" />
<input inputmode="numeric" autocomplete="one-time-code" />
```

## Three things to remember

@use cards

- :server: Higher conversion: Fewer mistyped emails on phones
- :network: SMS OTP magic: Mobile keyboards suggest code automatically
- :save: Manager friendly: Never fight 1Password or Bitwarden

## Before you ship

@use checklist
@background plain

- [x] Higher conversion checked
- [ ] SMS OTP magic checked
- [ ] Manager friendly checked

## Save this **Frontend** note

@use title
@background field

Help password managers and mobile keyboards fill forms in one tap

@button Bookmark for later

```caption
Use standard tokens like email, current-password, and one-time-code on every input.

Help password managers and mobile keyboards fill forms in one tap

#htmlautocomplete #inputmode #ux
```
