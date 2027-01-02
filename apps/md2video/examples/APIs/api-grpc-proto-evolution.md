---
app: md2video
version: 1
title: Evolve Protobuf Safely Without Breaks
format: wide
theme: light
accent: "#c21960"
transition: dip
voice: bm_george
music: none
---

# Evolve Protobuf Safely Without Breaks

@use title

Never reuse deleted field numbers in .proto files

@say Mark retired fields reserved so older and newer binaries never misread wire bytes.

## Key points to watch

@use cards

- :layers: Numbers are identity: Never renumber existing fields
- :gauge: Mark reserved: Stops future teammates reusing tags
- :clock: Add optional: Safe forward and backward evolution

@say Numbers are identity, Never renumber existing fields
@say Mark reserved, Stops future teammates reusing tags
@say Add optional, Safe forward and backward evolution

## Practical example

@use code

```protobuf
message User {
  reserved 3;
  reserved "legacy_name";
  string id = 1;
  string display_name = 2;
}
```

@say Never reuse deleted field numbers in .proto files

## Rollout checklist

@use checklist

- [x] Numbers are identity verified in staging
- [ ] Mark reserved verified in staging
- [ ] Add optional verified in staging

@say Confirm numbers are identity and mark reserved before shipping.
