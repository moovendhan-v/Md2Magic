---
app: md2video
version: 1
title: Lock JWT Verification Algorithms
format: wide
theme: light
accent: "#a921c4"
transition: dip
voice: bf_emma
music: none
---

# Lock JWT Verification Algorithms

@use title

Reject algorithm confusion and missing issuer claims

@say Always pass explicit algorithms, issuer, and audience options when verifying JSON Web Tokens.

## Key points to watch

@use cards

- :eye: Never decode(): jwt.decode skips signature checks
- :tag: Pin algorithm: Stops HS256/RS256 confusion
- :database: Short TTL: Pair short expiry with refresh rotation

@say Never decode(), jwt.decode skips signature checks
@say Pin algorithm, Stops HS256/RS256 confusion
@say Short TTL, Pair short expiry with refresh rotation

## Practical example

@use code

```ts
jwt.verify(token, publicKey, {
  algorithms: ["RS256"],
  issuer: "https://auth.example.com",
  audience: "https://api.example.com",
});
```

@say Reject algorithm confusion and missing issuer claims

## Rollout checklist

@use checklist

- [x] Never decode() verified in staging
- [ ] Pin algorithm verified in staging
- [ ] Short TTL verified in staging

@say Confirm never decode() and pin algorithm before shipping.
