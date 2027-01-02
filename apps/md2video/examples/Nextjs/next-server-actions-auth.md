---
app: md2video
version: 1
title: Always Authorize Inside Server Actions
format: tall
theme: light
accent: "#936b15"
transition: fade
voice: bf_emma
music: none
---

# Always Authorize Inside Server Actions

@use title

Never assume Server Actions are private internal endpoints

@say Server Actions are public HTTP POST endpoints — validate input and verify user auth inside every one.

## Why it matters

@use cards

- :network: Public endpoint: Anyone can invoke action directly
- :save: Validate args: Parse with Zod before touching DB
- :file-text: Revalidate after: Call revalidatePath or revalidateTag

@say Public endpoint, Anyone can invoke action directly
@say Validate args, Parse with Zod before touching DB
@say Revalidate after, Call revalidatePath or revalidateTag

## Quick snippet

@use code

```ts
"use server";
export async function deletePost(id: string) {
  const user = await requireUser();
  await db.posts.deleteMany({ where: { id, userId: user.id } });
}
```

@say Server Actions are public HTTP POST endpoints — validate input and verify user auth inside every one.

## The takeaway

@use words

Never assume Server Actions are private internal endpoints

@say Keep always authorize inside server actions simple, repeatable, and verified in CI.
