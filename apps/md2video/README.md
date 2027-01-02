# md2video

Write Markdown, and your browser makes the video: animated, with a voice, subtitles and music, and saved as an MP4 on your computer.

- **One file is the source.** A film is a Markdown file. Keep it in Git, compare it, change a line, and make the video again.
- **An editor.** Media, text, elements, transitions and sound on the left, the chosen scene on the right, and a timeline below. Zoom, pan, colours and things on top of the picture, all with the mouse. Each change is one line in the Markdown.
- **A library.** Diagrams, slides, databases and API calls to drag into the film, and everything that a Markdown, OpenAPI, DBML or Mermaid file of yours has already.
- **No server.** The pictures, the voice and the MP4 are all made in your browser. Your text is not sent to a server.
- **AI writes, md2video draws.** Give [the guide](docs/guide.md) to ChatGPT, Claude or any other AI with your topic, and paste in what comes back.
- **Part of a family.** Diagrams come from [md2arch](https://md2arch.cybertechmind.com), and slides from [md2slides](https://md2slides.cybertechmind.com).

md2video is new. This is its first version.

## A film

````markdown
---
app: md2video
title: How a sign-in works
---

# How a sign-in works

@say You press sign in, and a moment later you are in. So what happened?

## Two places take part

- :monitor: Browser: Shows the page
- :server: Server: Checks who you are

@say Your browser shows the page.
@say And the server checks who you are.

## Follow the request

```md2arch
diagram architecture
direction right

app "Browser" [icon: web]
api "Server" [icon: nodejs]

1. app -> api : Name and password
2. api --> app : Cookie
```

@say Let's follow one request.
@step 1: The browser sends your name and password.
@step 2: And the server answers with a cookie.
````

See [examples](examples) for the original films on sign-in, cloud architecture and workflows. [The guide](docs/guide.md) explains the file format.

## Film templates

Open **Script → Templates** and search by title, genre or format. Try `Mystery` for a puzzle or `tall` for a vertical short. Point at a scene to see it move. Choosing a film replaces the script. Undo brings it back.

Change the headings, then rewrite the `@say` lines for the narrator. Use `voice: none` to keep the subtitles without downloading a voice. The templates below use built-in animations and need no media files of your own.

Search by the problem, too. Try `intermittent CI failure` or `query latency`. With MCP, `find_film_template` returns short descriptions and theme settings. Pass one result’s `id` to `get_film_template` to read the full Markdown.

| Genre | Template | When to pick it | Format |
| --- | --- | --- | --- |
| Engineering | [Rename an API field](examples/Engineering/api-migration.md) | Migrate clients to a renamed API field while keeping the old response working during the transition. | wide |
| Engineering | [Queue large exports](examples/Engineering/design-decision.md) | Compare inline and queued file exports, explain the trade-offs and test the decision under failure. | square |
| Engineering | [Fix a flaky test](examples/Engineering/flaky-test.md) | Diagnose a flaky Playwright test, replace a fixed delay with a retrying assertion and stress-test the fix. | wide |
| Engineering | [Find a memory leak](examples/Engineering/memory-leak.md) | Trace a browser memory leak to a lingering event listener and verify that closed panels are released. | wide |
| Engineering | [Roll back a canary](examples/Engineering/rollback.md) | Walk responders through a failed canary release, safe traffic rollback and checks for recovery. | tall |
| Engineering | [Speed up a slow query](examples/Engineering/slow-query.md) | Investigate a slow PostgreSQL query and compare execution plans before and after adding a composite index. | wide |
| Backend | [Cursor vs offset pagination](examples/Backend/cursor-pagination.md) | Replace slow offset pagination with keyset cursor queries that stay fast on deep pages. | square |
| Backend | [Prevent double charges with idempotency keys](examples/Backend/idempotency-keys.md) | Prevent duplicate charges when clients retry payment requests using database-backed idempotency keys. | wide |
| Backend | [Secure JWT auth with HTTP-only cookies](examples/Backend/jwt-httponly-cookies.md) | Move JWT session tokens from localStorage into HTTP-only Secure cookies with safe CSRF defaults. | wide |
| Backend | [Cache-aside pattern with Redis](examples/Backend/redis-cache-aside.md) | Speed up hot reads with the Redis cache-aside pattern, TTL jitter, and safe fallback on failure. | wide |
| Cloud | [Shrink Docker images with multi-stage builds](examples/Cloud/docker-multi-stage.md) | Cut Docker image size dramatically with multi-stage builds and a non-root runtime user. | tall |
| Cloud | [GitHub Actions to AWS with OIDC](examples/Cloud/github-oidc-aws.md) | Deploy from GitHub Actions to AWS using short-lived OIDC role credentials instead of static access keys. | wide |
| Cloud | [Kubernetes probes explained](examples/Cloud/kubernetes-liveness-readiness.md) | Configure Kubernetes startup, readiness, and liveness probes without triggering restart storms. | square |
| DevOps | [Terraform state locking explained](examples/DevOps/terraform-state-locking.md) | Prevent concurrent Terraform applies from corrupting state using S3 versioning and DynamoDB locking. | wide |
| DevOps | [Zero-downtime database migrations](examples/DevOps/zero-downtime-migrations.md) | Change production schemas safely with the four-deploy expand and contract workflow. | wide |
| Security | [Stop SQL injection in Node.js](examples/Security/sql-injection-fix.md) | Fix SQL injection in Node.js by replacing string interpolation with parameterized $1 queries. | tall |
| Cloud | [Cut AWS Lambda cold starts](examples/Cloud/aws-lambda-cold-starts.md) | Cut AWS Lambda cold start latency by moving SDK clients outside the handler and slimming bundles. | wide |
| Cloud | [Handle failing jobs with SQS DLQs](examples/Cloud/aws-sqs-dlq-retries.md) | Isolate failing SQS jobs with a dead-letter queue and maxReceiveCount so poison messages stop blocking workers. | wide |
| Cloud | [Direct uploads with S3 presigned URLs](examples/Cloud/aws-s3-presigned-urls.md) | Upload large files directly from the browser to private Amazon S3 buckets using short-lived presigned URLs. | square |
| Cloud | [Lock down wildcard IAM policies](examples/Cloud/aws-iam-least-privilege.md) | Replace overly broad wildcard IAM policies with action- and resource-scoped least-privilege permissions. | wide |
| Cloud | [Autoscale ECS Fargate cleanly](examples/Cloud/aws-ecs-fargate-scaling.md) | Configure ECS Fargate target tracking autoscaling on CPU or SQS depth so traffic spikes stay healthy. | wide |
| Cloud | [Safe node drains with Kubernetes PDBs](examples/Cloud/k8s-pod-disruption-budgets.md) | Protect availability during Kubernetes node upgrades and drains using PodDisruptionBudgets. | square |
| Databases | [Stop exhausting Postgres connections](examples/Databases/postgres-connection-pooling.md) | Prevent too-many-connections outages in PostgreSQL by routing serverless and app pools through PgBouncer. | wide |
| Databases | [Shrink indexes with Postgres partial indexes](examples/Databases/postgres-partial-indexes.md) | Keep PostgreSQL indexes tiny and fast by indexing only the hot subset of rows with a WHERE clause. | wide |
| Databases | [Postgres isolation levels explained](examples/Databases/postgres-transactions-isolation.md) | Choose between Read Committed, Repeatable Read, and Serializable in PostgreSQL to prevent race conditions. | square |
| Databases | [Design DynamoDB keys for your queries](examples/Databases/dynamodb-single-table-keys.md) | Model one-to-many access patterns in DynamoDB using composite partition and sort keys instead of scans. | wide |
| Databases | [Safe short locks with Redis](examples/Databases/redis-distributed-lock.md) | Coordinate short-lived jobs across workers with Redis SET NX EX and a unique token checked on release. | tall |
| Security | [Block CSRF on cookie-based APIs](examples/Security/csrf-samesite-tokens.md) | Stop cross-site request forgery on cookie-authenticated APIs with SameSite cookies and Origin verification. | wide |
| Security | [Hash passwords with Argon2id](examples/Security/password-hashing-argon2.md) | Store user passwords safely with Argon2id and unique salts instead of fast hashes like MD5 or SHA-256. | wide |
| Security | [Fix CORS errors without wildcards](examples/Security/cors-preflight-explained.md) | Debug browser CORS preflight OPTIONS failures cleanly without falling back to Access-Control-Allow-Origin wildcard. | square |
| Security | [Roll out Content-Security-Policy safely](examples/Security/content-security-policy.md) | Roll out a Content-Security-Policy header safely using Report-Only mode before enforcing strict script rules. | wide |
| Security | [Block SSRF against cloud metadata](examples/Security/ssrf-metadata-protection.md) | Defend URL-fetching endpoints against SSRF attacks targeting AWS instance metadata by enforcing IMDSv2 and private IP blocks. | wide |
| DevOps | [Blue-green deployments made simple](examples/DevOps/blue-green-deployments.md) | Ship new releases with instant rollback by running identical blue and green environments behind a load balancer. | wide |
| DevOps | [Separate deploy from release](examples/DevOps/feature-flags-rollout.md) | Decouple code deployment from feature launch using percentage rollouts and kill switches. | square |
| DevOps | [Stop grepping raw console.log lines](examples/DevOps/structured-json-logging.md) | Replace unstructured console.log strings with queryable JSON logs containing request IDs and latency. | wide |
| DevOps | [Find slow hops with OpenTelemetry](examples/DevOps/opentelemetry-tracing.md) | Find which microservice or query causes tail latency using OpenTelemetry distributed traces and spans. | wide |
| DevOps | [Alert on the four golden signals](examples/DevOps/prometheus-golden-signals.md) | Build noisy-free production alerts around the four golden signals: latency, traffic, errors, and saturation. | square |
| Backend | [Graceful shutdown in Node.js](examples/Backend/graceful-shutdown-nodejs.md) | Stop dropping in-flight HTTP requests during container deploys by handling SIGTERM and draining connections. | wide |
| Backend | [SSE vs WebSockets vs polling](examples/Backend/sse-vs-websockets.md) | Choose between polling, Server-Sent Events (SSE), and WebSockets for live dashboards, AI streams, and chat. | wide |
| Backend | [Retry with backoff and jitter](examples/Backend/retry-exponential-backoff.md) | Retry transient network errors safely using capped exponential backoff and full jitter to prevent retry storms. | square |
| Backend | [Solve dual writes with the outbox pattern](examples/Backend/outbox-pattern-events.md) | Avoid lost events or phantom messages by writing domain events to a database outbox table inside the same transaction. | wide |
| Art | [One leaf, two prints](examples/Art/print-studio.md) | Run a craft workshop with a materials checklist, a technique demonstration and two results to compare. | wide |
| Coding | [The missing zero](examples/Coding/bug-fix.md) | Explain why a JavaScript default overwrites zero and verify the fix with edge-case assertions. | wide |
| Events | [Rooftop Shorts](examples/Events/film-festival.md) | Promote a local event with a programme, screening times and instructions for getting tickets. | square |
| Finance | [The bicycle fund](examples/Finance/rainy-day.md) | Turn a sample expense into a savings goal and compare weekly contributions against time to reach it. | square |
| Food | [Peach toast](examples/Food/recipe.md) | Teach a recipe with measured ingredients, prep steps and a bottom-to-top assembly sequence. | tall |
| Mystery | [The night train](examples/Mystery/night-train.md) | Turn conflicting testimony and a timetable into a mystery that pauses for viewers to solve. | tall |
| Product | [Meet Pinboard](examples/Product/product-launch.md) | Introduce a product by showing a familiar mix-up, how the product prevents it and what to try first. | square |
| Sci-fi | [Return signal](examples/Sci-fi/signal.md) | Build a science fiction cliffhanger from a strange signal, a lost crew and a radio exchange. | wide |
| Science | [A slice of Moon](examples/Science/moon-phases.md) | Explain a repeating natural phenomenon and guide viewers through a hands-on science demonstration. | wide |
| Sports | [The bell lap](examples/Sports/race-recap.md) | Recap a race with split times, key moves and a finish decided by a narrow margin. | square |
| Travel | [A morning in Porto](examples/Travel/city-walk.md) | Plan a walking itinerary with timed stops, photo prompts and a choice of return routes. | tall |
| Wellness | [A listening break](examples/Wellness/sound-break.md) | Lead a quiet listening exercise with timed pauses for noticing sounds near and far. | tall |
| AWS | [VPC Peering vs Transit Gateway](examples/AWS/aws-vpc-peering-vs-tgw.md) | Compare point-to-point VPC Peering with hub-and-spoke Transit Gateway for scaling AWS accounts. | wide |
| AWS | [PrivateLink VPC Endpoints](examples/AWS/aws-privatelink-endpoints.md) | Keep AWS service traffic on the private AWS network using Gateway and Interface VPC Endpoints. | square |
| AWS | [S3 Lifecycle Storage Tiers](examples/AWS/aws-s3-lifecycle-tiers.md) | Move aging logs and backups from S3 Standard into Infrequent Access and Glacier automatically. | tall |
| AWS | [S3 Cross-Region Replication](examples/AWS/aws-s3-replication-crr.md) | Replicate versioned S3 objects asynchronously to a backup region for disaster recovery. | wide |
| AWS | [KMS Envelope Encryption](examples/AWS/aws-kms-envelope-encryption.md) | Use KMS-generated data keys to encrypt payloads locally while keeping master keys protected. | square |
| AWS | [AWS WAF Rate-Based Rules](examples/AWS/aws-waf-rate-rules.md) | Block abusive IPs automatically using AWS WAF rate-based rules attached to CloudFront or ALB. | tall |
| AWS | [ALB Sticky Sessions Trade-offs](examples/AWS/aws-alb-sticky-sessions.md) | Avoid sticky sessions for stateless APIs and understand cookie stickiness when legacy apps need it. | wide |
| AWS | [API Gateway Stage Throttling](examples/AWS/aws-api-gateway-throttling.md) | Configure rate and burst limits per API Gateway stage and usage plan to prevent runaway cost. | square |
| AWS | [EventBridge Scheduler Cron Jobs](examples/AWS/aws-eventbridge-scheduler.md) | Trigger Lambda, SQS, or ECS tasks reliably with timezone-aware EventBridge Scheduler rules. | tall |
| AWS | [Step Functions Retry Patterns](examples/AWS/aws-step-functions-retries.md) | Coordinate payment, email, and rollback tasks in AWS Step Functions with built-in retry handling. | wide |
| AWS | [RDS Multi-AZ vs Read Replicas](examples/AWS/aws-rds-multi-az-vs-replicas.md) | Understand automatic failover with Multi-AZ standby versus asynchronous scaling with read replicas. | square |
| AWS | [RDS Blue-Green Engine Upgrades](examples/AWS/aws-rds-blue-green-upgrades.md) | Clone production RDS into a green staging environment, validate upgrades, and switch over cleanly. | tall |
| AWS | [DynamoDB TTL Auto Expiry](examples/AWS/aws-dynamodb-ttl-expiry.md) | Enable DynamoDB Time to Live on an epoch attribute so expired items purge automatically. | wide |
| AWS | [DynamoDB Streams Change Feed](examples/AWS/aws-dynamodb-streams-cdc.md) | Trigger search indexing or analytics updates reliably whenever items change in DynamoDB. | square |
| AWS | [CloudWatch Logs Insights Queries](examples/AWS/aws-cloudwatch-logs-insights.md) | Query structured JSON logs across Lambda and ECS using fast CloudWatch Logs Insights filters. | tall |
| AWS | [CloudTrail Multi-Region Auditing](examples/AWS/aws-cloudtrail-audit-setup.md) | Enable an organization CloudTrail trail writing encrypted, immutable logs to a central S3 bucket. | wide |
| AWS | [AWS GuardDuty Threat Detection](examples/AWS/aws-guardduty-findings.md) | Enable GuardDuty to analyze CloudTrail, VPC Flow, and DNS logs for anomalous behavior. | square |
| AWS | [AWS Cost Allocation Tags](examples/AWS/aws-cost-explorer-tags.md) | Apply mandatory Environment, Service, and Owner tags so Cost Explorer shows who spends what. | tall |
| AWS | [Compute Savings Plans Strategy](examples/AWS/aws-savings-plans-basics.md) | Commit baseline usage to flexible Compute Savings Plans while keeping spikes on On-Demand or Spot. | wide |
| AWS | [Handle EC2 Spot Interruptions](examples/AWS/aws-spot-instance-interruption.md) | Listen for the two-minute Spot interruption warning to cordon nodes and flush queued work cleanly. | square |
| AWS | [SSH-Free Access via SSM Session Manager](examples/AWS/aws-ssm-session-manager.md) | Connect to private EC2 instances through AWS Systems Manager with IAM auth and full session logs. | tall |
| AWS | [ECR Vulnerability Scanning](examples/AWS/aws-ecr-image-scanning.md) | Enable Amazon ECR enhanced scanning and immutable image tags to keep vulnerable images out of prod. | wide |
| AWS | [AWS Cognito User Pool Security](examples/AWS/aws-cognito-hosted-ui.md) | Set safe defaults on Amazon Cognito user pools with SRP auth, optional MFA, and short access tokens. | square |
| AWS | [AWS SES Email Deliverability](examples/AWS/aws-ses-deliverability.md) | Configure Amazon SES domain verification, DKIM signing, and bounce handling before sending mail. | tall |
| AWS | [Detect CloudFormation Drift](examples/AWS/aws-cloudformation-drift.md) | Run drift detection regularly to spot security groups or IAM rules edited outside templates. | wide |
| AWS | [S3 Object Lock Ransomware Shield](examples/AWS/aws-s3-object-lock.md) | Protect database backups from accidental or malicious deletion using S3 Object Lock. | square |
| AWS | [Debug Fargate Containers with ECS Exec](examples/AWS/aws-ecs-exec-debugging.md) | Use ECS Exec with IAM permissions to open an interactive shell in a failing Fargate task. | tall |
| AWS | [SNS Subscription Filter Policies](examples/AWS/aws-sns-message-filtering.md) | Use SNS filter policies so downstream queues skip irrelevant events without waking Lambda. | wide |
| AWS | [AWS Lambda Powertools Setup](examples/AWS/aws-lambda-powertools.md) | Use Lambda Powertools to standardize observability and idempotency across serverless handlers. | square |
| AWS | [Route 53 Active Health Checks](examples/AWS/aws-route53-health-checks.md) | Configure HTTPS health checks in Route 53 that point at a deep readiness endpoint. | tall |
| Kubernetes | [Kubernetes Rolling Update Tuning](examples/Kubernetes/k8s-deployment-strategies.md) | Tune maxSurge and maxUnavailable so rolling deploys never overload nodes or starve traffic. | wide |
| Kubernetes | [StatefulSet vs Deployment](examples/Kubernetes/k8s-statefulset-vs-deployment.md) | Use Deployments for stateless APIs and StatefulSets when pods need stable names and volumes. | square |
| Kubernetes | [Kubernetes DaemonSet Patterns](examples/Kubernetes/k8s-daemonset-use-cases.md) | Use DaemonSets for log shippers, metric exporters, CNI plugins, and security agents. | tall |
| Kubernetes | [Safe Kubernetes CronJobs](examples/Kubernetes/k8s-cronjob-safety.md) | Configure concurrencyPolicy and history limits on CronJobs so slow runs never pile up. | wide |
| Kubernetes | [HPA Autoscaling on Requests](examples/Kubernetes/k8s-hpa-custom-metrics.md) | Configure HorizontalPodAutoscaler with target utilization and stabilization windows. | square |
| Kubernetes | [Default-Deny NetworkPolicy](examples/Kubernetes/k8s-networkpolicy-default-deny.md) | Start each namespace with a default-deny NetworkPolicy and allow only required service paths. | tall |
| Kubernetes | [Kubernetes RBAC Best Practices](examples/Kubernetes/k8s-rbac-least-privilege.md) | Grant namespace-scoped Roles and dedicated ServiceAccounts instead of broad ClusterRoleBindings. | wide |
| Kubernetes | [Pod Security Standards Restricted](examples/Kubernetes/k8s-pod-security-standards.md) | Enforce Kubernetes Pod Security Admission labels to reject root and privileged pods automatically. | square |
| Kubernetes | [ConfigMap vs Secret Handling](examples/Kubernetes/k8s-configmap-vs-secret.md) | Mount ConfigMaps for non-sensitive settings and encrypt Secrets at rest or via External Secrets. | tall |
| Kubernetes | [Kubernetes Init Containers](examples/Kubernetes/k8s-init-containers.md) | Use init containers to block main app startup until config files or databases are ready. | wide |
| Kubernetes | [Native Kubernetes Sidecar Containers](examples/Kubernetes/k8s-sidecar-native.md) | Use restartable init containers so sidecars start before the app and stop after Jobs finish. | square |
| Kubernetes | [Taints, Tolerations, and Affinity](examples/Kubernetes/k8s-taints-tolerations.md) | Combine node taints with pod tolerations and affinity rules to isolate noisy workloads. | tall |
| Kubernetes | [Topology Spread across Zones](examples/Kubernetes/k8s-topology-spread.md) | Use topologySpreadConstraints so pods distribute evenly across availability zones. | wide |
| Kubernetes | [Debug CrashLoopBackOff Fast](examples/Kubernetes/k8s-debug-crashloopbackoff.md) | Inspect previous container logs, describe events, and exit codes to diagnose CrashLoopBackOff. | square |
| Kubernetes | [Fix Pods Stuck in Pending](examples/Kubernetes/k8s-debug-pending-pods.md) | Diagnose Pending pods by checking insufficient CPU/memory, unbound PVCs, and node selectors. | tall |
| Kubernetes | [Debug Distroless Pods Live](examples/Kubernetes/k8s-ephemeral-debug.md) | Inspect minimal or distroless production pods safely using ephemeral debug containers. | wide |
| Kubernetes | [Kubernetes Ingress TLS Rules](examples/Kubernetes/k8s-ingress-tls-setup.md) | Route multiple subdomains through one Ingress controller with automatic TLS certificates. | square |
| Kubernetes | [PVC Reclaim Policies Explained](examples/Kubernetes/k8s-pvc-reclaim-policy.md) | Use Retain instead of Delete on production StorageClasses so deleted claims keep underlying disks. | tall |
| Kubernetes | [ClusterIP vs NodePort vs LoadBalancer](examples/Kubernetes/k8s-service-types.md) | Pick ClusterIP for internal traffic, Ingress/LoadBalancer for external users, avoid NodePort in prod. | wide |
| Kubernetes | [Headless Services for Discovery](examples/Kubernetes/k8s-headless-service.md) | Set clusterIP to None so DNS returns every pod IP for StatefulSets and gRPC load balancing. | square |
| Kubernetes | [Tune preStop Hooks and Grace Periods](examples/Kubernetes/k8s-termination-grace.md) | Wait a few seconds in preStop so load balancers finish dropping the pod endpoint before SIGTERM. | tall |
| Kubernetes | [Namespace ResourceQuotas](examples/Kubernetes/k8s-resource-quota.md) | Enforce hard CPU, memory, and pod count caps per namespace using ResourceQuota. | wide |
| Kubernetes | [Read-Only Container Filesystems](examples/Kubernetes/k8s-read-only-rootfs.md) | Mount the container root filesystem read-only and grant emptyDir only for /tmp scratch space. | square |
| Kubernetes | [Enable RuntimeDefault Seccomp](examples/Kubernetes/k8s-seccomp-default.md) | Set seccompProfile RuntimeDefault at the pod spec level to restrict dangerous kernel calls. | tall |
| Kubernetes | [Organize Kubernetes Namespaces](examples/Kubernetes/k8s-namespace-hygiene.md) | Structure namespaces cleanly so RBAC, quotas, and network policies align with ownership. | wide |
| Kubernetes | [Fast Rollbacks with kubectl rollout](examples/Kubernetes/k8s-rollout-undo.md) | Inspect rollout history and revert immediately to the last healthy ReplicaSet revision. | square |
| Kubernetes | [Fix Kubernetes ndots:5 DNS Slowness](examples/Kubernetes/k8s-dns-ndots-latency.md) | Tune dnsConfig ndots when pods call many external APIs to cut CoreDNS load and tail latency. | tall |
| Kubernetes | [Switch Kubernetes Contexts Safely](examples/Kubernetes/k8s-kubeconfig-safety.md) | Color-code prompts, isolate kubeconfig files, and double-check context before mutating prod. | wide |
| Docker | [Docker Compose Healthchecks](examples/Docker/docker-compose-healthchecks.md) | Replace naive depends_on with service_healthy conditions so containers stop crashing on boot. | square |
| Docker | [Fast Local Dev with Compose Watch](examples/Docker/docker-compose-watch.md) | Use Docker Compose watch mode to hot-reload source files without rebuilding the whole image. | tall |
| Docker | [Ship Distroless Production Images](examples/Docker/docker-distroless-images.md) | Run compiled apps on Google Distroless base images to shrink size and eliminate shell exploits. | wide |
| Docker | [Build Multi-Arch Images with Buildx](examples/Docker/docker-buildx-multiarch.md) | Publish one manifest supporting both linux/amd64 and linux/arm64 using Docker Buildx. | square |
| Docker | [Stop Leaking .env with .dockerignore](examples/Docker/docker-ignore-secrets.md) | Create a strict .dockerignore file before building so local keys never bake into image layers. | tall |
| Docker | [Pass Build Secrets Safely in BuildKit](examples/Docker/docker-buildkit-secrets.md) | Use BuildKit --mount=type=secret so registry tokens never persist inside Docker image history. | wide |
| Docker | [Speed Up Builds with Cache Mounts](examples/Docker/docker-cache-mounts.md) | Mount persistent package caches during Docker builds without copying cache bytes into the image. | square |
| Docker | [Run Docker Containers as Non-Root](examples/Docker/docker-non-root-user.md) | Create or reuse an unprivileged user inside every Dockerfile instead of defaulting to UID 0. | tall |
| Docker | [Fix PID 1 Signal Handling in Docker](examples/Docker/docker-signal-tini.md) | Avoid shell-form CMD so SIGTERM reaches your Node or Python process instead of hanging 10 seconds. | wide |
| Docker | [Docker Bridge vs Host vs None](examples/Docker/docker-network-modes.md) | Use custom bridge networks so containers resolve each other by service name with automatic DNS. | square |
| Docker | [Docker Volumes vs Bind Mounts](examples/Docker/docker-volumes-vs-binds.md) | Pick named volumes for database state and bind mounts for host source files during development. | tall |
| Docker | [Pin Base Images by SHA256 Digest](examples/Docker/docker-pin-digests.md) | Lock production base images to exact SHA256 digests instead of mutable tags like node:22. | wide |
| Docker | [Cap Docker Container Log Size](examples/Docker/docker-log-rotation.md) | Configure json-file max-size and max-file globally so long-running containers never eat 100% disk. | square |
| Docker | [Scan Images for CVEs Before Push](examples/Docker/docker-scout-cve.md) | Inspect image layers and base OS packages for known CVEs before pushing to production registries. | tall |
| Docker | [Reclaim Disk Space with Docker Prune](examples/Docker/docker-prune-safely.md) | Remove unused containers, networks, and build cache without accidentally deleting live volumes. | wide |
| Docker | [docker exec vs docker attach](examples/Docker/docker-exec-vs-attach.md) | Always use docker exec to open a debugging shell; docker attach hijacks the main process stream. | square |
| Docker | [Alpine vs Debian Slim Base Images](examples/Docker/docker-alpine-vs-slim.md) | Know when musl-based Alpine shines and when glibc-based Debian Slim prevents subtle Python bugs. | tall |
| Docker | [Keep Runtime Secrets Out of Dockerfiles](examples/Docker/docker-env-file-handling.md) | Use env_file or orchestrator secrets at startup instead of hardcoding values inside Dockerfiles. | wide |
| Docker | [Prefer COPY Over ADD in Dockerfiles](examples/Docker/docker-copy-vs-add.md) | Use COPY for local files and reserve ADD only when you explicitly need tar extraction. | square |
| Docker | [Limit Local Container CPU and Memory](examples/Docker/docker-memory-cpu-caps.md) | Pass --memory and --cpus flags to docker run when testing heavy services locally. | tall |
| Docker | [Clean Package Caches in One Layer](examples/Docker/docker-combine-run-layers.md) | Chain apt-get install and cache cleanup inside a single RUN instruction so junk never commits. | wide |
| Docker | [Inspect Bloated Layers with History](examples/Docker/docker-layer-inspect-dive.md) | Use docker history to pinpoint oversized layers before guessing how to slim an image. | square |
| Docker | [Choose Docker Restart Policies](examples/Docker/docker-restart-policies.md) | Set explicit restart policies on standalone containers so crashes recover without infinite loops. | tall |
| Docker | [Run Containers with --read-only](examples/Docker/docker-read-only-mode.md) | Combine --read-only with --tmpfs /tmp to harden standalone services against runtime writes. | wide |
| Docker | [Generate Container SBOMs in CI](examples/Docker/docker-sbom-generation.md) | Create a Software Bill of Materials on every release so you can answer CVE questions in seconds. | square |
| Docker | [Sign Container Images with Cosign](examples/Docker/docker-cosign-signing.md) | Sign built images keylessly via GitHub OIDC and Cosign so registries reject tampered tags. | tall |
| Terraform | [Bootstrap Terraform State Safely](examples/Terraform/tf-remote-backend-bootstrap.md) | Separate state bucket creation from app stacks so your backend stays protected from destroys. | wide |
| Terraform | [Workspaces vs Separate Directories](examples/Terraform/tf-workspaces-vs-dirs.md) | Prefer separate root directories per environment when blast radius and IAM roles differ. | square |
| Terraform | [Refactor Without Destroying via moved](examples/Terraform/tf-moved-blocks.md) | Use moved blocks when reorganizing modules or resource names so live infrastructure stays untouched. | tall |
| Terraform | [Import Existing Cloud Resources](examples/Terraform/tf-import-blocks.md) | Use declarative import blocks and generate config instead of error-prone manual state imports. | wide |
| Terraform | [Guard Databases with prevent_destroy](examples/Terraform/tf-prevent-destroy.md) | Add lifecycle prevent_destroy on RDS, S3 buckets, and KMS keys so bad refactors fail safely. | square |
| Terraform | [Ignore Autoscaled Fields Safely](examples/Terraform/tf-ignore-changes.md) | Use ignore_changes on task desired_count or image tags managed by deployment pipelines. | tall |
| Terraform | [Validate Terraform Inputs Early](examples/Terraform/tf-variable-validation.md) | Write variable validation blocks so typos get caught locally during terraform validate. | wide |
| Terraform | [Mark Secrets Sensitive in Terraform](examples/Terraform/tf-sensitive-outputs.md) | Flag secret variables and outputs sensitive and avoid storing raw secrets in state when possible. | square |
| Terraform | [Commit .terraform.lock.hcl Always](examples/Terraform/tf-provider-lockfile.md) | Check in the provider dependency lock file so upgrades happen intentionally in PRs. | tall |
| Terraform | [Pin Terraform and Provider Versions](examples/Terraform/tf-version-constraints.md) | Use pessimistic version constraints inside required_providers so major bumps wait for review. | wide |
| Terraform | [Prefer for_each Over count](examples/Terraform/tf-for-each-vs-count.md) | Use for_each with map keys so removing one subnet or queue never recreates all siblings. | square |
| Terraform | [Use Dynamic Blocks Sparingly](examples/Terraform/tf-dynamic-blocks.md) | Use dynamic blocks when inputs are genuinely variable lists while keeping plain blocks readable. | tall |
| Terraform | [Save Exact terraform plan in CI](examples/Terraform/tf-plan-artifact-ci.md) | Generate tfplan on pull requests or pre-apply jobs and execute that exact artifact on approval. | wide |
| Terraform | [Scan Terraform with Checkov or Trivy](examples/Terraform/tf-checkov-security-scan.md) | Add static IaC security scanning in CI so misconfigurations fail before apply. | square |
| Terraform | [Schedule Terraform Drift Checks](examples/Terraform/tf-drift-detection-cron.md) | Run terraform plan -detailed-exitcode nightly and post diffs to Slack without auto-applying. | tall |
| Terraform | [Write Native Terraform Tests](examples/Terraform/tf-native-tests.md) | Use .tftest.hcl files with mock providers to verify module logic automatically in CI. | wide |
| Terraform | [Keep Modules Decoupled with Data Sources](examples/Terraform/tf-data-source-lookups.md) | Use data sources for AMIs, AZs, and caller identity so modules stay portable across accounts. | square |
| Terraform | [Assert Invariants with Conditions](examples/Terraform/tf-preconditions-postconditions.md) | Attach precondition and postcondition blocks to fail fast with readable error messages. | tall |
| Terraform | [Use Provider Aliases for Multi-Region](examples/Terraform/tf-multi-region-providers.md) | Define aliased AWS providers to create global edge certs and DR buckets in one stack. | wide |
| Terraform | [Forget Resources Safely with removed](examples/Terraform/tf-removed-blocks.md) | Use declarative removed blocks to stop managing a resource while keeping it alive in AWS. | square |
| Terraform | [Simplify Expressions with locals](examples/Terraform/tf-locals-readability.md) | Compute prefixes, tags, and conditional flags in locals instead of duplicating string interpolation. | tall |
| Terraform | [Enforce fmt and validate in Pre-Commit](examples/Terraform/tf-fmt-validate-precommit.md) | Run terraform fmt -check and validate automatically on every pull request and local commit. | wide |
| Terraform | [Isolate Stateful and Stateless Stacks](examples/Terraform/tf-separate-stateful.md) | Split long-lived databases and VPCs into separate Terraform roots from fast-changing app services. | square |
| Terraform | [Why to Avoid -target in Daily Runs](examples/Terraform/tf-target-avoid.md) | Fix root dependencies instead of relying on -target, reserving it strictly for emergency recovery. | tall |
| Terraform | [Enable Native S3 State Locking](examples/Terraform/tf-s3-native-locking.md) | Check modern Terraform S3 backend lockfile support to reduce DynamoDB table boilerplate. | wide |
| Terraform | [Design Stable Module Output Contracts](examples/Terraform/tf-output-contracts.md) | Export clear ARNs, IDs, and URLs with descriptions instead of dumping entire resource objects. | square |
| Terraform | [Keep Ephemeral Secrets Out of State](examples/Terraform/tf-ephemeral-values.md) | Use ephemeral resources in modern Terraform so short-lived secrets never get written to tfstate. | tall |
| Databases | [Composite Index Column Order](examples/Databases/pg-composite-index-order.md) | Put equality predicates before range columns so PostgreSQL uses every key in a composite index. | wide |
| Databases | [Covering Indexes with INCLUDE](examples/Databases/pg-covering-index-include.md) | Add extra selected columns in INCLUDE so Postgres answers hot queries straight from the index. | square |
| Databases | [Index JSONB Fast with GIN](examples/Databases/pg-gin-jsonb-index.md) | Create a GIN index on JSONB columns queried with containment operators like @>. | tall |
| Databases | [Tiny Indexes for Logs with BRIN](examples/Databases/pg-brin-timeseries.md) | Use BRIN indexes on append-only time-series tables where physical row order matches timestamps. | wide |
| Databases | [Read EXPLAIN (ANALYZE, BUFFERS)](examples/Databases/pg-explain-buffers.md) | Always add BUFFERS to EXPLAIN ANALYZE so cache warmth never disguises an expensive query. | square |
| Databases | [Atomic Upserts with ON CONFLICT](examples/Databases/pg-upsert-on-conflict.md) | Use INSERT ... ON CONFLICT DO UPDATE so concurrent writers stay race-free. | tall |
| Databases | [Cut Round Trips with RETURNING](examples/Databases/pg-returning-clause.md) | Append RETURNING to INSERT, UPDATE, or DELETE instead of issuing a follow-up SELECT. | wide |
| Databases | [Build Safe SQL Queues with SKIP LOCKED](examples/Databases/pg-skip-locked-queue.md) | Use FOR UPDATE SKIP LOCKED when polling a small Postgres jobs table concurrently. | square |
| Databases | [Coordinate Cron Tasks with Advisory Locks](examples/Databases/pg-advisory-locks.md) | Use pg_try_advisory_lock to prevent duplicate scheduled jobs without adding Redis. | tall |
| Databases | [Know How Postgres Plans CTEs](examples/Databases/pg-ctes-materialized.md) | Use AS NOT MATERIALIZED when you want predicates pushed inside a readable WITH query. | wide |
| Databases | [Rank Rows with Window Functions](examples/Databases/pg-window-functions.md) | Replace correlated subqueries with ROW_NUMBER and PARTITION BY for readable analytics SQL. | square |
| Databases | [Build Indexes Without Blocking Writes](examples/Databases/pg-create-index-concurrently.md) | Create and drop large PostgreSQL indexes without holding write locks on active tables. | tall |
| Databases | [Add NOT NULL Safely on Large Tables](examples/Databases/pg-not-null-constraint.md) | Validate nulls asynchronously using a NOT VALID check constraint before setting NOT NULL. | wide |
| Databases | [Always Index Foreign Key Columns](examples/Databases/pg-foreign-key-indexes.md) | PostgreSQL does not auto-index foreign keys — index them manually to speed joins and deletes. | square |
| Databases | [Always Store TIMESTAMPTZ, Never TIMESTAMP](examples/Databases/pg-timestamptz-always.md) | Store UTC instants in TIMESTAMPTZ and format local time zones only at the presentation edge. | tall |
| Databases | [Never Use FLOAT for Money](examples/Databases/pg-numeric-for-money.md) | Eliminate rounding bugs like 0.1 + 0.2 by storing currency amounts in BIGINT cents or NUMERIC. | wide |
| Databases | [Set statement_timeout on App Roles](examples/Databases/pg-statement-timeout.md) | Apply sane statement and lock timeouts per application role so bad queries fail fast. | square |
| Databases | [Test Database Backups by Restoring](examples/Databases/pg-backup-restore-drill.md) | Schedule automated backup restores into a throwaway database and verify row counts and checksums. | tall |
| Databases | [Find Top Costly Queries with pg_stat_statements](examples/Databases/pg-stat-statements.md) | Enable pg_stat_statements to spot small frequent queries consuming the most CPU overall. | wide |
| Databases | [Partition Huge Event Tables by Month](examples/Databases/pg-partition-by-month.md) | Use declarative range partitioning on created_at so old partitions detach in milliseconds. | square |
| Databases | [UUIDv7 vs Random UUIDv4 Primary Keys](examples/Databases/pg-uuid-v7-keys.md) | Use time-sorted UUIDv7 or BIGSERIAL keys for high-insert PostgreSQL primary keys. | tall |
| Databases | [Soft Deletes vs Archive Tables](examples/Databases/pg-soft-deletes-tradeoffs.md) | Keep unique constraints working with partial indexes when using soft deletes, or move old rows out. | wide |
| Databases | [Avoid EAV Tables in Relational SQL](examples/Databases/pg-key-value-eav-antipattern.md) | Skip fragile key-value EAV schemas that force ugly self-joins and break database types. | square |
| Databases | [Isolate Tenants with Postgres RLS](examples/Databases/pg-row-level-security.md) | Use Row-Level Security policies as a safety net so missing WHERE tenant_id clauses never leak data. | tall |
| Databases | [Prevent Database Deadlocks](examples/Databases/pg-deadlock-prevention.md) | Stop mutual lock cycles by sorting updated row IDs consistently before running updates. | wide |
| Databases | [Always Use utf8mb4 in MySQL](examples/Databases/mysql-utf8mb4.md) | Use utf8mb4 character sets instead of legacy 3-byte utf8 to support every Unicode character. | square |
| Databases | [Fast Approximate Counts in Postgres](examples/Databases/sql-count-estimates.md) | Use pg_class reltuples estimates when users only need an approximate total row count. | tall |
| Databases | [Solve Read-After-Write Lag](examples/Databases/db-read-your-writes.md) | Prevent users from seeing stale saves on read replicas by pinning post-write reads to the primary. | wide |
| NoSQL | [Pick the Right Redis Data Type](examples/NoSQL/redis-data-structures.md) | Go beyond plain GET/SET strings to cut memory usage and simplify atomic operations in Redis. | square |
| NoSQL | [Redis maxmemory Eviction Policies](examples/NoSQL/redis-eviction-policies.md) | Configure explicit eviction rules so Redis never crashes writes or drops critical queue keys. | tall |
| NoSQL | [Cut Latency with Redis Pipelining](examples/NoSQL/redis-pipelining.md) | Use Redis pipelines to eliminate per-command network round-trip overhead in loops. | wide |
| NoSQL | [Never Run KEYS * in Production](examples/NoSQL/redis-scan-not-keys.md) | Replace O(N) blocking KEYS commands with cursor-based SCAN to keep production responsive. | square |
| NoSQL | [Reliable Events with Redis Streams](examples/NoSQL/redis-streams-consumers.md) | Use Redis Streams instead of Pub/Sub when dropped messages during restarts are unacceptable. | tall |
| NoSQL | [Prevent Cache Stampede on Expiry](examples/NoSQL/redis-cache-stampede.md) | Stop hundreds of simultaneous requests from hammering Postgres the second a hot cache key expires. | wide |
| NoSQL | [Cache Missing Lookups Briefly](examples/NoSQL/redis-negative-caching.md) | Store a short-TTL sentinel for not-found records to protect your database from brute-force misses. | square |
| NoSQL | [Find and Split Redis Big Keys](examples/NoSQL/redis-big-key-danger.md) | Use redis-cli --bigkeys to catch oversized values that block Redis during reads or deletes. | tall |
| NoSQL | [Write-Through vs Write-Behind Cache](examples/NoSQL/redis-write-through.md) | Understand latency and durability trade-offs between cache-aside, write-through, and write-behind. | wide |
| NoSQL | [Atomic Redis Counters with Lua](examples/NoSQL/redis-lua-rate-limit.md) | Bundle multi-step check-and-increment logic in Lua so Redis executes it atomically. | square |
| NoSQL | [MongoDB ESR Index Rule](examples/NoSQL/mongo-compound-index.md) | Order fields by equality match, then sort, then range to stop in-memory sorts in MongoDB. | tall |
| NoSQL | [Enforce MongoDB JSON Schema](examples/NoSQL/mongo-schema-validation.md) | Attach $jsonSchema validators on collections so typos never pollute production documents. | wide |
| NoSQL | [Fetch Only Needed Fields in MongoDB](examples/NoSQL/mongo-projection-fields.md) | Always pass a field projection on large documents instead of pulling megabyte nested arrays. | square |
| NoSQL | [Expire MongoDB Documents with TTL](examples/NoSQL/mongo-ttl-collection.md) | Create a TTL index on a Date field so MongoDB removes expired documents in the background. | tall |
| NoSQL | [Avoid Unbounded Arrays in MongoDB](examples/NoSQL/mongo-avoid-unbounded-arrays.md) | Do not push endless logs or comments inside one MongoDB document; cap or bucket them instead. | wide |
| NoSQL | [Speed Up Mongoose with .lean()](examples/NoSQL/mongo-lean-mongoose.md) | Call .lean() on read endpoints when you do not need Mongoose save methods or getters. | square |
| NoSQL | [Use MongoDB Transactions Only When Needed](examples/NoSQL/mongo-transactions-when.md) | Prefer single-document atomic updates in MongoDB and use transactions only for multi-doc invariants. | tall |
| NoSQL | [DynamoDB Sparse Global Indexes](examples/NoSQL/dynamodb-sparse-index.md) | Include a GSI key attribute only on matching items so DynamoDB keeps the index tiny. | wide |
| NoSQL | [Prevent Overwrites with ConditionExpression](examples/NoSQL/dynamodb-conditional-writes.md) | Use ConditionExpression to enforce optimistic concurrency or attribute_not_exists on inserts. | square |
| NoSQL | [Spread Hot DynamoDB Keys with Sharding](examples/NoSQL/dynamodb-write-sharding.md) | Append a small random suffix to partition keys on high-write buckets and scatter-gather reads. | tall |
| NoSQL | [Handle UnprocessedItems in BatchWrite](examples/NoSQL/dynamodb-batch-retries.md) | Always loop and retry UnprocessedItems returned by BatchWriteItem with exponential backoff. | wide |
| NoSQL | [Zero-Downtime Elasticsearch Reindexing](examples/NoSQL/es-alias-zero-downtime.md) | Write new mappings to a timestamped index, backfill data, and flip the read alias atomically. | square |
| NoSQL | [Fast Bulk Writes in Elasticsearch](examples/NoSQL/es-bulk-indexing.md) | Send NDJSON chunks via _bulk instead of firing thousands of single HTTP PUT requests. | tall |
| NoSQL | [Use filter Context in Elasticsearch](examples/NoSQL/es-filter-vs-query.md) | Move status, tenantId, and date filters into bool.filter so Elasticsearch caches bitsets automatically. | wide |
| NoSQL | [Pick SQL or NoSQL with Real Criteria](examples/NoSQL/nosql-vs-sql-choice.md) | Compare relational integrity, query flexibility, and scale patterns before picking a database. | square |
| NoSQL | [Invalidate Related Cache Keys Cleanly](examples/NoSQL/cache-invalidation-tags.md) | Bump a tenant or list version prefix instead of hunting down thousands of individual cache keys. | tall |
| APIs | [Contract-First OpenAPI Design](examples/APIs/api-openapi-contract-first.md) | Write the OpenAPI YAML before coding controllers so frontend and backend build in parallel. | wide |
| APIs | [Spot Breaking API Changes Early](examples/APIs/api-breaking-change-rules.md) | Add optional fields freely; never rename, remove, or tighten existing response fields silently. | square |
| APIs | [Announce Retired APIs with Sunset Headers](examples/APIs/api-deprecation-sunset-headers.md) | Send RFC Deprecation and Sunset headers so automated clients notice before old routes vanish. | tall |
| APIs | [URL vs Header API Versioning](examples/APIs/api-versioning-strategies.md) | Compare path versioning (/v1), header versioning, and additive evolvable contracts. | wide |
| APIs | [Standard API Errors with RFC 9457](examples/APIs/api-rfc9457-problem-details.md) | Return consistent type, title, status, detail, and instance fields on every error response. | square |
| APIs | [Validate Every Request Edge with Zod](examples/APIs/api-request-validation-zod.md) | Parse body, params, and query strings with strict schemas and return clear 400 field errors. | tall |
| APIs | [Save Bandwidth with ETags & 304](examples/APIs/api-etag-conditional-get.md) | Return an ETag hash on GET responses so clients receive tiny 304 Not Modified replies. | wide |
| APIs | [Enable Brotli and Gzip for JSON APIs](examples/APIs/api-http-compression.md) | Negotiate Brotli or Gzip at your CDN or reverse proxy while skipping tiny responses. | square |
| APIs | [Understand the HTTP QUERY Method](examples/APIs/api-query-method-guide.md) | Use safe idempotent search semantics when complex filters outgrow URL query string length. | tall |
| APIs | [Design Safe Bulk API Endpoints](examples/APIs/api-bulk-endpoints.md) | Cap batch sizes strictly and respond with structured per-item success and error statuses. | wide |
| APIs | [Handle Slow Tasks with 202 Accepted](examples/APIs/api-long-running-202.md) | Return 202 Accepted immediately with a job status URL instead of holding sockets open for minutes. | square |
| APIs | [Design Reliable Outbound Webhooks](examples/APIs/api-webhook-retries.md) | Retry non-2xx webhook targets with exponential backoff and include a stable id for deduplication. | tall |
| APIs | [Build Clean Public vs Private APIs](examples/APIs/api-strict-cors-config.md) | Never expose privileged admin APIs broadly to browsers; keep origins explicit and minimal. | wide |
| APIs | [Propagate X-Request-Id Everywhere](examples/APIs/api-request-id-header.md) | Accept or generate a request ID at ingress, echo it in responses, and attach it to every log line. | square |
| APIs | [Always Set Outbound HTTP Timeouts](examples/APIs/api-timeouts-everywhere.md) | Pass AbortSignal.timeout on every fetch call because defaults often wait far too long. | tall |
| APIs | [Stop Abusive GraphQL Queries](examples/APIs/api-graphql-depth-limit.md) | Prevent deeply nested circular queries from exhausting CPU and database connections. | wide |
| APIs | [Model Expected GraphQL Errors as Unions](examples/APIs/api-graphql-errors-design.md) | Return typed union results for validation or business rules so clients handle them cleanly. | square |
| APIs | [Always Propagate gRPC Deadlines](examples/APIs/api-grpc-deadlines.md) | Set explicit deadlines on every gRPC call so wasted work stops across the whole call tree. | tall |
| APIs | [Evolve Protobuf Safely Without Breaks](examples/APIs/api-grpc-proto-evolution.md) | Mark retired fields reserved so older and newer binaries never misread wire bytes. | wide |
| APIs | [Clean REST Resource URL Naming](examples/APIs/api-rest-naming-rules.md) | Keep endpoint paths consistent so developers guess your API accurately without reading every doc. | square |
| APIs | [Safe API Filtering and Sorting](examples/APIs/api-filtering-sorting.md) | Validate filter operators and map sort names through an explicit whitelist dictionary. | tall |
| APIs | [Trim Payloads with Optional Expand Params](examples/APIs/api-field-expansion.md) | Support ?include=author to avoid both over-fetching giant blobs and chatty extra calls. | wide |
| APIs | [Reuse TCP Sockets with Keep-Alive](examples/APIs/api-keep-alive-pooling.md) | Reuse pooled HTTP connections across external API calls instead of opening fresh sockets each time. | square |
| APIs | [Separate /livez from /readyz Endpoints](examples/APIs/api-health-vs-ready.md) | Keep /livez lightweight for process health and /readyz checking essential downstream connections. | tall |
| APIs | [Cap Request Body Sizes Early](examples/APIs/api-json-payload-limits.md) | Configure tight per-route body size limits so abusive payloads fail fast with 413. | wide |
| APIs | [Catch Service Drift with Contract Tests](examples/APIs/api-contract-testing.md) | Run consumer-driven contract tests so microservice API mismatches fail in CI, not production. | square |
| APIs | [Generate Typed SDKs from OpenAPI](examples/APIs/api-sdk-generation.md) | Run OpenAPI codegen in CI to keep TypeScript and Python API clients strictly in sync. | tall |
| APIs | [Respect HTTP Idempotency Semantics](examples/APIs/api-idempotent-put-delete.md) | Ensure repeating the same PUT or DELETE leaves server state identical every single time. | wide |
| APIs | [Always Return ISO 8601 UTC Dates](examples/APIs/api-date-iso8601.md) | Emit standard ISO 8601 strings ending in Z for every timestamp across API responses. | square |
| Security | [Stop IDOR Broken Access Control](examples/Security/sec-idor-prevention.md) | Never trust URL IDs alone — scope every database read and write to the authenticated user or org. | tall |
| Security | [Block Mass Assignment Exploits](examples/Security/sec-mass-assignment.md) | Never pass raw request bodies directly into ORM create or update calls. | wide |
| Security | [Eliminate OS Command Injection](examples/Security/sec-command-injection.md) | Never concatenate user input into shell commands; prefer native libraries or parameterized execFile. | square |
| Security | [Prevent ../ Path Traversal Bugs](examples/Security/sec-path-traversal.md) | Guard file download and upload handlers against ../ sequences escaping intended storage folders. | tall |
| Security | [Stop XSS with Context-Aware Escaping](examples/Security/sec-xss-output-encoding.md) | Trust framework auto-escaping and sanitize HTML explicitly with DOMPurify only when rich text is required. | wide |
| Security | [Block Open Redirect Phishing Links](examples/Security/sec-open-redirect.md) | Never pass raw query string redirect targets directly to res.redirect after login. | square |
| Security | [Use Constant-Time Secret Checks](examples/Security/sec-timing-safe-compare.md) | Replace === with crypto.timingSafeEqual whenever comparing secrets, signatures, or reset codes. | tall |
| Security | [Lock JWT Verification Algorithms](examples/Security/sec-jwt-alg-none.md) | Always pass explicit algorithms, issuer, and audience options when verifying JSON Web Tokens. | wide |
| Security | [Protect Login & OTP Endpoints](examples/Security/sec-rate-limit-auth.md) | Apply tighter per-IP and per-account rate limits on login, password reset, and OTP verification. | square |
| Security | [Stop User Enumeration on Auth Forms](examples/Security/sec-user-enumeration.md) | Prevent attackers from harvesting valid customer emails via password reset or login error text. | tall |
| Security | [Force HTTPS Always with HSTS](examples/Security/sec-hsts-header.md) | Send HSTS so browsers automatically refuse plain HTTP connections after the first visit. | wide |
| Security | [Block Clickjacking with frame-ancestors](examples/Security/sec-clickjacking-headers.md) | Set CSP frame-ancestors 'none' so external pages cannot trick users into blind clicks. | square |
| Security | [Accept User File Uploads Safely](examples/Security/sec-secure-file-uploads.md) | Never trust file extensions or Content-Type headers when storing and serving user uploads. | tall |
| Security | [Prevent ReDoS Catastrophic Backtracking](examples/Security/sec-regex-dos.md) | Replace vulnerable exponential regexes with simple linear checks or safe validator libraries. | wide |
| Security | [Stop Prototype Pollution in JS](examples/Security/sec-prototype-pollution.md) | Guard deep merge helpers or use Object.create(null) and strict schema validation. | square |
| Security | [Block Private IP Ranges on Fetches](examples/Security/sec-ssrf-ip-check.md) | Validate parsed DNS results against private CIDR ranges before issuing outbound server fetches. | tall |
| Security | [Log Security Events Without PII](examples/Security/sec-audit-log-events.md) | Emit tamper-evident audit logs answering who did what, when, and from which context. | wide |
| Security | [Design Safe MFA Recovery Codes](examples/Security/sec-mfa-recovery-codes.md) | Generate high-entropy recovery codes, store only hashes, and invalidate immediately on use. | square |
| Security | [Rotate Session IDs After Login](examples/Security/sec-session-rotation.md) | Issue a brand-new session identifier on login, MFA verification, and password reset. | tall |
| Security | [Fail Fast on Missing Security Secrets](examples/Security/sec-env-validation-boot.md) | Check required secrets and minimum lengths at process boot so insecure defaults never slip live. | wide |
| Security | [Use __Host- Cookie Prefixes](examples/Security/sec-http-cookies-prefix.md) | Prefix session cookies with __Host- so browsers enforce Secure, Path=/, and no Domain attribute. | square |
| Security | [Protect GraphQL Schemas in Prod](examples/Security/sec-graphql-introspection.md) | Avoid exposing internal mutation names and comments to anonymous scanners in production. | tall |
| Security | [Review Lockfiles in Security Audits](examples/Security/sec-dependency-pinning.md) | Enable automated update PRs and inspect diff spikes when a tiny package adds new sub-dependencies. | wide |
| Security | [Generate Per-Request CSP Nonces](examples/Security/sec-csp-nonce-setup.md) | Create a fresh random nonce per response and match it on trusted script tags and CSP headers. | square |
| Security | [Block Webhook Replay Attacks](examples/Security/sec-webhook-replay-window.md) | Verify both HMAC signature and event timestamp so captured requests cannot replay hours later. | tall |
| Security | [Run Apps with Least-Privilege DB Roles](examples/Security/sec-db-least-privilege.md) | Stop web apps from connecting as postgres superuser so SQL flaws cannot drop tables. | wide |
| Security | [Restrict Certificate Issuers with CAA](examples/Security/sec-dns-caa-records.md) | Publish DNS CAA records so rogue certificate authorities cannot mint certs for your domain. | square |
| Security | [Publish /.well-known/security.txt](examples/Security/sec-security-txt.md) | Add a standard security.txt file listing your contact email and expiry date so reports reach you fast. | tall |
| TypeScript | [TypeScript Discriminated Unions](examples/TypeScript/ts-discriminated-unions.md) | Replace messy optional boolean flags with one tagged union type TypeScript narrows automatically. | wide |
| TypeScript | [Exhaustive Switch Checks with never](examples/TypeScript/ts-exhaustive-never.md) | Add a never check in default branches so adding a new enum member lights up every missing handler. | square |
| TypeScript | [Keep Literal Types with satisfies](examples/TypeScript/ts-satisfies-operator.md) | Use satisfies instead of explicit type annotations to preserve autocomplete and literal inference. | tall |
| TypeScript | [Prefer unknown Over any Always](examples/TypeScript/ts-unknown-over-any.md) | Type external JSON and caught errors as unknown so TypeScript forces explicit narrowing before use. | wide |
| TypeScript | [Prevent ID Mix-Ups with Branded Types](examples/TypeScript/ts-branded-types.md) | Tag primitive strings with phantom brand symbols so mismatched domain IDs fail at compile time. | square |
| TypeScript | [Lock Arrays & Objects with as const](examples/TypeScript/ts-as-const-tuples.md) | Mark constant lists as const so one source drives both runtime checks and compile-time unions. | tall |
| TypeScript | [Write Clean Custom Type Guards](examples/TypeScript/ts-type-predicates.md) | Return value is Type predicates so .filter() drops nullish entries with accurate narrowed types. | wide |
| TypeScript | [Master Pick, Omit, Partial, and Record](examples/TypeScript/ts-utility-types.md) | Transform existing interfaces using built-in TypeScript utility types so schemas stay synced. | square |
| TypeScript | [Turn On High-Value tsconfig Flags](examples/TypeScript/ts-strict-tsconfig.md) | Enable strict, noUncheckedIndexedAccess, and exactOptionalPropertyTypes on new TypeScript projects. | tall |
| TypeScript | [Constrain Generics with extends](examples/TypeScript/ts-generics-constraints.md) | Add extends constraints to generic parameters so functions safely access required properties. | wide |
| TypeScript | [Extract Inner Types with infer](examples/TypeScript/ts-infer-keyword.md) | Use conditional types with infer to inspect nested generic shapes automatically. | square |
| TypeScript | [Type Event Names with Template Literals](examples/TypeScript/ts-template-literals.md) | Combine string literal unions to restrict prefixes, suffixes, and dot-separated event keys. | tall |
| TypeScript | [Single Source with z.infer in Zod](examples/TypeScript/ts-zod-infer-schema.md) | Define one Zod schema and derive the static TypeScript type instead of writing both by hand. | wide |
| TypeScript | [Prefer String Unions Over TS Enums](examples/TypeScript/ts-enums-vs-unions.md) | Use plain string literal unions or as const objects instead of runtime TypeScript enums. | square |
| TypeScript | [Guard Dictionary Lookups Safely](examples/TypeScript/ts-no-unchecked-index.md) | Enable noUncheckedIndexedAccess so indexing objects and arrays always forces a missing-value check. | tall |
| TypeScript | [Speed Up Builds with import type](examples/TypeScript/ts-type-only-imports.md) | Use import type so bundlers and Node strip types cleanly without circular runtime imports. | wide |
| TypeScript | [Prevent Accidental Mutations with readonly](examples/TypeScript/ts-readonly-immutability.md) | Mark function input arrays and objects readonly so helpers never mutate caller state unexpectedly. | square |
| TypeScript | [Return Explicit Result Types for Errors](examples/TypeScript/ts-result-pattern.md) | Return discriminated ok/error tuples for expected failures instead of throwing hidden exceptions. | tall |
| TypeScript | [Simplify Polymorphic APIs with Overloads](examples/TypeScript/ts-function-overloads.md) | Use concise overload signatures or discriminated options objects instead of giant union returns. | wide |
| TypeScript | [Transform Whole Objects with Mapped Types](examples/TypeScript/ts-mapped-types.md) | Iterate over keys of an interface using mapped types to keep parallel objects strictly aligned. | square |
| TypeScript | [Extend Request Types Safely via Augmentation](examples/TypeScript/ts-declaration-merging.md) | Use module augmentation in a dedicated .d.ts file instead of sprinkling casts across controllers. | tall |
| TypeScript | [Catch Unawaited Promises with ESLint](examples/TypeScript/ts-no-floating-promises.md) | Turn on @typescript-eslint/no-floating-promises so forgotten await keywords fail CI immediately. | wide |
| TypeScript | [Type JSON.parse Results Safely](examples/TypeScript/ts-json-parse-boundary.md) | Remember JSON.parse returns any by default — always assign to unknown and validate at runtime. | square |
| JavaScript | [Event Loop: Microtasks vs Macrotasks](examples/JavaScript/js-event-loop-microtasks.md) | Understand call stack, microtask queue, and timer queue so async ordering bugs make instant sense. | tall |
| JavaScript | [Promise.all vs Promise.allSettled](examples/JavaScript/js-promise-allsettled.md) | Use Promise.allSettled when one failing request should not discard results from healthy siblings. | wide |
| JavaScript | [Cancel Stale Requests with AbortController](examples/JavaScript/js-abort-controller.md) | Pass AbortController.signal to fetch so outdated responses cancel cleanly instead of overwriting new state. | square |
| JavaScript | [Deep Copy Safely with structuredClone](examples/JavaScript/js-structured-clone.md) | Use built-in structuredClone to copy Dates, Maps, Sets, and circular objects accurately. | tall |
| JavaScript | [?? vs || Default Values](examples/JavaScript/js-nullish-coalescing.md) | Use nullish coalescing (??) so defaults trigger only for null or undefined, never falsy values. | wide |
| JavaScript | [Understand JavaScript Closures](examples/JavaScript/js-closures-stale-state.md) | A closure captures the lexical binding — watch loops, callbacks, and React effects holding old values. | square |
| JavaScript | [When to Use Map Over Plain Objects](examples/JavaScript/js-map-vs-object.md) | Use plain objects for JSON records and Map for frequent additions, deletions, or dynamic keys. | tall |
| JavaScript | [Fast Lookups & Dedup with Set](examples/JavaScript/js-set-deduplication.md) | Convert lookup lists to Set for instant membership checks and clean one-line deduplication. | wide |
| JavaScript | [Format Dates & Money with Intl](examples/JavaScript/js-intl-formatting.md) | Use built-in Intl.NumberFormat and Intl.DateTimeFormat for accurate global currency and dates. | square |
| JavaScript | [Use toSorted, toReversed, and with](examples/JavaScript/js-immutable-array-methods.md) | Prefer ES2023 non-mutating array helpers so shared state stays predictable everywhere. | tall |
| JavaScript | [Group Arrays Cleanly with Object.groupBy](examples/JavaScript/js-object-groupby.md) | Group records by category or status cleanly using built-in Object.groupBy or Map.groupBy. | wide |
| JavaScript | [Debounce vs Throttle Event Handlers](examples/JavaScript/js-debounce-vs-throttle.md) | Debounce waits until typing pauses; throttle fires at most once per interval during continuous motion. | square |
| JavaScript | [Why === Always Beats == in JS](examples/JavaScript/js-equality-coercion.md) | Stick to strict equality (===) and handle explicit conversions clearly at input boundaries. | tall |
| JavaScript | [Never Use async Inside Array.forEach](examples/JavaScript/js-async-for-each-trap.md) | forEach ignores returned promises, letting outer functions finish before async work completes. | wide |
| JavaScript | [Why 0.1 + 0.2 !== 0.3 in JS](examples/JavaScript/js-floating-point-math.md) | IEEE 754 binary floats cannot represent tenths exactly — keep money and totals in integers. | square |
| JavaScript | [Avoid Memory Leaks with WeakMap](examples/JavaScript/js-weakmap-memory.md) | Store per-object caches inside WeakMap so garbage collection reclaims entries automatically. | tall |
| JavaScript | [ESM vs CommonJS Interop Rules](examples/JavaScript/js-esm-vs-cjs.md) | Set type module intentionally, keep extensions explicit in relative ESM imports, and know interop limits. | wide |
| JavaScript | [Process Huge Sequences with Generators](examples/JavaScript/js-generators-lazy.md) | Use generator functions and async generators to stream paginated or large datasets cleanly. | square |
| JavaScript | [Avoid Swallowing Errors in catch](examples/JavaScript/js-try-catch-finally.md) | Empty catch blocks hide outages and turn clear crashes into mysterious downstream state bugs. | tall |
| JavaScript | [Avoid Mutable Date Object Pitfalls](examples/JavaScript/js-temporal-dates.md) | JavaScript Date mutates in place — copy timestamps carefully or adopt modern immutable date libraries. | wide |
| JavaScript | [Build Query Strings with URLSearchParams](examples/JavaScript/js-url-builder.md) | Use URL and URLSearchParams so spaces, symbols, and unicode encode accurately every time. | square |
| JavaScript | [Keep Hot Paths Free of Heavy Proxy Magic](examples/JavaScript/js-proxy-avoid-overuse.md) | Reserve Proxy for small framework abstractions and avoid wrapping tight loops or giant datasets. | tall |
| Node | [Pipe Large Files with stream/promises](examples/Node/node-streams-pipeline.md) | Use stream pipeline() so Node streams chunks with automatic backpressure and error cleanup. | wide |
| Node | [Offload CPU Work to Worker Threads](examples/Node/node-worker-threads.md) | Move heavy synchronous CPU loops off the single event loop into Node worker_threads. | square |
| Node | [Detect Event Loop Blocking Fast](examples/Node/node-event-loop-lag.md) | Monitor monitorEventLoopDelay() and expose p99 lag as a metric alongside HTTP latency. | tall |
| Node | [Catch Unhandled Rejections Cleanly](examples/Node/node-unhandled-rejections.md) | Attach unhandledRejection and uncaughtException handlers so crashes trigger clean restarts. | wide |
| Node | [Load .env Natively in Modern Node](examples/Node/node-env-loading.md) | Use built-in --env-file flag in Node 20.6+ for simpler local development scripts. | square |
| Node | [Use the Built-In node:test Runner](examples/Node/node-test-runner.md) | Leverage node --test and node:assert/strict for lightweight libraries, CLIs, and backend services. | tall |
| Node | [Use node:fs/promises, Never Sync in APIs](examples/Node/node-fs-promises.md) | Replace readFileSync with async fs/promises inside every HTTP route and background worker. | wide |
| Node | [Generate Secure Tokens with node:crypto](examples/Node/node-crypto-random.md) | Use crypto.randomBytes or crypto.randomUUID for every security-sensitive identifier. | square |
| Node | [Build Cross-Platform Paths Safely](examples/Node/node-path-join-resolve.md) | Use path.join and path.resolve so code works cleanly on Linux containers, macOS, and Windows. | tall |
| Node | [Track Node Memory Leaks with Heap Snapshots](examples/Node/node-memory-heapsnapshot.md) | Take snapshots before and after repeating load to spot unbounded Maps, arrays, or listeners. | wide |
| Node | [Hot Restart Dev Servers with --watch](examples/Node/node-watch-mode.md) | Run node --watch during development to restart automatically whenever imported files change. | square |
| Node | [Close Pools Cleanly Before Exit](examples/Node/node-signal-graceful.md) | Share one idempotent shutdown routine so duplicate signals never crash or skip pool teardown. | tall |
| Node | [Pin Node Versions Across Team and CI](examples/Node/node-engines-nvmrc.md) | Commit .nvmrc and package.json engines fields so laptops, Docker, and CI run identical Node majors. | wide |
| Node | [Reuse Undici Agents for High-QPS Fetch](examples/Node/node-undici-fetch.md) | Pass a shared Undici dispatcher to avoid exhausting ephemeral sockets on heavy outbound workloads. | square |
| Node | [Carry requestId via AsyncLocalStorage](examples/Node/node-async-local-storage.md) | Store request IDs and tenant context in AsyncLocalStorage so loggers read them automatically. | tall |
| Node | [Profile Slow Node Routes with --cpu-prof](examples/Node/node-cpu-profiling.md) | Capture a V8 CPU profile during a load test and open the flamegraph in DevTools. | wide |
| Node | [Emit Low-Overhead Logs with Pino](examples/Node/node-pino-fast-logs.md) | Use Pino with redaction paths so structured logs never stall the event loop or leak tokens. | square |
| Node | [Respect Writable Stream Backpressure](examples/Node/node-backpressure-drain.md) | Wait for the drain event when writing fast streams to avoid ballooning Node heap memory. | tall |
| Node | [Hide Internals with package.json exports](examples/Node/node-package-exports.md) | Define an exports map so consumers cannot import private src files you plan to refactor. | wide |
| Node | [Chain Error Context Using Error cause](examples/Node/node-error-cause.md) | Pass { cause: err } when wrapping low-level errors so debugging keeps the full failure chain. | square |
| Node | [Deduplicate Concurrent Calls in Node](examples/Node/node-single-flight-cache.md) | Keep a Map of active promises so bursty callers trigger only one upstream fetch. | tall |
| Node | [Avoid Unnecessary Buffer Copies](examples/Node/node-zero-copy-buffer.md) | Use Buffer.subarray() for views and validate encoding explicitly when converting to strings. | wide |
| React | [Always Clean Up React Effects](examples/React/react-useeffect-cleanup.md) | Return a cleanup function from useEffect whenever subscribing to events, sockets, or timers. | square |
| React | [You Might Not Need useEffect](examples/React/react-avoid-unnecessary-effects.md) | Skip storing filtered lists or full names in separate state synced via useEffect. | tall |
| React | [Why Array Index Breaks React Keys](examples/React/react-key-prop-bugs.md) | Avoid using array index as key on lists that reorder, filter, or delete items. | wide |
| React | [Use Functional Updates for Prev State](examples/React/react-functional-state-update.md) | Pass an updater function (prev => ...) when new state depends on the previous state value. | square |
| React | [Measure Before Adding useMemo](examples/React/react-usememo-wisely.md) | Avoid wrapping every tiny expression in useMemo; profile first with React DevTools Profiler. | tall |
| React | [Split Fast & Slow React Contexts](examples/React/react-context-splitting.md) | Separate frequently changing state from stable dispatch functions into distinct contexts. | wide |
| React | [Isolate Crashes with Error Boundaries](examples/React/react-error-boundaries.md) | Wrap major route sections and widgets in Error Boundaries so one error never breaks the whole app. | square |
| React | [Use <button> Instead of Clickable <div>](examples/React/react-accessible-buttons.md) | Native buttons include Enter/Space handling, focus rings, and proper ARIA roles automatically. | tall |
| React | [Extract Reusable Logic into Custom Hooks](examples/React/react-custom-hooks.md) | Group stateful behavior inside focused use* functions instead of duplicating effect boilerplate. | wide |
| React | [Pick Controlled vs Uncontrolled Inputs](examples/React/react-controlled-vs-uncontrolled.md) | Use controlled state for live validation and uncontrolled FormData or React Hook Form for big forms. | square |
| React | [Coordinate Loading with Suspense](examples/React/react-suspense-loading.md) | Place Suspense boundaries around independent panels so fast data renders while slow panels stream. | tall |
| React | [Render Modals & Tooltips with Portals](examples/React/react-portal-modals.md) | Mount overlays into document.body with createPortal so z-index stacking always works cleanly. | wide |
| React | [Link Labels & Inputs with useId](examples/React/react-useid-a11y.md) | Use React's useId instead of random counters so server and client HTML attributes match. | square |
| React | [Fix Out-of-Order Search Results](examples/React/react-stale-fetch-race.md) | Combine AbortController with a cleanup function inside useEffect so old queries never win. | tall |
| React | [Use useRef for Values That Don't Render](examples/React/react-useref-dom-values.md) | Put mutable values in useRef when changing them should not trigger another React render. | wide |
| React | [Lift State Only as High as Needed](examples/React/react-lifting-state.md) | Keep state local first, lift only to the closest shared parent, and co-locate updates. | square |
| React | [Separate Server State from UI State](examples/React/react-server-state-query.md) | Use TanStack Query or SWR for caching, deduplication, background refetch, and retries. | tall |
| React | [Shrink Initial JS with React.lazy](examples/React/react-lazy-code-split.md) | Lazy-load rarely visited views so initial page load stays fast on slow mobile networks. | wide |
| React | [Why React.memo Breaks with Inline Objects](examples/React/react-memo-props-trap.md) | Inline object and arrow props create fresh references every render, bypassing React.memo. | square |
| React | [Why StrictMode Runs Effects Twice](examples/React/react-strict-mode-why.md) | React StrictMode double-invokes effects only in dev to expose leaks before production. | tall |
| React | [Avoid Prop Drilling with Composition](examples/React/react-composition-children.md) | Use layout slots and children composition before reaching for global state libraries. | wide |
| React | [Make Actions Feel Instant with useOptimistic](examples/React/react-optimistic-ui.md) | Show the expected state right away and roll back automatically if the server rejects it. | square |
| Nextjs | [Server vs Client Components Boundary](examples/Nextjs/next-server-vs-client.md) | Keep data fetching, secrets, and heavy markdown parsers inside Server Components to shrink client JS. | tall |
| Nextjs | [Dynamic SEO Metadata with generateMetadata](examples/Nextjs/next-app-router-metadata.md) | Export generateMetadata from dynamic App Router routes so search engines and previews stay crisp. | wide |
| Nextjs | [Ship Dynamic sitemap.ts and robots.ts](examples/Nextjs/next-sitemap-robots.md) | Generate XML sitemaps and robots.txt directly from App Router route handlers with true dates. | square |
| Nextjs | [Fix Largest Contentful Paint with next/image](examples/Nextjs/next-image-lcp.md) | Set width, height, and priority on above-the-fold hero images while lazy-loading everything below. | tall |
| Nextjs | [Instant Route Feedback with loading.tsx](examples/Nextjs/next-streaming-loading.md) | Add loading.tsx skeletons and Suspense boundaries so navigation feels immediate. | wide |
| Nextjs | [Build Clean API Route Handlers](examples/Nextjs/next-route-handlers.md) | Keep REST handlers thin: parse with Zod, call a domain service, and return proper status codes. | square |
| Nextjs | [Always Authorize Inside Server Actions](examples/Nextjs/next-server-actions-auth.md) | Server Actions are public HTTP POST endpoints — validate input and verify user auth inside every one. | tall |
| Nextjs | [On-Demand Revalidation with revalidateTag](examples/Nextjs/next-cache-revalidation.md) | Tag cached fetches and invalidate only affected pages when content changes in your CMS or DB. | wide |
| Nextjs | [Handle Failures Cleanly with error.tsx](examples/Nextjs/next-error-boundaries.md) | Add error.tsx inside App Router segments and global-error.tsx at root for graceful recovery. | square |
| Nextjs | [Zero Layout Shift Fonts with next/font](examples/Nextjs/next-font-optimization.md) | Load Inter or Geist through next/font to eliminate FOIT flashes and external privacy requests. | tall |
| Nextjs | [Stop Server Waterfalls with Promise.all](examples/Nextjs/next-parallel-fetch.md) | Kick off user, posts, and stats queries together instead of awaiting them one after another. | wide |
| Nextjs | [Keep Middleware Tiny and Fast](examples/Nextjs/next-middleware-limits.md) | Edge middleware runs on every matched request — restrict matcher paths and keep logic lightweight. | square |
| Nextjs | [Never Leak Secrets via NEXT_PUBLIC_](examples/Nextjs/next-env-public-trap.md) | Only prefix genuinely public values with NEXT_PUBLIC_; keep API keys strictly server-only. | tall |
| Nextjs | [Keep Heavy Editors Out of Initial Load](examples/Nextjs/next-dynamic-imports.md) | Load browser-only heavy components with ssr: false inside client boundaries for smaller initial JS. | wide |
| Nextjs | [Return Real 404s with notFound()](examples/Nextjs/next-not-found-seo.md) | Call notFound() when dynamic slugs miss in the database and style a helpful not-found.tsx page. | square |
| Nextjs | [Use 301 Permanent Redirects When Moving URLs](examples/Nextjs/next-redirects-permanent.md) | Configure permanent redirects in next.config so backlinks pass authority straight to the new path. | tall |
| Nextjs | [Escape < Inside JSON-LD Script Tags](examples/Nextjs/next-json-ld-escape.md) | Always replace < with \u003c before rendering JSON-LD via dangerouslySetInnerHTML. | wide |
| Nextjs | [Organize Layouts with Route Groups](examples/Nextjs/next-route-groups.md) | Wrap folder names in parentheses like (marketing) to share layouts without changing the URL. | square |
| Nextjs | [Set Security Headers in next.config](examples/Nextjs/next-headers-security.md) | Configure response headers once in next.config so every route inherits strong browser defaults. | tall |
| Nextjs | [Deduplicate Server Reads with React cache](examples/Nextjs/next-cache-function.md) | Wrap data getters in React cache() so layout, page, and metadata share one single DB query. | wide |
| Nextjs | [Pre-Render Docs Fast with generateStaticParams](examples/Nextjs/next-static-params.md) | Enumerate static paths at build time so content pages serve straight from edge cache. | square |
| Nextjs | [Catch Accidental Client Bloat Early](examples/Nextjs/next-bundle-analyzer.md) | Run the bundle analyzer before shipping to spot huge icon packs, moment.js, or server leaks. | tall |
| Python | [Catch Bugs Early with Python Type Hints](examples/Python/py-type-hints-strict.md) | Add explicit type annotations on function signatures so IDE refactors and CI catch mismatches early. | wide |
| Python | [Validate Config with Pydantic Settings](examples/Python/py-pydantic-settings.md) | Parse env vars into one validated BaseSettings class so missing secrets fail fast at boot. | square |
| Python | [Run Async I/O Concurrently with gather](examples/Python/py-asyncio-gather.md) | Use asyncio.gather or TaskGroup so multiple network calls overlap safely on the event loop. | tall |
| Python | [Fast Reproducible Python with uv](examples/Python/py-venv-uv-fast.md) | Use uv to manage Python versions, virtual environments, and deterministic lockfiles across CI. | wide |
| Python | [Fix Python's Mutable Default Argument Bug](examples/Python/py-mutable-default-arg.md) | Default lists evaluate once at definition time and leak state across every call. | square |
| Python | [Close Files & Locks with Context Managers](examples/Python/py-context-managers.md) | Wrap files, DB cursors, and temp dirs in with statements so resources never leak on errors. | tall |
| Python | [Lighter Objects with dataclass(slots=True)](examples/Python/py-dataclasses-slots.md) | Use frozen slotted dataclasses for immutable value objects with clear __repr__ and equality. | wide |
| Python | [Stream Huge Files with Python Generators](examples/Python/py-generators-memory.md) | Yield one row at a time with generator expressions instead of loading entire files into lists. | square |
| Python | [Share Auth & DB Sessions via FastAPI Depends](examples/Python/py-fastapi-depends.md) | Inject authenticated users and scoped DB sessions cleanly with FastAPI dependency injection. | tall |
| Python | [Replace 4 Linters with One Fast Ruff Tool](examples/Python/py-ruff-lint-format.md) | Use Ruff to replace flake8, isort, black, and pyupgrade with a single fast binary. | wide |
| Python | [Write Clean Reusable pytest Fixtures](examples/Python/py-pytest-fixtures.md) | Use scoped pytest fixtures with yield teardown so tests stay isolated and concise. | square |
| Python | [Replace print() with Structured Python Logging](examples/Python/py-logging-not-print.md) | Configure Python logging or structlog with JSON output so ops tools index every field. | tall |
| Python | [Avoid shell=True in Python subprocess](examples/Python/py-subprocess-safe.md) | Never pass shell=True with formatted strings to subprocess.run; always pass explicit argv lists. | wide |
| Python | [Parameterize SQL Queries in psycopg](examples/Python/py-sql-placeholders.md) | Pass query parameters as a tuple to cursor.execute instead of using f-strings. | square |
| Python | [Avoid KeyError Spam with dict.get & Counter](examples/Python/py-dict-get-setdefault.md) | Use .get(), collections.Counter, and defaultdict to remove verbose key-existence checks. | tall |
| Python | [Replace os.path Clutter with pathlib.Path](examples/Python/py-pathlib-paths.md) | Use Path division operators and .read_text(encoding='utf-8') for readable cross-platform code. | wide |
| Python | [Memoize Pure Functions with lru_cache](examples/Python/py-lru-cache.md) | Decorate pure deterministic helpers with @functools.lru_cache(maxsize=...) while bounding memory. | square |
| Python | [Catch Specific Exceptions, Not Bare except:](examples/Python/py-exception-specific.md) | Name the exact exception classes you expect so unexpected bugs crash loudly and visibly. | tall |
| Python | [Loop Cleanly with enumerate and zip](examples/Python/py-enumerate-zip.md) | Use enumerate() for indices and zip(..., strict=True) to pair matching sequences safely. | wide |
| Python | [Use secrets, Not random, for Tokens](examples/Python/py-secrets-module.md) | Use Python's built-in secrets module whenever predicting a value would break security. | square |
| Testing | [Structure Tests with Arrange, Act, Assert](examples/Testing/test-aaa-pattern.md) | Separate setup, execution, and assertions with blank lines so reviewers spot intent instantly. | tall |
| Testing | [Balance the Testing Pyramid](examples/Testing/test-pyramid-balance.md) | Keep business logic in fast unit tests, DB/API checks in integration tests, critical flows in E2E. | wide |
| Testing | [Eliminate Flaky Time Tests with Fake Clocks](examples/Testing/test-clock-mocking.md) | Inject clocks or use fake timers so expiry, billing, and midnight tests pass every day of the year. | square |
| Testing | [Test Real Postgres with Testcontainers](examples/Testing/test-testcontainers-db.md) | Spin up a disposable real PostgreSQL container inside integration tests instead of mocking SQL. | tall |
| Testing | [Test Behavior, Not Implementation Details](examples/Testing/test-behavior-not-impl.md) | Assert public outputs and user-visible outcomes instead of private helper call counts. | wide |
| Testing | [Use Resilient Playwright Role Locators](examples/Testing/test-playwright-locators.md) | Query buttons and inputs by ARIA role and accessible label instead of fragile DOM selectors. | square |
| Testing | [Cover Edge Cases with Table-Driven Tests](examples/Testing/test-edge-cases-table.md) | Parametrize one test template across dozens of inputs instead of copy-pasting ten tests. | tall |
| Testing | [Avoid Blind Giant Snapshot Tests](examples/Testing/test-snapshot-discipline.md) | Reserve snapshots for tiny serialized structures; avoid auto-updating huge UI dumps without reading. | wide |
| Testing | [Isolate Tests From Shared Mutable State](examples/Testing/test-isolation-state.md) | Reset databases, global singletons, and env vars cleanly between tests so order never matters. | square |
| Testing | [Find Weak Tests with Mutation Testing](examples/Testing/test-mutation-testing.md) | Run Stryker or mutmut occasionally on critical logic to spot assertions that pass unconditionally. | tall |
| Testing | [Mock Only External Boundaries](examples/Testing/test-mock-boundary-only.md) | Stub Stripe, SMTP, and third-party HTTP via MSW or fakes — avoid mocking your own pure functions. | wide |
| Testing | [Always Write the Failing Test First on Bugs](examples/Testing/test-regression-bug-first.md) | Reproduce the reported bug in an automated test, watch it fail, then apply the minimal fix. | square |
| Testing | [Use Deterministic Seeds for Random Tests](examples/Testing/test-seed-deterministic.md) | Seed random generators and print the failing seed so any CI failure replays identically locally. | tall |
| Testing | [Smoke-Test Latency Under Load with k6](examples/Testing/test-load-k6-baseline.md) | Script realistic traffic ramps in k6 with hard p95 thresholds checked against staging. | wide |
| Testing | [Catch A11y Regressions with axe-core](examples/Testing/test-accessibility-axe.md) | Run automated axe checks inside Playwright tests to catch common accessibility issues continuously. | square |
| Testing | [Shard Slow Playwright Suites Across CI](examples/Testing/test-ci-shard-e2e.md) | Split E2E specs into matrix shards so every PR gets full browser feedback fast. | tall |
| Testing | [Test Migrations Up and Down in CI](examples/Testing/test-migration-roundtrip.md) | Apply all schema migrations from scratch and run smoke queries on every pull request. | wide |
| Testing | [Focus Coverage on Critical Paths](examples/Testing/test-coverage-focus.md) | Track branch coverage on payments, auth, permissions, and core algorithms instead of vanity metrics. | square |
| DevOps | [Gradual Canary Rollouts Explained](examples/DevOps/devops-canary-rollout.md) | Shift a small slice of live traffic to the new version, watch errors and latency, then promote. | tall |
| DevOps | [Find the Exact Breaking Commit with git bisect](examples/DevOps/devops-git-bisect.md) | Use git bisect with an automated test command to locate regressions effortlessly. | wide |
| DevOps | [Work on Two Branches with git worktree](examples/DevOps/devops-git-worktree.md) | Check out a second branch into a sibling folder sharing the same Git history and objects. | square |
| DevOps | [Recover Lost Commits with git reflog](examples/DevOps/devops-git-reflog.md) | Check git reflog to jump back to any commit SHA Git touched in the last thirty days. | tall |
| DevOps | [Protect main with Required CI Checks](examples/DevOps/devops-branch-protection.md) | Require passing tests, code review approval, and linear up-to-date branches on main. | wide |
| DevOps | [Route Reviews Automatically with CODEOWNERS](examples/DevOps/devops-codeowners.md) | Add a .github/CODEOWNERS file so sensitive directories auto-request the right team on PRs. | square |
| DevOps | [Tame Dependency Noise with Renovate Groups](examples/DevOps/devops-renovate-grouping.md) | Group related npm or Docker patch updates so CI runs once and reviewers stay happy. | tall |
| DevOps | [Keep Incident Runbooks Beside the Service](examples/DevOps/devops-runbook-as-code.md) | Store concise runbooks right in the repo with exact commands, checks, and escalation contacts. | wide |
| DevOps | [Ship Faster with Trunk-Based Development](examples/DevOps/devops-trunk-based-dev.md) | Merge small, reversible commits behind feature flags to eliminate painful merge conflicts. | square |
| DevOps | [Promote One Artifact Dev to Prod](examples/DevOps/devops-artifact-promotion.md) | Build once, tag by immutable commit SHA, test in staging, and promote the exact same image to prod. | tall |
| DevOps | [Test Multiple Node Versions with Matrix](examples/DevOps/devops-gha-matrix-builds.md) | Define a GitHub Actions strategy.matrix to test OS and runtime combos simultaneously. | wide |
| DevOps | [Skip Heavy CI Jobs on Docs-Only PRs](examples/DevOps/devops-gha-path-filters.md) | Avoid running full Docker and database tests when a pull request only edits Markdown docs. | square |
| DevOps | [Automate Changelogs & Tags on Merge](examples/DevOps/devops-semantic-releases.md) | Generate tags, changelogs, and release notes straight from merged PRs in CI. | tall |
| DevOps | [Define Real RPO and RTO Targets](examples/DevOps/devops-disaster-recovery-rpo-rto.md) | Agree how much data loss (RPO) and downtime (RTO) a service tolerates before designing DR. | wide |
| DevOps | [Run Smooth Weekly On-Call Handoffs](examples/DevOps/devops-oncall-handoff.md) | End every rotation with a 15-minute review of pages fired, noisy alerts deleted, and open risks. | square |
| DevOps | [Write PR Descriptions Reviewers Love](examples/DevOps/devops-pr-description.md) | Give reviewers the goal, key trade-offs, rollback plan, and proof of verification up front. | tall |
| Observability | [Turn Uptime Goals into Error Budgets](examples/Observability/obs-slo-error-budgets.md) | Track remaining monthly error budget so teams ship fast when healthy and harden when burning fast. | wide |
| Observability | [Pick RED for Services and USE for Hardware](examples/Observability/obs-red-vs-use.md) | Monitor Rate, Errors, Duration on APIs and Utilization, Saturation, Errors on CPUs, disks, and pools. | square |
| Observability | [Why Averages Lie About API Latency](examples/Observability/obs-percentiles-not-avg.md) | A 50ms average can easily hide 10% of users waiting four full seconds for checkout. | tall |
| Observability | [Use Log Levels Consistently](examples/Observability/obs-log-levels-discipline.md) | Stop logging expected 404s or validation errors at ERROR level so real bugs stand out. | wide |
| Observability | [Stop Metric Cardinality Explosions](examples/Observability/obs-cardinality-metrics.md) | High-cardinality labels explode time-series memory and crash monitoring stacks. | square |
| Observability | [Forward traceparent Headers Automatically](examples/Observability/obs-trace-context-w3c.md) | Propagate standard W3C traceparent headers through API calls, SQS messages, and cron jobs. | tall |
| Observability | [Catch Broken Flows with Synthetic Checks](examples/Observability/obs-synthetic-canaries.md) | Run scripted synthetic probes externally so real user-facing outages trigger before complaints arrive. | wide |
| Observability | [Route Telemetry via the OTel Collector](examples/Observability/obs-otel-collector.md) | Send OTLP traces and metrics to a local collector that batches, scrubs PII, and exports flexibly. | square |
| Observability | [Keep Every Error Trace with Tail Sampling](examples/Observability/obs-tail-sampling.md) | Sample boring fast 200 OK traces lightly while keeping 100% of errors and high-latency outliers. | tall |
| Observability | [Design Incident Dashboards That Answer Fast](examples/Observability/obs-dashboard-design.md) | Order every dashboard top-to-bottom: traffic/errors, latency, dependencies, then CPU/RAM. | wide |
| Observability | [Page on Fast SLO Burn Rates](examples/Observability/obs-alert-burn-rates.md) | Combine short and long rolling windows so pages fire only when error budget is draining fast. | square |
| Observability | [Catch Hidden CPU Loops with Continuous Profiling](examples/Observability/obs-continuous-profiling.md) | Run eBPF or language profilers continuously to spot regressions shipped in last week's deploy. | tall |
| Observability | [Measure Real User Core Web Vitals](examples/Observability/obs-rum-core-vitals.md) | Collect lightweight field metrics via web-vitals because fast laptops lie about real phone speed. | wide |
| Observability | [Trim Debug Noise Without Losing Errors](examples/Observability/obs-log-sampling.md) | Skip /healthz access logs and sample routine successes while keeping 100% of warnings and errors. | square |
| Observability | [Link Logs, Metrics, and Traces Together](examples/Observability/obs-correlate-three-pillars.md) | Embed traceId in logs, exemplars in metrics, and deploy versions in all three pillars. | tall |
| SystemDesign | [Offload Static & Public Reads with a CDN](examples/SystemDesign/sd-cdn-edge-caching.md) | Put a CDN in front of S3, images, and public API GETs to slash origin load and RTT. | wide |
| SystemDesign | [Protect Downstreams with Bounded Queues](examples/SystemDesign/sd-backpressure-queues.md) | Put explicit max depths on queues and worker pools so slow dependencies shed excess load safely. | square |
| SystemDesign | [Isolate Failures with the Bulkhead Pattern](examples/SystemDesign/sd-bulkhead-isolation.md) | Split pools per external dependency so one stalled email provider never starves checkout traffic. | tall |
| SystemDesign | [Design UIs for Eventual Consistency](examples/SystemDesign/sd-eventual-consistency.md) | Accept brief sync lag on search, feeds, and emails while keeping financial writes strictly atomic. | wide |
| SystemDesign | [Practical CAP Theorem Without Jargon](examples/SystemDesign/sd-cap-theorem-practical.md) | During a split, choose rejecting writes (CP) for balances or accepting divergent writes (AP) for carts. | square |
| SystemDesign | [Balance Shards with Consistent Hashing](examples/SystemDesign/sd-consistent-hashing.md) | Use a hash ring with virtual nodes so scaling a cluster from 4 to 5 nodes avoids wiping every key. | tall |
| SystemDesign | [Avoid Split Brain in Leader Election](examples/SystemDesign/sd-leader-election.md) | Ensure only one node acts as active leader at a time using monotonic fencing tokens on writes. | wide |
| SystemDesign | [When CQRS Helps (and When It Overkill)](examples/SystemDesign/sd-cqrs-when.md) | Keep one model for normal CRUD; split read projections only when reporting or search needs different layouts. | square |
| SystemDesign | [Handle Multi-Service Workflows with Sagas](examples/SystemDesign/sd-saga-pattern.md) | Break cross-service orders into local transactions paired with explicit undo steps on failure. | tall |
| SystemDesign | [Skip Disk Lookups Fast with Bloom Filters](examples/SystemDesign/sd-bloom-filters.md) | Use Bloom filters in caches, databases, and blocklists to short-circuit negative lookups cheaply. | wide |
| SystemDesign | [Fan-Out on Write vs Read for Feeds](examples/SystemDesign/sd-fanout-write-vs-read.md) | Push normal users' posts into follower inboxes on write; merge celebrity posts dynamically on read. | square |
| SystemDesign | [Distributed Rate Limiting with Redis](examples/SystemDesign/sd-rate-limit-distributed.md) | Keep rate limit counters in Redis rather than local RAM so horizontal scaling never multiplies quotas. | tall |
| SystemDesign | [Stay Alive Under 10x Spikes with Load Shedding](examples/SystemDesign/sd-load-shedding.md) | Reject optional recommendations or exports first while keeping checkout and login healthy. | wide |
| SystemDesign | [Measure Durations with Monotonic Clocks](examples/SystemDesign/sd-monotonic-time.md) | Use performance.now() or time.monotonic() for elapsed durations; reserve wall clocks for timestamps. | square |
| Linux | [Find What Is Listening on Port 3000](examples/Linux/linux-ss-ports.md) | Use ss -tulpn to spot bound ports, owning PIDs, and stray dev servers in milliseconds. | tall |
| Linux | [Debug Slow APIs with curl Timing Breakdown](examples/Linux/linux-curl-debug.md) | Pass a write-out format to curl to see exactly which phase stalled an HTTP request. | wide |
| Linux | [Fix Disk Full Outages Fast with df & du](examples/Linux/linux-disk-full-du.md) | Check df -h, locate top folders via du, and look for unlinked giant files held open with lsof. | square |
| Linux | [Run Reliable Daemons with systemd](examples/Linux/linux-systemd-service.md) | Write a minimal systemd unit file with Restart=on-failure, User=, and MemoryMax= limits. | tall |
| Linux | [Slice Service Logs Fast with journalctl](examples/Linux/linux-journalctl-logs.md) | Use journalctl --since and -p err to jump straight to relevant failures during server triage. | wide |
| Linux | [Harden SSH Servers in Five Lines](examples/Linux/linux-ssh-hardening.md) | Enforce key-only SSH login and Ed25519 keys — or drop port 22 completely with SSM/Tailscale. | square |
| Linux | [Read chmod & Ownership Safely (No 777)](examples/Linux/linux-file-permissions.md) | Use 600 for private keys, 644 for configs, and 755 for executables owned by the right user. | tall |
| Linux | [Query API JSON Fast with jq](examples/Linux/linux-jq-json-cli.md) | Pipe curl or log files into jq instead of writing throwaway scripts to inspect payloads. | wide |
| Linux | [Start Bash Scripts with set -euo pipefail](examples/Linux/linux-bash-strict-mode.md) | Add strict flags at line 2 of every shell script so errors, unset vars, and pipe failures stop immediately. | square |
| Linux | [Sync Backups Safely with rsync --dry-run](examples/Linux/linux-rsync-safe.md) | Use rsync -avh --dry-run with trailing slashes checked carefully before executing real syncs. | tall |
| Linux | [Debug DNS Propagation with dig +short](examples/Linux/linux-dig-dns-check.md) | Query authoritative nameservers with dig instead of blaming your browser cache. | wide |
| Linux | [Pack & Inspect Archives with tar](examples/Linux/linux-tar-archives.md) | Create compressed backups safely and always list contents before extracting untrusted archives. | square |
| Linux | [Fix Broken Cron Jobs Cleanly](examples/Linux/linux-cron-gotchas.md) | Cron runs with a tiny environment — always wrap jobs in flock and log stdout/stderr explicitly. | tall |
| Linux | [Verify If Linux OOM Killer Killed Your App](examples/Linux/linux-oom-killer-check.md) | Read kernel ring buffer logs to confirm Out-Of-Memory kills (exit code 137) right away. | wide |
| Frontend | [Pick CSS Grid vs Flexbox Without Guessing](examples/Frontend/fe-css-grid-vs-flex.md) | Stop fighting margin hacks — let Grid handle page tracks and Flexbox handle bars and items. | square |
| Frontend | [Respect prefers-reduced-motion in CSS](examples/Frontend/fe-prefers-reduced-motion.md) | Disable jarring parallax and bounce effects automatically when users enable reduced motion. | tall |
| Frontend | [Stop Layout Shifts with CSS aspect-ratio](examples/Frontend/fe-aspect-ratio-cls.md) | Set aspect-ratio on cards and video embeds so text never jumps while media downloads. | wide |
| Frontend | [Fix Mobile 100vh Cutoff with 100dvh](examples/Frontend/fe-dvh-mobile-height.md) | Replace 100vh with 100dvh (dynamic viewport height) on full-screen app shells and modals. | square |
| Frontend | [Fluid Responsive Headings with clamp()](examples/Frontend/fe-css-clamp-type.md) | Use clamp(min, preferred, max) so headings look crisp on phones, tablets, and wide monitors. | tall |
| Frontend | [Speed Up Page Loads with preload & defer](examples/Frontend/fe-defer-preload-lcp.md) | Load critical LCP assets eagerly with fetchpriority=high and keep non-essential scripts deferred. | wide |
| Frontend | [Keep Keyboard Outlines with :focus-visible](examples/Frontend/fe-focus-visible-css.md) | Never remove outline: none globally — style crisp :focus-visible indicators instead. | square |
| Frontend | [Use Semantic Landmarks Before Div Soup](examples/Frontend/fe-semantic-html.md) | Wrap pages in header, nav, main, article, section, and footer elements instead of nested divs. | tall |
| Frontend | [Know When Not to Use localStorage](examples/Frontend/fe-localstorage-limits.md) | Keep localStorage strictly for tiny non-sensitive UI preferences like theme or sidebar width. | wide |
| Frontend | [Lazy-Load & Animate with IntersectionObserver](examples/Frontend/fe-intersection-observer.md) | Trigger lazy images or reveal effects cleanly without firing math on every scroll pixel. | square |
| Frontend | [Design Friendly Accessible Form Errors](examples/Frontend/fe-form-validation-ux.md) | Validate on submit or blur (not every keystroke) and link error text right to the input. | tall |
| Frontend | [Prevent Dark Mode Flash on Load](examples/Frontend/fe-dark-mode-no-flash.md) | Set data-theme on <html> before CSS paints so dark-mode visitors never get blinded by a white flash. | wide |
| Frontend | [Shrink Page Weight with WebP and AVIF](examples/Frontend/fe-webp-avif-images.md) | Export hero photos as WebP or AVIF with sensible max widths instead of raw 4MB camera PNGs. | square |
| Frontend | [Stop Long URLs Breaking Mobile Layouts](examples/Frontend/fe-overflow-wrap.md) | Fix horizontal overflow caused by long tokens, code paths, or URLs inside narrow flex/grid items. | tall |

## From the terminal

```bash
npx @cybertechmind/md2magic-video@latest film.md
```

opens a film and follows every change to the file. `check` names each mistake with its line, `make` writes the MP4 without a window (with `--srt` also the subtitles as a file, for YouTube and others), and `mcp` gives all of it to Claude Code and other AI tools. [All commands](packages/md2video/README.md).

## Versions

A video changes when its file changes, and nothing else changes it.

- **Every MP4 has its text inside.** Open the video in md2video, or run `md2video source film.mp4`, and you have the Markdown again. `source: false` leaves it out.
- **See what changed.** Changes in the app shows each scene before and now: since the last video, since any commit in Git, or against another file. `md2video changes` says it in words.
- **Know when a video is old.** `md2video check` says when the MP4 beside a film was made from an older version, and `make` does nothing when nothing changed.
- **An old file keeps its look.** `version: 1` in the file holds it to the animations that it was written for.

## Diagrams and slides

A block marked `md2arch` becomes a cloud architecture, a workflow, a sequence or a database diagram that builds itself, and the camera follows the voice. A block marked `md2slides` is a slide of any deck; the app has the slides of md2slides to choose from. Pictures, videos and music of your own go in by name: `![The new page](demo.mp4)`. There are 24 animations, and a gallery that finds one by what you want to show.

The search uses the small table of word meanings from md2slides (3.8 MB, made from [potion-base-8M](https://huggingface.co/minishlab/potion-base-8M), MIT). It runs in the browser and in the terminal.

## Work on md2video

Node.js 22.19 or newer:

```bash
git clone https://github.com/moovendhan-v/Md2Magic.git && cd Md2Magic
```

```bash
npm run rush -- install --to md2video && cd apps/md2video && npm run dev
```

Then open <http://localhost:4860>. You have to be online for the voice, the diagrams and the slides, because md2arch and md2slides draw them inside your browser.

## Browsers

| | Play | Download MP4 |
| --- | --- | --- |
| Chrome, Edge | Yes | Yes |
| Safari | Yes | From version 26 |
| Firefox on a computer | Yes | From version 130 |

The film begins to play while its voice is still being made. There are two kinds of voices:

- **Fast**: Eleanor, Otis, Edith and Frank, by [Kitten TTS 2 Pico](https://huggingface.co/KittenML/kitten-tts-2-pico). They are made faster than they speak.
- **Most natural**: Heart, Michael, Emma and George, by [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M). They load about 90 MB, once, and many computers need longer for a sentence than it lasts.

Both stay in the browser after the first time.

## Add an animation

What comes next is in [the plan](docs/plan.md).

Each animation is one folder in [`src/animations`](src/animations). [CONTRIBUTING.md](CONTRIBUTING.md) shows how to add yours.

## Licence

[MIT](LICENSE). The music was made for Md2Magic. [Mediabunny](https://mediabunny.dev) writes the MP4 and has the licence MPL-2.0. Its sound encoder for browsers without one is made from FFmpeg.
