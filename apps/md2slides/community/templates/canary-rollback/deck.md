---
stable: v41
canary: v42
---
<!-- layout: center -->
^ Checkout incident drill
# Checkout failures spike on the canary
How we pulled ${canary} from rotation and checked every affected order.

---

^ Five-minute sample
## The error rate jumps on ${canary}

| Build | Attempts | Errors | Error rate |
| --- | --- | --- | --- |
| Stable ${stable} | 9,000 | 9 | 0.1% |
| Canary ${canary} | 1,000 | 40 | 4.0% |

> [!WARNING] Pause the rollout. Some requests timed out after the bank approved payment.

Note: These are example counts from the same window. Compare rates by build, then trace a failed request to see whether the payment provider already accepted it.

---

## The stable build can take over

:::cards style=outline cols=3
- database | Data | ${stable} reads orders written by ${canary}.
- lightning | Capacity | Stable instances can handle all requests.
- shield-check | Retries | Both builds reuse the same payment key.
:::

Note: Check schema changes, available capacity and the provider’s record of each payment key. If any check fails, keep the rollout paused and ask the incident lead for a safe recovery path.

---

## New traffic returns to ${stable}

:::flow style=steps
- git-branch | Route | Set the canary weight to zero.
- clock | Drain | Let active requests finish.
- chart-line-up | Confirm | Check traffic by build.
:::

Note: Keep the canary logs for diagnosis. Once the traffic change propagates, confirm that no new checkout requests reach the canary.

---

## A timeout can hide a charge

| Provider record | Order record | Next step |
| --- | --- | --- |
| Paid | Pending | Confirm the existing payment |
| Paid | Complete | Leave the order alone |
| Unknown | Pending | Hold and reconcile |

Note: Match provider and order records by payment key. A timeout alone never authorizes a second charge. Escalate unresolved cases to the payments team.

---

## The recovery checks pass

:::stats style=boxed
- 0.1% | Errors after rollback
- 1 | Charge per test order
- 0 | Unresolved attempts
:::

Note: In this drill, ten of the next ten thousand requests failed, matching the stable baseline. Verify a test receipt, then reconcile every affected attempt before closing the incident.

---

<!-- layout: statement -->
^ Incident exit criteria
# Check the orders before declaring recovery
