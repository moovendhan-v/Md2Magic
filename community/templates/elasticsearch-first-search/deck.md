^ Elasticsearch
# A search box that forgives typing
From “no results” to the right shoe

---
^ Where it starts
# LIKE can't do this

| They type | LIKE finds | They wanted |
|---|---|---|
| runing shoes | Nothing | Running shoes |
| shoes for running | Nothing | Running shoes |
| shoe | 4,000, in any order | The popular ones first |

---
^ The trick
# It looks things up like a book's index

:::cards cols=3
- article | The texts | 1: red running shoe. 2: red shirt
- scissors | The words | red, running, shoe, shirt
- book-bookmark | The index | red: 1 and 2. shoe: 1
:::

The work is done when you save, so the search itself is quick.

---
^ The first decision
# text or keyword?

| | text | keyword |
|---|---|---|
| Is cut into words | Yes | No, stays whole |
| Good for | Names, descriptions | Brand, status, SKU |
| Search box | Yes | No |
| Filter, sort, count | No | Yes |

---
^ Say it before the first document
# Write the mapping yourself

```json PUT /products-v1 {3|4|5}
{ "mappings": { "dynamic": "strict",
  "properties": {
    "name":  { "type": "text", "analyzer": "english" },
    "brand": { "type": "keyword" },
    "price": { "type": "scaled_float", "scaling_factor": 100 }
} } }
```

With “strict”, a wrong field is an error, not a surprise.

---
^ One question for the shop
# must ranks, filter only sorts out

```json GET /products/_search {2-4|5-6}
{ "query": { "bool": {
  "must": { "multi_match": {
    "query": "runing shoes", "fuzziness": "AUTO",
    "fields": ["name^3", "description"] } },
  "filter": [ { "term": { "brand": "Peak" } },
              { "range": { "price": { "lte": 120 } } } ]
} } }
```

---
^ A field must change
# Build the new one beside the old one

:::flow style=steps
- plus | products-v2 | With the new mapping
- copy | _reindex | Copies everything
- swap | Alias | products now means v2
- trash | products-v1 | Delete it next week
:::

The app only ever knows the alias, so nobody notices.

---
^ Keep in mind
# It is a copy, not the truth

:::list style=check
- The database stays the source, the index can be rebuilt any time
- New documents show up after about a second
- Send changes through a queue, so that none is lost
- Collect searches without results. They are your to-do list
:::
