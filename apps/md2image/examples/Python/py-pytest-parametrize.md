---
app: md2image
version: 1
title: Cover Ten Cases in One @pytest.mark.parametrize
sizes: carousel
theme: dark
accent: "#1f4ae0"
background: corner
font: mono
---

# Cover Ten Cases in One **@pytest.mark.parametrize**

@use title
@label Python

Eliminate copy-pasted test functions across edge cases

## Key takeaways

@use cards
@background plain

- :network: Clear report: Shows exact failing parameter pair
- :save: Zero bloat: Adding a new bug case takes 1 line
- :file-text: Combine ids: Add ids= for readable CI logs

## Quick reference

@use code

```python
@pytest.mark.parametrize("raw,ok", [("a@b.com", True), ("bad", False)])
def test_email(raw, ok): assert is_valid(raw) is ok
```

## Action checklist

@use checklist
@background plain

- [x] Clear report checked
- [ ] Zero bloat checked
- [ ] Combine ids checked

## Save this **Python** note

@use title
@background field

Eliminate copy-pasted test functions across edge cases

@button Bookmark for later

```caption
Feed input/expected tables cleanly so failures name the exact broken row.

Eliminate copy-pasted test functions across edge cases

#pytestparametrize #pythontests
```
