---
app: md2video
version: 1
title: On-Demand Revalidation with revalidateTag
format: wide
theme: dark
accent: "#31d8d4"
transition: dip
voice: af_heart
music: none
---

# On-Demand Revalidation with revalidateTag

@use title

Keep pages fast at the edge and fresh after every edit

@say Tag cached fetches and invalidate only affected pages when content changes in your CMS or DB.

## Key points to watch

@use cards

- :save: Instant updates: No waiting for hourly timer
- :file-text: Targeted bust: Leaves unrelated static pages cached
- :activity: Webhook friendly: Trigger from CMS publish hooks

@say Instant updates, No waiting for hourly timer
@say Targeted bust, Leaves unrelated static pages cached
@say Webhook friendly, Trigger from CMS publish hooks

## Practical example

@use code

```ts
revalidateTag("posts");
```

@say Keep pages fast at the edge and fresh after every edit

## Rollout checklist

@use checklist

- [x] Instant updates verified in staging
- [ ] Targeted bust verified in staging
- [ ] Webhook friendly verified in staging

@say Confirm instant updates and targeted bust before shipping.
