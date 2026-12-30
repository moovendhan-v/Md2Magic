---
template: boardroom
---
# Payments API guide

Send a payment with one request.

```json
{ "amount": 1200, "currency": "EUR" }
```

## Answers

| Code | Meaning |
| --- | --- |
| 201 | The payment was made |
| 402 | The card was refused |
| 409 | It was sent twice |

## Try again safely

Send the same `Idempotency-Key`, and the payment is made only once.

> [!TIP]
> Wait a little longer after each failed attempt.
