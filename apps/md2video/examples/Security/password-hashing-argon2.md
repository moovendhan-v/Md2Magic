---
app: md2video
version: 1
title: Hash passwords with Argon2id
format: wide
theme: dark
accent: "#9f1239"
transition: fade
voice: am_michael
music: none
---

# Hash passwords with Argon2id

@use title

Fast hashes make attackers' GPUs unstoppable

@say SHA-256 was designed to be blazing fast, which lets an attacker test billions of leaked password guesses per second. Passwords need a slow, memory-hard hash.

## Fast hash vs Argon2id

@use versus

### SHA-256 / MD5

- Billions of guesses per second
- Tiny memory footprint
- Built for checksums, not logins

### Argon2id

- Intentionally slow per check
- Memory-hard against GPUs
- Built-in random per-user salt

@say Argon2id resists both GPU brute forcing and side-channel attacks with a unique salt automatically stored inside the hash string.

## Hash and verify in Node.js

@use code

```ts password.ts
import argon2 from "argon2";

export const hashPassword = (plain: string) =>
  argon2.hash(plain, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
  });

export const verifyPassword = (hash: string, plain: string) =>
  argon2.verify(hash, plain);
```

@say Benchmark memoryCost and timeCost on your actual production container so logins stay snappy while brute forcing stays expensive.

## Auth checklist

@use checklist

- [x] Never store or log plaintext passwords
- [x] Never encrypt passwords with a reversible key
- [ ] Rate-limit failed login attempts
- [ ] Rehash old bcrypt hashes on next login

@say Migrate legacy hashes seamlessly by upgrading the stored hash the next time each user signs in.
