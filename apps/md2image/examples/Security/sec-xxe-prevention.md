---
app: md2image
version: 1
title: Disable External Entities in XML Parsers
sizes: carousel, slide
theme: light
accent: "#3dc01b"
background: grid
font: clean
---

# Disable External Entities in XML **Parsers**

@use title
@label Security

Block local file reads inside SOAP, SVG, and RSS imports

## Copy-paste pattern

@use code
@background plain

```text
Risk: <!ENTITY xxe SYSTEM "file:///etc/passwd">
Fix:  disable DTD & external entities (defusedxml in Py)
```

## Three things to remember

@use cards

- :activity: Prefer JSON: Skip XML unless partner requires it
- :check: Watch DOCX/SVG: Both formats contain XML internally
- :circle-check: Update libs: Modern parsers disable XXE by default

## Before you ship

@use checklist
@background plain

- [x] Prefer JSON checked
- [ ] Watch DOCX/SVG checked
- [ ] Update libs checked

## Save this **Security** note

@use title
@background field

Block local file reads inside SOAP, SVG, and RSS imports

@button Bookmark for later

```caption
Turn off DTD and external entity resolution whenever parsing untrusted XML uploads.

Block local file reads inside SOAP, SVG, and RSS imports

#xxe #xmlsecurity #defusedxml
```
