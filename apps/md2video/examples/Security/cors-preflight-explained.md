---
app: md2video
version: 1
title: Fix CORS errors without wildcards
format: square
theme: light
accent: "#0d9488"
transition: wipe
voice: bf_emma
music: none
---

# Fix CORS errors without wildcards

@use title

Understand the preflight OPTIONS request first

@say CORS is a browser safety rule, not a server bug. Adding a wildcard fixes nothing when cookies or Authorization headers are involved.

## Follow the preflight check

@use diagram

```md2arch
diagram sequence
direction right

web "app.example.com" [icon: browser]
api "api.example.com" [icon: nodejs]

1. web -> api : OPTIONS preflight
2. api -> web : Allow-Origin & Methods
3. web -> api : Actual POST request
```

@say Before sending JSON POSTs with custom headers, the browser asks permission with an OPTIONS request.
@step 1: The API responds with the exact allowed origin, methods, and headers.
@step 2: Only if those match does the browser send the real POST request.

## Configure an exact allow-list

@use code

```ts cors.ts
app.use(cors({
  origin: ["https://app.example.com"],
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
}));
```

@say List your exact frontend origins explicitly and never reflect arbitrary request origins back into the header.

## Three quick debugging checks

@use steps

1. Check if OPTIONS returned 200 or 204.
2. Confirm the missing header is in allowedHeaders.
3. Verify origin matches scheme, host, and port exactly.

@say Remember that http and https, or trailing slashes, count as different origins in CORS matching.
