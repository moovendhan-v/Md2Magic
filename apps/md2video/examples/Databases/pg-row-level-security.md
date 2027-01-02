---
app: md2video
version: 1
title: Isolate Tenants with Postgres RLS
format: tall
theme: dark
accent: "#b4ec27"
transition: zoom
voice: af_heart
music: none
---

# Isolate Tenants with Postgres RLS

@use title

Enforce multi-tenant boundaries right inside SQL

@say Use Row-Level Security policies as a safety net so missing WHERE tenant_id clauses never leak data.

## Why it matters

@use cards

- :server: Defense in depth: Stops accidental cross-tenant bugs
- :network: Set local: Use SET LOCAL inside each transaction
- :save: Index tenant_id: Keep policy filter cheap

@say Defense in depth, Stops accidental cross-tenant bugs
@say Set local, Use SET LOCAL inside each transaction
@say Index tenant_id, Keep policy filter cheap

## Quick snippet

@use code

```sql
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_iso ON invoices
  USING (tenant_id = current_setting('app.tenant_id')::uuid);
```

@say Use Row-Level Security policies as a safety net so missing WHERE tenant_id clauses never leak data.

## The takeaway

@use words

Enforce multi-tenant boundaries right inside SQL

@say Keep isolate tenants with postgres rls simple, repeatable, and verified in CI.
