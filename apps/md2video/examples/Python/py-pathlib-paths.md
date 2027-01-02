---
app: md2video
version: 1
title: Replace os.path Clutter with pathlib.Path
format: wide
theme: dark
accent: "#de2154"
transition: wipe
voice: am_michael
music: none
---

# Replace os.path Clutter with pathlib.Path

@use title

Build clean, object-oriented file paths in Python

@say Use Path division operators and .read_text(encoding='utf-8') for readable cross-platform code.

## Key points to watch

@use cards

- :activity: Cross-OS clean: Works on Linux, macOS, and Windows
- :check: Rich methods: .exists(), .mkdir(parents=True), .glob()
- :circle-check: Explicit UTF-8: Never rely on OS default locale

@say Cross-OS clean, Works on Linux, macOS, and Windows
@say Rich methods, .exists(), .mkdir(parents=True), .glob()
@say Explicit UTF-8, Never rely on OS default locale

## Practical example

@use code

```python
from pathlib import Path
cfg = Path(__file__).parent / "config.toml"
```

@say Build clean, object-oriented file paths in Python

## Rollout checklist

@use checklist

- [x] Cross-OS clean verified in staging
- [ ] Rich methods verified in staging
- [ ] Explicit UTF-8 verified in staging

@say Confirm cross-os clean and rich methods before shipping.
