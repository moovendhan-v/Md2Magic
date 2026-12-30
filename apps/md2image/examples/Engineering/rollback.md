---
app: md2image
version: 1
title: Roll back a checkout release
sizes: slide, square
theme: dark
accent: "#fc9763"
background: glow
font: narrow
---

# Roll back **checkout**

@use checklist
@label Incident response · Failed payments

- [ ] Pause rollout and compare errors by version.
- [ ] Confirm the previous build supports current data.
- [ ] Route traffic back to that healthy build.
- [ ] Verify a test purchase and its receipt.
- [ ] Watch payment errors return to baseline.

```caption
Use this card when failures rise on the new checkout build. If the previous build cannot read current data, stop and escalate to the incident lead. Reconcile pending payments before retrying any charge.
```
