---
app: md2video
version: 1
title: You Might Not Need useEffect
format: tall
theme: dark
accent: "#ba2cdd"
transition: fade
voice: af_heart
music: none
---

# You Might Not Need useEffect

@use title

Compute derived state directly during render

@say Skip storing filtered lists or full names in separate state synced via useEffect.

## Why it matters

@use cards

- :save: No double render: Eliminates stale intermediate frames
- :file-text: Simpler code: Fewer state bugs to synchronize
- :activity: Use useMemo: Only if calculation is measurably expensive

@say No double render, Eliminates stale intermediate frames
@say Simpler code, Fewer state bugs to synchronize
@say Use useMemo, Only if calculation is measurably expensive

## Quick snippet

@use diff

```diff
-useEffect(() => { setFull(first + " " + last); }, [first, last]);
+const full = `${first} ${last}`;
```

@say Skip storing filtered lists or full names in separate state synced via useEffect.

## The takeaway

@use words

Compute derived state directly during render

@say Keep you might not need useeffect simple, repeatable, and verified in CI.
