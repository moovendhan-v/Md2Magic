---
app: md2video
version: 1
title: Find slow hops with OpenTelemetry
format: wide
theme: light
accent: "#4338ca"
transition: slide
voice: bf_emma
music: none
---

# Find slow hops with OpenTelemetry

@use title

See where every millisecond went across services

@say When an API call takes two seconds, each individual service may look healthy. Distributed tracing stitches every hop into one timeline.

## One trace, many spans

@use diagram

```md2arch
diagram architecture
direction right

gw "API Gateway" [icon: aws-api-gateway]
ord "Orders API" [icon: nodejs]
pay "Payments" [icon: server]
db "Postgres" [icon: postgres]

1. gw -> ord : traceId=9f2a
2. ord -> db : span SELECT 40ms
3. ord -> pay : span POST 1820ms
```

@say Every service forwards the same W3C traceparent header automatically.
@step 1: The gateway starts the root trace.
@step 2: The database span takes only forty milliseconds.
@step 3: The trace instantly points straight at the slow payment call.

## Add a custom span

@use code

```ts tracer.ts
const tracer = trace.getTracer("orders");

return tracer.startActiveSpan("apply-discount", async (span) => {
  try {
    span.setAttribute("coupon.code", code);
    return await computeDiscount(code);
  } finally {
    span.end();
  }
});
```

@say Always close spans inside a finally block so failed calls never leak unfinished traces.

## Roll out cleanly

@use steps

1. Turn on auto-instrumentation for HTTP and SQL.
2. Export via OTLP to a collector, never directly to vendors.
3. Sample fast 200 OK traces and keep all errors.

@say Sending traces through the OpenTelemetry Collector lets you change backends without touching app code.
