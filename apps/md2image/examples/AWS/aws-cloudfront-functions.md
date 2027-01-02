---
app: md2image
version: 1
title: Run Tiny Edge Logic in CloudFront Functions
sizes: carousel, blog
theme: dark
accent: "#14e166"
background: dots
font: mono
---

# Run Tiny Edge Logic in CloudFront **Functions**

@use title
@label AWS

Rewrite URLs, redirects, and headers at sub-millisecond speed

## Copy-paste pattern

@use code
@background plain

```js
function handler(event) {
  const req = event.request;
  if (req.uri.endsWith("/")) req.uri += "index.html";
  return req;
}
```

## Three things to remember

@use cards

- :file-text: Super cheap: Sub-ms execution at every POP
- :activity: No network: Reserve Lambda@Edge for origin HTTP calls
- :check: Great for: Security headers, SPA routes, apex redirects

## Before you ship

@use checklist
@background plain

- [x] Super cheap checked
- [ ] No network checked
- [ ] Great for checked

## Save this **AWS** note

@use title
@background field

Rewrite URLs, redirects, and headers at sub-millisecond speed

@button Bookmark for later

```caption
Use CloudFront Functions for lightweight request rewrites and reserve Lambda@Edge for heavy work.

Rewrite URLs, redirects, and headers at sub-millisecond speed

#cloudfrontfunctions #lambdaedge #aws
```
