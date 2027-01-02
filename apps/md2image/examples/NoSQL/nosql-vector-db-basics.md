---
app: md2image
version: 1
title: How Vector Similarity Search Works
sizes: carousel
theme: dark
accent: "#c92ca2"
background: dots
font: mono
---

# How Vector Similarity Search **Works**

@use title
@label NoSQL

Pick pgvector vs dedicated vector DBs realistically

## Key takeaways

@use cards
@background plain

- :file-text: Start pgvector: Keep metadata filters & ACLs in SQL
- :activity: HNSW vs IVFFlat: HNSW gives fast recall, higher RAM
- :check: Hybrid search: Combine BM25 keywords + vectors

## Quick reference

@use code

```sql
CREATE INDEX ON docs USING hnsw (embedding vector_cosine_ops);
```

## Action checklist

@use checklist
@background plain

- [x] Start pgvector checked
- [ ] HNSW vs IVFFlat checked
- [ ] Hybrid search checked

## Save this **NoSQL** note

@use title
@background field

Pick pgvector vs dedicated vector DBs realistically

@button Bookmark for later

```caption
Store embeddings beside existing Postgres data first with pgvector before adding another cluster.

Pick pgvector vs dedicated vector DBs realistically

#pgvector #hnsw #vectorsearch #rag
```
