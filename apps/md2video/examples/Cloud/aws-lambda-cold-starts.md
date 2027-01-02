---
app: md2video
version: 1
title: Cut AWS Lambda cold starts
format: wide
theme: dark
accent: "#f59e0b"
transition: slide
voice: am_michael
music: none
---

# Cut AWS Lambda cold starts

@use title

Keep heavy setup out of your request handler

@say Every cold start initializes the runtime, downloads your code, and runs top-level imports before answering a single request.

## Move clients to module scope

@use diff

```diff handler.ts
+import { S3Client } from "@aws-sdk/client-s3"
+const s3 = new S3Client({})
+
 export async function handler(event) {
-  const s3 = new S3Client({})
   return s3.send(getObject(event.key))
 }
```

@say Creating SDK clients inside the handler wastes time on every request.
@say Initializing them once at module scope reuses the connection pool across warm invocations.

## Biggest cold start levers

@use cards

- :layers: Small bundles: Import only the SDK sub-package you use
- :gauge: arm64 runtime: Often faster and cheaper than x86_64
- :refresh-cw: Provisioned concurrency: Keep critical routes pre-warmed
- :clock: SnapStart: Snapshot initialized state for Java and supported runtimes

@say Tree-shake your dependencies so Lambda downloads less code on startup.
@say Consider Graviton arm64, and reserve provisioned concurrency only for latency-sensitive endpoints.

## Follow the Lambda lifecycle

@use steps

1. Init: Download artifact and run module-level code.
2. Invoke: Execute handler with the incoming event.
3. Freeze: Keep execution environment warm for reuse.

@say Init happens only when Lambda scales up a new execution environment.
@say Every warm invocation skips straight to the handler function.

## Cold start checklist

@use checklist

- [x] SDK clients initialized outside handler
- [x] Bundle tree-shaken with esbuild
- [ ] Unused layers removed
- [ ] Init Duration tracked in CloudWatch logs

@say Check Init Duration inside CloudWatch Logs Insights before optimizing blindly.
@say Measure real traffic so you fix the functions users actually wait on.
