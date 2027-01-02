---
app: md2video
version: 1
title: Generate Typed SDKs from OpenAPI
format: tall
theme: light
accent: "#8e1a24"
transition: fade
voice: bm_george
music: none
---

# Generate Typed SDKs from OpenAPI

@use title

Eliminate hand-written fetch wrappers across clients

@say Run OpenAPI codegen in CI to keep TypeScript and Python API clients strictly in sync.

## Why it matters

@use cards

- :network: Zero drift: Compiler flags renamed backend fields
- :save: Less boilerplate: Stop rewriting request helpers
- :file-text: Ship changelog: Diff generated types on every release

@say Zero drift, Compiler flags renamed backend fields
@say Less boilerplate, Stop rewriting request helpers
@say Ship changelog, Diff generated types on every release

## Quick snippet

@use terminal

```console
$ npx openapi-typescript openapi.yaml -o src/api.d.ts
```

@say Run OpenAPI codegen in CI to keep TypeScript and Python API clients strictly in sync.

## The takeaway

@use words

Eliminate hand-written fetch wrappers across clients

@say Keep generate typed sdks from openapi simple, repeatable, and verified in CI.
