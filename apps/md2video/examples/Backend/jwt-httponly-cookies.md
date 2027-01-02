---
app: md2video
version: 1
title: Secure JWT auth with HTTP-only cookies
format: wide
theme: light
accent: "#0f766e"
transition: wipe
voice: bf_emma
music: none
---

# JWT auth in HTTP-only cookies

@use title

Keep session tokens out of browser JavaScript

@say Storing JSON Web Tokens in localStorage makes them easy for any injected script to steal. HTTP-only cookies close that door.

## localStorage vs cookie

@use versus

### localStorage token

- Readable by any XSS script
- Sent manually in headers
- Easy to leak via third-party code

### HTTP-only cookie

- Hidden from document.cookie
- Sent automatically by browser
- Scoped with SameSite and Secure

@say Any cross-site scripting bug can read localStorage in one line of code.
@say An HTTP-only cookie cannot be touched by JavaScript, and Secure ensures it travels only over HTTPS.

## Trace the sign-in flow

@use diagram

```md2arch
diagram sequence
direction right

web "Browser" [icon: browser]
api "Auth API" [icon: nodejs]

1. web -> api : POST /login with credentials
2. api -> web : Set-Cookie HttpOnly Secure
3. web -> api : GET /me sends cookie
```

@say The browser posts credentials over HTTPS.
@step 1: The API verifies the password and signs a short-lived token.
@step 2: It responds with Set-Cookie using HttpOnly, Secure, and SameSite flags.
@step 3: Every future request carries the cookie automatically with no manual header code.

## Set safe cookie flags

@use code

```ts login.ts
res.cookie("access_token", token, {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/",
  maxAge: 15 * 60 * 1000,
});
```

@say Set httpOnly and secure to true in production.
@say Use SameSite lax to block most cross-site request forgery, and keep the lifetime short such as fifteen minutes.

## Pair with smart defaults

@use cards

- :clock: Short expiry: Rotate with a separate refresh token
- :refresh-cw: CSRF check: Validate Origin on state-changing routes
- :circle-check: Logout route: Clear the cookie and revoke refresh state

@say Keep access tokens short-lived so stolen sessions expire quickly.
@say Always verify the Origin header on POST requests, and clear cookies cleanly during logout.

## Ship checklist

@use checklist

- [x] HttpOnly and Secure enabled
- [x] SameSite set to lax or strict
- [ ] CORS allows exact origin with credentials
- [ ] Refresh tokens stored hashed and revocable

@say Configure CORS with an explicit origin rather than a wildcard when sending credentials.
@say Store refresh token hashes in your database so you can revoke any session immediately.
