---
app: md2video
version: 1
title: Build Clean API Route Handlers
format: square
theme: dark
accent: "#752aea"
transition: cut
voice: am_michael
music: none
---

# Build Clean API Route Handlers

@use title

Validate inputs and set explicit cache headers in route.ts

@say Keep REST handlers thin: parse with Zod, call a domain service, and return proper status codes.

## Practical example

@use code

```ts
export async function POST(req: Request) {
  const body = Schema.parse(await req.json());
  return Response.json(await createItem(body), { status: 201 });
}
```

@say Validate inputs and set explicit cache headers in route.ts

## Step by step

@use steps

1. Standard Web API: Baseline current behavior first.
2. No-store private: Make the smallest safe change.
3. Auth first: Monitor after rollout.

@say Start by checking standard web api.
@say Apply no-store private carefully.
@say Finish with auth first and watch metrics.

## Remember this

@use cards

- :server: Standard Web API: Uses native Request and Response
- :network: No-store private: Set Cache-Control on user data
- :save: Auth first: Verify session before parsing large bodies

@say Standard Web API, Uses native Request and Response
@say No-store private, Set Cache-Control on user data
@say Auth first, Verify session before parsing large bodies
