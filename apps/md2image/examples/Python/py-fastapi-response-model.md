---
app: md2image
version: 1
title: Never Leak Password Hashes in FastAPI
sizes: carousel, blog
theme: light
accent: "#4c25a2"
background: dots
font: clean
---

# Never Leak Password Hashes in **FastAPI**

@use title
@label Python

Always filter outputs through explicit Pydantic response models

## Copy-paste pattern

@use code
@background plain

```python
@app.get("/users/{id}", response_model=UserOut)
def get_user(id: str): return db_user
```

## Three things to remember

@use cards

- :refresh-cw: Zero accidental leak: Drops password_hash automatically
- :eye: OpenAPI truth: Docs mirror exact returned JSON
- :tag: Type checked: FastAPI validates output at runtime

## Before you ship

@use checklist
@background plain

- [x] Zero accidental leak checked
- [ ] OpenAPI truth checked
- [ ] Type checked checked

## Save this **Python** note

@use title
@background field

Always filter outputs through explicit Pydantic response models

@button Bookmark for later

```caption
Define separate UserIn, UserOut, and DB schemas so internal fields never escape API JSON.

Always filter outputs through explicit Pydantic response models

#fastapiresponsemodel #pydantic
```
