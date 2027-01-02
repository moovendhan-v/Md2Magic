---
app: md2video
version: 1
title: Prevent double charges with idempotency keys
format: wide
theme: dark
accent: "#6366f1"
transition: slide
voice: am_michael
music: none
---

# Stop double charges with idempotency

@use title

Make retried payment requests safe by design

@say A customer taps Pay, their phone drops signal, and the app retries the request. Without an idempotency key, they get charged twice.

## Accept a client key

@use api

```api
POST /v1/payments
Idempotency-Key: 9b1deb4d-3b7d

{
  "amount": 2500,
  "currency": "USD"
}

201 Created
{
  "id": "pay_42",
  "status": "succeeded"
}
```

@say Have the client generate a unique key once before sending the payment request.
@say Every retry of that exact checkout sends the same Idempotency-Key header.

## Handle retries cleanly

@use diagram

```md2arch
diagram flowchart
direction right

req "POST /payments" [icon: mobile, shape: pill]
seen "Key exists?" [shape: diamond]
save "Charge & save" [icon: postgres]
reply "Return cached response" [icon: check]

1. req -> seen
2. seen -> save : no
3. seen -> reply : yes
```

@say When the request arrives, check whether the key has already been processed.
@step 1: Look up the key under a unique database constraint.
@step 2: If it is new, run the charge and store the response inside the same flow.
@step 3: If it already exists, replay the original saved response without charging again.

## Enforce uniqueness in SQL

@use code

```sql idempotency.sql
CREATE TABLE idempotency_keys (
  key TEXT PRIMARY KEY,
  request_hash TEXT NOT NULL,
  status_code INT NOT NULL,
  response_body JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

@say A primary key on the idempotency token lets the database stop concurrent duplicates safely.
@say Store a hash of the request payload so you can reject accidental key reuse with different amounts.

## Design rules that save bugs

@use steps

1. Reject key reuse when the request body hash differs.
2. Mark in-flight keys so parallel retries return 409 or wait.
3. Expire old keys after 24 to 72 hours.

@say Guard against clients accidentally reusing one key for two different orders.
@say Handle simultaneous duplicate requests before the first charge finishes, and clean up stale keys on a schedule.

## The takeaway

@use words

If a network can retry it, make it safe to repeat.

@say Idempotency turns flaky networks from billing incidents into harmless retries.
