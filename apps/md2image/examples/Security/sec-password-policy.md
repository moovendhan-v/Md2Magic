---
app: md2image
version: 1
title: Modern Password Rules (NIST 800-63B)
sizes: github, blog
theme: light
accent: "#1c8d2b"
background: glow
font: clean
---

# Modern Password Rules (NIST **800-63B)**

@use title
@label Security

Ditch arbitrary symbol churn; reward length and breach checks

## Key takeaways

@use cards
@background plain

- :tag: Paste friendly: Never disable Ctrl+V on password inputs
- :database: Check k-anon: Verify HIBP prefix without sending password
- :server: Add MFA: Strongest jump in account takeover protection

## Quick reference

@use code

```text
Do:    min 12 chars, allow paste, check breached list, MFA
Avoid: forced 90-day rotation, max 16 chars, silly rules
```

## Action checklist

@use checklist
@background plain

- [x] Paste friendly checked
- [ ] Check k-anon checked
- [ ] Add MFA checked

## Save this **Security** note

@use title
@background field

Ditch arbitrary symbol churn; reward length and breach checks

@button Bookmark for later

```caption
Require long passphrases, allow password managers, and block known-leaked passwords.

Ditch arbitrary symbol churn; reward length and breach checks

#nist80063b #passwordpolicy #ux
```
