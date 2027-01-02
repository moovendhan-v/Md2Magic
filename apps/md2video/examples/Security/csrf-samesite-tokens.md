---
app: md2video
version: 1
title: Block CSRF on cookie-based APIs
format: wide
theme: light
accent: "#b91c1c"
transition: slide
voice: bf_emma
music: none
---

# Block CSRF on cookie-based APIs

@use title

Cookies travel automatically — verify where requests start

@say Whenever your app relies on session cookies, another website can submit a hidden form to your endpoint and the browser will attach the user's cookie automatically.

## Three layers of CSRF defense

@use cards

- :circle-check: SameSite=Lax: Blocks cookies on cross-site POST requests
- :eye: Origin check: Reject state-changing requests from foreign origins
- :tag: CSRF token: Require a secret header for extra defense in depth

@say Modern browsers enforce SameSite Lax strongly, and checking Origin closes gaps for older clients.

## Validate Origin middleware

@use code

```ts csrf.ts
export function checkOrigin(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }
  const origin = req.headers.origin;
  if (origin !== process.env.APP_ORIGIN) {
    return res.sendStatus(403);
  }
  next();
}
```

@say Allow safe read methods and verify the exact Origin header on every POST, PUT, PATCH, and DELETE.

## Never mutate on GET

@use words

GET requests must never delete, pay, or change state.

@say Keep mutations strictly on POST, PUT, PATCH, or DELETE so links and prefetchers cannot trigger actions.
