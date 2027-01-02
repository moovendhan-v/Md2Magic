---
app: md2image
version: 1
title: Five OWASP checks before deploy
sizes: carousel
theme: dark
accent: "#dc2626"
background: glow
font: bold
---

# Five **OWASP checks**<br>before every deploy

@use title
@label App security

Quick security gates every backend developer can run

## Start with the top risks

@use cards
@background plain

- :lock: Broken access control: Verify ownership on every route
- :database: Injection: Parameterize SQL and shell calls
- :eye: Security misconfig: Disable debug mode and wildcards
- :server: Outdated deps: Scan lockfiles in CI

## Enforce ownership, not just login

@use code

```ts invoices.ts
app.get("/invoices/:id", requireAuth, async (req, res) => {
  const invoice = await db.invoices.findFirst({
    where: {
      id: req.params.id,
      orgId: req.user.orgId,
    },
  });
  if (!invoice) return res.sendStatus(404);
  res.json(invoice);
});
```

## Tighten response headers

@use code
@background plain

```diff headers.ts
-res.setHeader("Access-Control-Allow-Origin", "*");
+res.setHeader("Access-Control-Allow-Origin", APP_ORIGIN);
+res.setHeader("X-Content-Type-Options", "nosniff");
+res.setHeader("Strict-Transport-Security", "max-age=31536000");
```

## Pre-deploy security checklist

@use checklist

- [x] Every private route checks user and org ownership
- [x] Secrets loaded from env or vault, never committed
- [ ] Dependency audit passes with zero critical CVEs
- [ ] Rate limits enabled on login and reset endpoints

## Make security **automatic**

@use title
@background field

Add one check to CI today so vulnerabilities never reach production.

@button Save this checklist

```caption
Most production breaches come from basics: missing ownership checks, leaky CORS headers, or unpatched packages. Run these five OWASP checks before every deploy.

Which check does your team automate first?

#appsec #owasp #backend #cybersecurity
```
