---
template: technical
---
# Refund runbook

Use this when a customer was charged twice.

> [!WARNING] Do not retry by hand
> A second attempt can charge the customer again.

## Check the payment

1. Open the payment in the admin tool.
2. Compare the two charge numbers.
3. Refund only the newer one.

| Step | Who | Time |
| --- | --- | --- |
| Check | On-call | 5 min |
| Refund | Finance | 1 hour |
| Tell the customer | Support | Same day |

## Command

```bash
pay refund --charge ch_102 --reason duplicate
```

## Afterwards

Write down what happened and link the ticket.
