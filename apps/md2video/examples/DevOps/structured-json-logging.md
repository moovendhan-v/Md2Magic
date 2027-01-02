---
app: md2video
version: 1
title: Stop grepping raw console.log lines
format: wide
theme: dark
accent: "#06b6d4"
transition: wipe
voice: am_michael
music: none
---

# Stop grepping raw console.log lines

@use title

Emit structured JSON logs you can actually filter

@say Plain string logs look fine in development, but searching ten thousand concatenated lines during an outage wastes precious minutes.

## Unstructured vs JSON log

@use diff

```diff logger.ts
-console.log("order failed " + orderId + " err=" + err.message);
+logger.error({
+  event: "order_payment_failed",
+  orderId,
+  requestId: req.id,
+  durationMs: elapsed,
+  errorCode: err.code,
+}, "Payment charge failed");
```

@say Machine-readable fields let CloudWatch, Datadog, or Loki filter by orderId or errorCode instantly.

## Fields every log should carry

@use cards

- :tag: requestId: Tie every log line from one request together
- :clock: durationMs: Spot slow paths without separate queries
- :circle-x: Redacted secrets: Never log tokens, cookies, or passwords

@say Propagate a single request ID from the ingress header through every downstream log line.

## Logging checklist

@use checklist

- [x] One JSON object per line to stdout
- [x] Consistent level names (info, warn, error)
- [ ] Sensitive headers and PII redacted automatically
- [ ] Debug logs disabled by default in prod

@say Log events that help answer questions during an incident, not noisy per-loop spam.
