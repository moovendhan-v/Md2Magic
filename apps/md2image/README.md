# md2image

Write Markdown, and your browser draws the images: LinkedIn posts and carousels, Instagram posts and stories, YouTube thumbnails, blog covers, link previews and long infographics.

![Images that md2image made](docs/images.png)

- **One file is the source.** Change a word, and every size is drawn again. Keep it in Git beside your code.
- **A blog post becomes an infographic.** Paste it, and its main points become one long image or a carousel. [md2video](https://md2video.cybertechmind.com) makes a video of the same file.
- **Change it in the image.** Click the words, drag an arrow, an icon or a picture to its place, and choose another layout or style. Every change is one line of the Markdown, so your AI and the command can write it too.
- **Every size has its own layout.** Nothing is cut or stretched, and a story keeps free what the app covers.
- **No server.** Your browser draws everything. Your text and your pictures are not uploaded to us.
- **AI writes, md2image draws.** Give [the guide](docs/guide.md) to ChatGPT, Claude or any other AI with your topic, and paste in what comes back.
- **Part of a family.** Diagrams come from [md2arch](https://md2arch.cybertechmind.com), and slides from [md2slides](https://md2slides.cybertechmind.com).

## A file

````markdown
---
app: md2image
title: Before you merge
sizes: carousel, story, linkedin
background: glow
handle: "@yourname"
---

# Four questions before you **merge**

@label Code review

## Does the test fail without the change?

- :circle-check: Yes: Then it tests something
- :circle-x: No: Then write another one

```caption
Four questions that I ask before I merge. Which one would you add?
```
````

[How to write a file](docs/guide.md) has all sizes, layouts and settings. See [examples](examples) for the original designs.

## Image templates

Open **Design → Ready designs** and search by title, genre or size. Try `Food` for a recipe card or `carousel` for a post with several pages. Choose a design to replace the current post. Undo brings it back.

Each file includes a caption. Edit the headings and the text inside the `caption` block, then change `sizes` to export for other platforms.

Search by the problem, too. Try `intermittent CI failure` or `query latency`. With MCP, `find_image_template` returns short descriptions and theme settings. Pass one result’s `id` to `get_image_template` to read the full Markdown.

| Genre | Template | When to pick it | Sizes |
| --- | --- | --- | --- |
| Engineering | [Rename an API field safely](examples/Engineering/api-migration.md) | Guide clients through a versioned API field rename with compatibility tests and a retirement checklist. | linkedin |
| Engineering | [Choose where search runs](examples/Engineering/design-decision.md) | Compare local and server search for an offline app and record how to test the decision. | carousel |
| Engineering | [Fix a flaky save test](examples/Engineering/flaky-test.md) | Reproduce a timing failure in Playwright and replace a fixed sleep with a retrying assertion. | carousel |
| Engineering | [Clean up a React listener](examples/Engineering/memory-leak.md) | Show how to remove a React event listener and check for callbacks after unmount. | linkedin, blog |
| Engineering | [Roll back a checkout release](examples/Engineering/rollback.md) | Give responders a one-page checklist for reversing a checkout rollout and verifying payment recovery. | slide, square |
| Engineering | [Speed up an orders query](examples/Engineering/slow-query.md) | Diagnose a slow PostgreSQL orders query and compare execution plans before and after adding a composite index. | infographic, carousel |
| Backend | [Circuit breaker pattern explained](examples/Backend/circuit-breaker-pattern.md) | Explain closed, open, and half-open circuit breaker states to stop cascading microservice failures. | carousel |
| Backend | [HTTP status codes done right](examples/Backend/http-status-codes.md) | Map API errors to accurate 4xx and 5xx HTTP status codes instead of returning 200 OK for failures. | linkedin, carousel |
| Backend | [Rate limiting algorithms compared](examples/Backend/rate-limiting-algorithms.md) | Compare fixed window, sliding log, and token bucket rate limiters with code and response headers. | carousel |
| Backend | [REST vs GraphQL vs gRPC](examples/Backend/rest-vs-graphql-vs-grpc.md) | Compare REST, GraphQL, and gRPC side by side so teams pick the right API style for each caller. | carousel, slide |
| Backend | [Verify webhook signatures with HMAC](examples/Backend/webhook-signature-verify.md) | Show how to verify webhook HMAC signatures on raw request bytes using constant-time comparison. | carousel, blog |
| Cloud | [AWS VPC public vs private subnets](examples/Cloud/aws-vpc-subnets.md) | Map load balancers, app containers, and databases across public and private AWS VPC subnets. | infographic, carousel |
| DevOps | [Speed up slow CI pipelines](examples/DevOps/ci-pipeline-speed.md) | Speed up slow CI pipelines with lockfile caching, parallel jobs, path filters, and stale-run cancellation. | linkedin, infographic |
| DevOps | [Git merge vs squash vs rebase](examples/DevOps/git-rebase-vs-merge.md) | Compare merge commits, squash merges, and rebasing so teams keep Git history readable and safe. | linkedin, x |
| Security | [Five OWASP checks before deploy](examples/Security/owasp-top-checks.md) | Give backend developers a five-point pre-deploy checklist covering access control, injection, and headers. | carousel |
| Security | [Leaked secret in Git response](examples/Security/secrets-in-git.md) | Walk through emergency steps after committing an API key: rotate first, check logs, and clean history. | story, instagram |
| Cloud | [Speed up apps with CloudFront caching](examples/Cloud/aws-cloudfront-caching.md) | Tune CloudFront cache keys, TTLs, and versioned assets so edge hit ratios stay high and origins stay quiet. | carousel, blog |
| Cloud | [Secrets Manager vs SSM Parameter Store](examples/Cloud/aws-secrets-vs-ssm.md) | Compare AWS Secrets Manager and SSM Parameter Store on rotation, encryption, cost, and config usage. | linkedin, carousel |
| Cloud | [EventBridge vs SNS vs SQS on AWS](examples/Cloud/aws-eventbridge-vs-sns-sqs.md) | Choose between EventBridge, SNS, and SQS on AWS for point-to-point queues, fan-out, and event routing. | infographic, carousel |
| Cloud | [Pick the right Route 53 policy](examples/Cloud/aws-route53-routing.md) | Pick the right Amazon Route 53 DNS routing policy: simple, weighted, latency, failover, or geolocation. | carousel |
| Cloud | [Stop OOMKills in Kubernetes pods](examples/Cloud/k8s-requests-vs-limits.md) | Stop OOMKills and CPU throttling by sizing Kubernetes requests and limits accurately for production pods. | linkedin, x |
| Cloud | [Order your Dockerfile for instant cache hits](examples/Cloud/docker-layer-caching.md) | Speed up Docker builds by ordering Dockerfile instructions from least-changed to most-changed for cache hits. | carousel |
| Databases | [Kill the N+1 query performance bug](examples/Databases/postgres-n-plus-one.md) | Spot and eliminate N+1 database query loops using SQL JOINs, IN batching, or eager loading. | carousel, blog |
| Databases | [SQL JOINs on one cheat sheet](examples/Databases/sql-joins-visual-guide.md) | Quick cheat sheet comparing INNER, LEFT, RIGHT, and FULL OUTER SQL joins with null behavior. | linkedin, square |
| Databases | [Scale your database in the right order](examples/Databases/database-sharding-vs-replicas.md) | Scale databases in order: indexing first, read replicas second, partitioning third, sharding last. | carousel |
| Databases | [Why Postgres needs VACUUM](examples/Databases/postgres-vacuum-bloat.md) | Understand PostgreSQL MVCC dead tuples, why autovacuum matters, and how to inspect table bloat safely. | carousel |
| Databases | [ACID properties in plain English](examples/Databases/acid-properties-summary.md) | Explain Atomicity, Consistency, Isolation, and Durability with concrete payment transfer examples. | instagram, linkedin |
| Security | [Secure SPAs with OAuth2 + PKCE](examples/Security/oauth2-pkce-flow.md) | Secure single-page apps and mobile OAuth2 logins with Authorization Code + PKCE instead of the implicit flow. | carousel, slide |
| Security | [Mutual TLS (mTLS) for zero trust](examples/Security/mtls-zero-trust.md) | Explain mutual TLS (mTLS) where both client and server verify X.509 certificates for zero-trust service calls. | carousel |
| Security | [Harden your npm supply chain](examples/Security/supply-chain-lockfiles.md) | Reduce npm and dependency supply chain risk with lockfiles, npm ci, pinned versions, and install script checks. | linkedin, carousel |
| Security | [Store API keys the right way](examples/Security/api-key-storage-best-practices.md) | Design customer API keys like Stripe and GitHub: prefix for scanning, show once, hash at rest, and revoke cleanly. | carousel |
| Security | [Never let a TLS cert expire in prod](examples/Security/tls-certificate-rotation.md) | Stop surprise HTTPS outages by automating TLS certificate issuance, renewal, and expiry alerting. | story, x |
| DevOps | [Helm vs Kustomize for Kubernetes](examples/DevOps/helm-vs-kustomize.md) | Compare Helm charts and Kustomize overlays for managing Kubernetes YAML across dev, staging, and prod. | linkedin, carousel |
| DevOps | [Clean Terraform module structure](examples/DevOps/terraform-module-structure.md) | Organize reusable Terraform modules with clear inputs, outputs, pinned providers, and separate environment roots. | carousel |
| DevOps | [Conventional Commits and SemVer](examples/DevOps/conventional-commits-semver.md) | Turn Git commit history into automatic changelogs and semantic version bumps with Conventional Commits. | linkedin, x |
| DevOps | [Write a blameless incident postmortem](examples/DevOps/incident-postmortem-template.md) | Run blameless incident postmortems with timeline, impact, contributing factors, and concrete action items. | carousel, blog |
| DevOps | [Harden GitHub Actions workflows today](examples/DevOps/github-actions-security.md) | Harden GitHub Actions workflows with minimal permissions, SHA-pinned actions, and safe pull_request_target handling. | carousel |
| Backend | [Ports & Adapters in one minute](examples/Backend/hexagonal-architecture.md) | Isolate domain logic from HTTP frameworks and databases using Hexagonal (Ports & Adapters) architecture. | carousel, slide |
| Backend | [Batch GraphQL resolvers with DataLoader](examples/Backend/graphql-dataloader-batching.md) | Batch and cache nested GraphQL resolver lookups per request using DataLoader to eliminate N+1 database calls. | carousel |
| Backend | [Sync HTTP vs Async Events](examples/Backend/event-driven-vs-sync-api.md) | Decide when a service should make a synchronous HTTP call versus publishing an asynchronous queue event. | linkedin, x |
| Backend | [Production API pagination checklist](examples/Backend/api-pagination-checklist.md) | Ship reliable paginated API endpoints with hard limit caps, deterministic sort tie-breakers, and clear next-page metadata. | github, blog |
| Crafts | [Sew on a button](examples/Crafts/sew-a-button.md) | Teach a clothing repair from the supply list through the final fit check. | infographic, carousel |
| Design | [Make focus visible](examples/Design/focus-ring.md) | Show a CSS focus outline and invite a keyboard navigation check. | blog, linkedin |
| Events | [Poetry after dark](examples/Events/open-mic.md) | Announce a poetry night with a stage schedule and instructions for performers. | instagram, story |
| Fiction | [The last train](examples/Fiction/last-train.md) | Tell a midnight mystery as a text conversation and ask readers to write the next message. | story, instagram |
| Finance | [A bike by June](examples/Finance/bike-fund.md) | Break a savings goal into costs, monthly deposits and a chart of the projected balance. | linkedin |
| Food | [Mint and lime cooler](examples/Food/lime-cooler.md) | Share a two-serving drink recipe with exact quantities in five numbered steps. | pinterest, square |
| Gardening | [The seed swap](examples/Gardening/seed-swap.md) | Invite gardeners to a seed exchange and show how to prepare and label packets. | instagram, link |
| Photography | [A walk in red](examples/Photography/colour-walk.md) | Give photographers a five-shot checklist for a street walk based on one colour. | square, story |
| Quiz | [Guess the animal](examples/Quiz/animal-quiz.md) | Invite children to guess a sea creature from three clues before revealing the answer. | square |
| Science | [A year on Mars](examples/Science/mars-year.md) | Explain orbital periods with a planet comparison and a birthday calculation. | carousel |
| Sports | [Beat the press](examples/Sports/beat-the-press.md) | Introduce a football tactics video about finding a free teammate under pressure. | youtube, x |
| Travel | [Kyoto by the river](examples/Travel/kyoto-walk.md) | Map out a morning walk with landmarks in order and a short packing list. | instagram |
| AWS | [How AWS IAM Evaluates Policies](examples/AWS/aws-iam-policy-evaluation.md) | Visual decision order for SCPs, permission boundaries, resource policies, and identity policies. | carousel |
| AWS | [Prevent Costly Mistakes with AWS SCPs](examples/AWS/aws-scp-guardrails.md) | Use Service Control Policies to block disabling CloudTrail, public S3 buckets, or unapproved regions. | linkedin, carousel |
| AWS | [Delegate IAM Safely with Boundaries](examples/AWS/aws-permission-boundaries.md) | Attach a permission boundary capping the maximum actions any developer-created role can hold. | linkedin, x |
| AWS | [Spot Blocked Traffic with VPC Flow Logs](examples/AWS/aws-vpc-flow-logs.md) | Turn on VPC Flow Logs for ACCEPT/REJECT records whenever connectivity times out silently. | instagram, linkedin |
| AWS | [Security Groups vs NACLs Cheat Sheet](examples/AWS/aws-nacl-vs-security-group.md) | Use Security Groups for almost every rule and reserve NACLs for explicit subnet-level IP blocks. | carousel, blog |
| AWS | [Cut Surprise AWS NAT Gateway Bills](examples/AWS/aws-nat-gateway-costs.md) | Route S3, DynamoDB, and ECR traffic through VPC Endpoints instead of NAT Gateways. | story, instagram |
| AWS | [Lock Down S3 with Block Public Access](examples/AWS/aws-s3-block-public-access.md) | Enable all four Block Public Access switches at both account and bucket levels. | github, blog |
| AWS | [Fix Browser S3 Upload CORS Errors](examples/AWS/aws-s3-cors-config.md) | Configure minimal bucket CORS rules matching exact frontend origin, method, and headers. | carousel, slide |
| AWS | [Hands-Free Savings with S3 Intelligent-Tiering](examples/AWS/aws-s3-intelligent-tiering.md) | Let S3 shift objects between frequent, infrequent, and archive tiers with zero retrieval fees. | square, linkedin |
| AWS | [Lock Private S3 Behind CloudFront OAC](examples/AWS/aws-cloudfront-oac.md) | Replace legacy OAI with Origin Access Control so only your CloudFront distribution reads S3. | carousel |
| AWS | [ALB vs NLB: Pick the Right AWS Load Balancer](examples/AWS/aws-alb-vs-nlb.md) | Choose ALB for path/host HTTP routing and NLB for static IPs, UDP, or extreme low latency. | linkedin, carousel |
| AWS | [Cut AWS Bills by Switching to Graviton](examples/AWS/aws-ec2-graviton-savings.md) | Test AWS Graviton instances and Fargate ARM64 for stronger price-performance with minimal edits. | linkedin, x |
| AWS | [Tune Lambda Memory to Cut Both Time & Cost](examples/AWS/aws-lambda-timeout-memory.md) | Benchmark memory sizes from 512MB to 1769MB — faster runs often cost the exact same or less. | instagram, linkedin |
| AWS | [Protect Downstream DBs with Lambda Concurrency](examples/AWS/aws-lambda-reserved-conc.md) | Cap max parallel invocations with reserved concurrency so downstream pools never saturate. | carousel, blog |
| AWS | [Tune SQS-to-Lambda Event Source Mapping](examples/AWS/aws-lambda-esm-batching.md) | Enable ReportBatchItemFailures so one bad record in a batch never forces retrying nine good ones. | story, instagram |
| AWS | [Prevent Full Disk Outages on Amazon RDS](examples/AWS/aws-rds-storage-autoscaling.md) | Set max_allocated_storage thoughtfully so unexpected log spikes never put RDS into storage-full halt. | github, blog |
| AWS | [When Aurora Serverless v2 Fits](examples/AWS/aws-aurora-serverless-v2.md) | Scale ACUs smoothly without idle overprovisioning, and compare costs against provisioned RDS. | carousel, slide |
| AWS | [SQS Standard vs FIFO Queues](examples/AWS/aws-sqs-fifo-vs-standard.md) | Use Standard queues for scalable idempotent work and FIFO only when strict order matters. | square, linkedin |
| AWS | [Query Gigabytes of S3 Logs with Athena](examples/AWS/aws-athena-s3-logs.md) | Partition S3 log prefixes and run serverless Amazon Athena queries with zero cluster setup. | carousel |
| AWS | [Catch Runaway AWS Bills on Day One](examples/AWS/aws-budgets-anomaly.md) | Alert Slack immediately when daily spend deviates before a misconfigured loop ruins the month. | linkedin, carousel |
| AWS | [Find Forgotten PII in S3 with Macie](examples/AWS/aws-macie-s3-pii.md) | Run targeted discovery jobs before compliance audits to spot sensitive data in S3 logs. | linkedin, x |
| AWS | [AWS Gateway vs Interface VPC Endpoints](examples/AWS/aws-vpc-endpoints-matrix.md) | Memorize the two free Gateway endpoints (S3, DynamoDB) and use Interface endpoints selectively. | instagram, linkedin |
| AWS | [Run Tiny Edge Logic in CloudFront Functions](examples/AWS/aws-cloudfront-functions.md) | Use CloudFront Functions for lightweight request rewrites and reserve Lambda@Edge for heavy work. | carousel, blog |
| AWS | [Cache npm Packages with CodeArtifact](examples/AWS/aws-codeartifact-private.md) | Mirror public npm/PyPI packages and host private scopes securely inside AWS CodeArtifact. | story, instagram |
| AWS | [Stop Sharing IAM Users with Identity Center](examples/AWS/aws-iam-identity-center.md) | Replace long-lived IAM user passwords and static keys with IAM Identity Center SSO and MFA. | github, blog |
| AWS | [Enable Automatic KMS Key Rotation](examples/AWS/aws-kms-key-rotation.md) | Turn on automatic annual key rotation so old ciphertexts remain decryptable with zero downtime. | carousel, slide |
| AWS | [Segment Prod & Dev on Transit Gateway](examples/AWS/aws-transit-gateway-routes.md) | Prevent dev VPCs from ever reaching prod databases by mapping each tier to its own route table. | square, linkedin |
| AWS | [The Six AWS Well-Architected Pillars](examples/AWS/aws-well-architected-pillars.md) | Evaluate every production workload across security, reliability, cost, ops, performance, and sustainability. | carousel |
| Kubernetes | [Kubernetes Control Plane vs Worker Nodes](examples/Kubernetes/k8s-architecture-map.md) | One clean mental map of API Server, etcd, Scheduler, Controller Manager, kubelet, and kube-proxy. | linkedin, carousel |
| Kubernetes | [Kubernetes Pod Phases & Exit Codes](examples/Kubernetes/k8s-pod-lifecycle.md) | Memorize the exact lifecycle phases and common exit codes to speed incident triage. | linkedin, x |
| Kubernetes | [Kubernetes QoS: Guaranteed vs Burstable](examples/Kubernetes/k8s-qos-classes.md) | Set equal CPU/memory requests and limits for Guaranteed QoS on critical production workloads. | instagram, linkedin |
| Kubernetes | [Calculate Safe Kubernetes Probe Budgets](examples/Kubernetes/k8s-probe-timing-math.md) | Compute exact timeout = initialDelay + periodSeconds * failureThreshold before rolling out. | carousel, blog |
| Kubernetes | [Kubernetes Labels vs Annotations](examples/Kubernetes/k8s-labels-vs-annotations.md) | Use labels for selection and grouping; keep commit SHAs, URLs, and notes inside annotations. | story, instagram |
| Kubernetes | [Keep Replicas Apart with Pod Anti-Affinity](examples/Kubernetes/k8s-affinity-vs-antiaffinity.md) | Use preferred or required podAntiAffinity keyed on hostname so a node crash never drops 100% traffic. | github, blog |
| Kubernetes | [Protect Critical Pods with PriorityClass](examples/Kubernetes/k8s-priority-classes.md) | Assign higher PriorityClass values to core APIs so batch spikes never starve production traffic. | carousel, slide |
| Kubernetes | [Safe Node Maintenance: Cordon vs Drain](examples/Kubernetes/k8s-node-cordon-drain.md) | Understand what cordon stops versus what drain evicts so node upgrades stay zero-downtime. | square, linkedin |
| Kubernetes | [Encrypt Kubernetes Secrets at Rest](examples/Kubernetes/k8s-secrets-etcd-encryption.md) | Enable EncryptionConfiguration backed by AWS KMS so etcd backups never expose plaintext credentials. | carousel |
| Kubernetes | [Sync Vaults with External Secrets Operator](examples/Kubernetes/k8s-external-secrets.md) | Let External Secrets Operator pull AWS Secrets Manager values natively into Kubernetes Secrets. | linkedin, carousel |
| Kubernetes | [AWS IAM for Pods with IRSA / Pod Identity](examples/Kubernetes/k8s-irsa-pod-identity.md) | Bind one scoped IAM role strictly to each pod's ServiceAccount using OIDC or EKS Pod Identity. | linkedin, x |
| Kubernetes | [Disable Default ServiceAccount Token Mounts](examples/Kubernetes/k8s-serviceaccount-automount.md) | Set automountServiceAccountToken: false when a pod never calls the Kubernetes API. | instagram, linkedin |
| Kubernetes | [Drop All Linux Capabilities in Pods](examples/Kubernetes/k8s-drop-capabilities.md) | Add capabilities.drop: [ALL] in every container securityContext to block container exploits. | carousel, blog |
| Kubernetes | [Lock Down Kubernetes Egress Traffic](examples/Kubernetes/k8s-networkpolicy-egress.md) | Allow pod egress only to known internal services, DNS port 53, and approved external HTTPS hosts. | story, instagram |
| Kubernetes | [Why Teams Move from Ingress to Gateway API](examples/Kubernetes/k8s-gateway-api-intro.md) | Compare role-oriented Gateway API resources against vendor-specific Ingress annotations. | github, blog |
| Kubernetes | [emptyDir vs PersistentVolumeClaim](examples/Kubernetes/k8s-emptydir-vs-pvc.md) | Use emptyDir for cache/tmp scratch space and PVCs when files must survive pod restarts. | carousel, slide |
| Kubernetes | [Clean Up Finished Kubernetes Jobs Automatically](examples/Kubernetes/k8s-job-backoff-ttl.md) | Set backoffLimit and ttlSecondsAfterFinished on every one-off Kubernetes Job. | square, linkedin |
| Kubernetes | [Quick Resource Check with kubectl top](examples/Kubernetes/k8s-kubectl-top-debug.md) | Use kubectl top pods and nodes sorted by memory before guessing why nodes throttle. | carousel |
| Kubernetes | [Sort Kubernetes Events Chronologically](examples/Kubernetes/k8s-kubectl-events-triage.md) | Filter Warning events sorted by timestamp to bypass noisy normal pod churn. | linkedin, carousel |
| Kubernetes | [Preview Manifest Changes with kubectl diff](examples/Kubernetes/k8s-kubectl-diff-apply.md) | Run kubectl diff or --dry-run=server before apply so unexpected field wipes never happen. | linkedin, x |
| Kubernetes | [How GitOps Continuous Reconciliation Works](examples/Kubernetes/k8s-argocd-gitops-loop.md) | Stop running manual kubectl apply from laptops — let an in-cluster controller reconcile drift. | instagram, linkedin |
| Kubernetes | [Keep Helm Overrides Clean Across Envs](examples/Kubernetes/k8s-helm-values-layers.md) | Put safe defaults in values.yaml and override only replica counts, hosts, and resources per environment. | carousel, blog |
| Kubernetes | [Prevent Half-Broken Helm Releases with --atomic](examples/Kubernetes/k8s-helm-rollback-atomic.md) | Always pass --atomic and --wait so broken Helm deploys revert cleanly automatically. | story, instagram |
| Kubernetes | [Fix ImagePullBackOff in 60 Seconds](examples/Kubernetes/k8s-imagepullbackoff-fixes.md) | Verify tag spelling, registry secret, node IAM role, and CPU architecture mismatch. | github, blog |
| Kubernetes | [VPA vs HPA: Scale Size vs Count](examples/Kubernetes/k8s-vpa-vs-hpa.md) | Use HPA for stateless horizontal replicas and VPA in recommendation mode to right-size requests. | carousel, slide |
| Kubernetes | [Scale Nodes Fast with Karpenter](examples/Kubernetes/k8s-cluster-autoscaler-karpenter.md) | Compare traditional ASG Cluster Autoscaler node groups with dynamic Karpenter bin-packing. | square, linkedin |
| Kubernetes | [Debug In-Cluster DNS with a Quick Pod](examples/Kubernetes/k8s-dns-debug-pod.md) | Launch a short-lived dnsutils pod to test service names, search domains, and external lookups. | carousel |
| Kubernetes | [Pick minAvailable vs maxUnavailable](examples/Kubernetes/k8s-pod-disruption-math.md) | Use maxUnavailable: 1 for large fleets and careful minAvailable math for two-replica services. | linkedin, carousel |
| Docker | [Docker Container Lifecycle Commands](examples/Docker/docker-cheat-lifecycle.md) | One scannable visual map of docker create, run, start, stop, kill, logs, exec, and rm. | linkedin, x |
| Docker | [Seven docker run Flags You Use Daily](examples/Docker/docker-run-flags.md) | Keep everyday container launches clean, reproducible, and easy to tear down. | instagram, linkedin |
| Docker | [Docker Image vs Container Explained](examples/Docker/docker-image-vs-container.md) | One immutable layered blueprint can spawn dozens of isolated ephemeral containers. | carousel, blog |
| Docker | [Dockerfile Instructions at a Glance](examples/Docker/docker-dockerfile-anatomy.md) | One clear reference of the eight core Dockerfile commands and what each actually does. | story, instagram |
| Docker | [ENTRYPOINT vs CMD in Dockerfiles](examples/Docker/docker-entrypoint-vs-cmd.md) | Use ENTRYPOINT for CLI tools and CMD for default flags users can easily override at run time. | github, blog |
| Docker | [Toggle Optional Services with Compose Profiles](examples/Docker/docker-compose-profiles.md) | Tag optional Grafana, mailhog, or seed services under profiles so default compose up stays fast. | carousel, slide |
| Docker | [Layer Local Overrides with compose.override.yaml](examples/Docker/docker-compose-env-override.md) | Keep production-like defaults in compose.yaml and personal tweaks in gitignored overrides. | square, linkedin |
| Docker | [Use docker compose up --wait in CI](examples/Docker/docker-compose-up-wait.md) | Replace flaky sleep 10 lines in CI with --wait so scripts proceed the instant services are healthy. | carousel |
| Docker | [Spot Why docker build Takes Forever](examples/Docker/docker-build-context-size.md) | Docker sends the entire build folder to the daemon before step 1 — keep gigabytes out. | linkedin, carousel |
| Docker | [Always Set NODE_ENV=production in Runtime](examples/Docker/docker-node-production-env.md) | Set NODE_ENV=production only in the final runtime stage so build tools still install devDependencies. | linkedin, x |
| Docker | [Clean Python Dockerfiles with uv & venv](examples/Docker/docker-python-slim-venv.md) | Copy pyproject.toml and uv.lock first so Python dependency layers stay warm across code edits. | instagram, linkedin |
| Docker | [Tiny 10MB Go Images with FROM scratch](examples/Docker/docker-go-scratch-tiny.md) | Disable CGO and copy only CA certs and your compiled Go binary into scratch. | carousel, blog |
| Docker | [Bind Dev Ports to 127.0.0.1, Not 0.0.0.0](examples/Docker/docker-bind-localhost.md) | Prefix published dev ports with 127.0.0.1 so Docker never bypasses host firewalls publicly. | story, instagram |
| Docker | [Set CPU & Memory Caps in Compose](examples/Docker/docker-resource-compose.md) | Add deploy.resources limits to catch OOM issues and slow GC before deploying to Kubernetes. | github, blog |
| Docker | [Mount Sensitive Runtime Files in tmpfs](examples/Docker/docker-tmpfs-ephemeral.md) | Use --tmpfs so temporary tokens never hit container writable disk layers. | carousel, slide |
| Docker | [Stop Deploying the :latest Docker Tag](examples/Docker/docker-no-latest-tag.md) | Mutable :latest tags hide what is running and make rollbacks impossible to trust. | square, linkedin |
| Docker | [Publish Cleanly to GitHub Container Registry](examples/Docker/docker-registry-ghcr.md) | Use ghcr.io with packages: write permission — zero extra registry passwords needed. | carousel |
| Docker | [Tame Noisy Containers with docker logs](examples/Docker/docker-logs-debugging.md) | Combine --tail, --since, and -t to grab the exact failure snippet without scrolling thousands of lines. | linkedin, carousel |
| Docker | [Extract Exact Container Fields with inspect](examples/Docker/docker-inspect-jq.md) | Use docker inspect --format Go templates instead of squinting through 200 lines of JSON. | linkedin, x |
| Docker | [Write Lightweight Dockerfile HEALTHCHECKs](examples/Docker/docker-healthcheck-instruction.md) | Add a fast self-contained healthcheck that hits /readyz with zero extra OS tools installed. | instagram, linkedin |
| Docker | [Isolate Host UIDs with Rootless Docker](examples/Docker/docker-user-namespace.md) | Prefer rootless Docker or Podman on shared CI hosts and developer workstations. | carousel, blog |
| Docker | [Block Sudo Escalation Inside Containers](examples/Docker/docker-no-new-privileges.md) | Prevent setuid binaries inside containers from elevating privileges at runtime. | story, instagram |
| Docker | [The Five-Line Dockerfile Cache Rule](examples/Docker/docker-layer-order-rule.md) | Think of every Dockerfile line as a cache boundary — keep high-churn files last. | github, blog |
| Docker | [Target Dev and Prod Stages from One File](examples/Docker/docker-multi-env-target.md) | Define base, dev, build, and runtime targets so local and CI stay closely aligned. | carousel, slide |
| Docker | [Why Mounting docker.sock Is Host Root](examples/Docker/docker-sock-warning.md) | Full access to the Docker socket lets any container launch a privileged host-root sibling. | square, linkedin |
| Docker | [Use Compose secrets for Local Passwords](examples/Docker/docker-compose-secrets.md) | Use Docker Compose secrets to mimic production file-mounted credentials cleanly. | carousel |
| Docker | [ARG vs ENV in Dockerfiles Explained](examples/Docker/docker-build-args-vs-env.md) | Use ARG only during docker build and ENV for settings needed while the container runs. | linkedin, carousel |
| Terraform | [Four Terraform Lifecycle Rules Cheat Sheet](examples/Terraform/tf-lifecycle-rules.md) | One scannable visual card covering all four lifecycle meta-arguments and when to use each. | linkedin, x |
| Terraform | [Safe Terraform State Commands Reference](examples/Terraform/tf-state-commands.md) | Inspect state read-only first, back up before any move, and prefer declarative blocks in code. | instagram, linkedin |
| Terraform | [Terraform PR Review Checklist](examples/Terraform/tf-pr-review-checklist.md) | Six high-signal checks to run on every infrastructure pull request before approving apply. | carousel, blog |
| Terraform | [Minimize Terraform Blast Radius](examples/Terraform/tf-blast-radius.md) | Separate rare foundational infra from daily app services so mistakes stay small and recoverable. | story, instagram |
| Terraform | [Production S3 Backend Security Checklist](examples/Terraform/tf-backend-checklist.md) | Encrypt state, block public access, turn on versioning, enable locking, and restrict IAM access. | github, blog |
| Terraform | [Use Implicit Dependencies Over depends_on](examples/Terraform/tf-depends-on-careful.md) | Let resource references express ordering automatically; reserve depends_on for hidden IAM waits. | carousel, slide |
| Terraform | [Terraform Variable Types Quick Guide](examples/Terraform/tf-types-cheatsheet.md) | Use typed object, optional(), map, set, and list schemas so bad inputs fail clearly. | square, linkedin |
| Terraform | [Cleaner HCL with try() and coalesce()](examples/Terraform/tf-try-coalesce-funcs.md) | Use try, coalesce, lookup, and one cleanly for readable expressions in Terraform modules. | carousel |
| Terraform | [Consistent AWS Tagging with default_tags](examples/Terraform/tf-merge-tags.md) | Combine provider default_tags with per-resource overrides so billing and ownership stay accurate. | linkedin, carousel |
| Terraform | [Swap Certificates & Launch Templates Safely](examples/Terraform/tf-create-before-destroy.md) | Add create_before_destroy so Terraform builds the replacement before removing the live resource. | linkedin, x |
| Terraform | [Use -replace Instead of Deprecated taint](examples/Terraform/tf-taint-vs-replace.md) | Use terraform apply -replace=... so the recreation shows up clearly inside the reviewed plan. | instagram, linkedin |
| Terraform | [Visualize Module Dependencies with graph](examples/Terraform/tf-graph-debug.md) | Export dependency graphs when two modules accidentally create a circular reference. | carousel, blog |
| Terraform | [Catch Provider Bugs Early with tflint](examples/Terraform/tf-tflint-rules.md) | Run tflint with AWS ruleset in CI alongside fmt and validate for stronger static checks. | story, instagram |
| Terraform | [Auto-Generate Module READMEs with terraform-docs](examples/Terraform/tf-docs-auto.md) | Run terraform-docs in CI or pre-commit so module documentation never goes stale. | github, blog |
| Terraform | [Terraform vs OpenTofu Quick Comparison](examples/Terraform/tf-opentofu-overview.md) | Compare BSL-licensed Terraform and Linux Foundation OpenTofu with practical compatibility notes. | carousel, slide |
| Terraform | [Encrypt OpenTofu State Files Client-Side](examples/Terraform/tf-state-encryption.md) | Enable client-side KMS state encryption in OpenTofu so raw tfstate never rests unencrypted. | square, linkedin |
| Terraform | [Conditional Resources with count = var.flag ? 1 : 0](examples/Terraform/tf-count-bool-toggle.md) | Use count ternary for on/off flags and one() or try() on outputs to stay null-safe. | carousel |
| Terraform | [Write IAM Policies with data aws_iam_policy_document](examples/Terraform/tf-iam-policy-doc.md) | Use native aws_iam_policy_document data sources for syntax checks, interpolation, and clean diffs. | linkedin, carousel |
| Terraform | [Automate Log Expiry in Terraform S3](examples/Terraform/tf-s3-lifecycle-cost.md) | Attach aws_s3_bucket_lifecycle_configuration on every log and build-artifact bucket from day one. | linkedin, x |
| Terraform | [Run Terraform Plans Right Inside PR Comments](examples/Terraform/tf-atlantis-pr-ops.md) | Generate plans automatically on PR open and require approval before applying merged changes. | instagram, linkedin |
| Terraform | [Calculate Subnets Cleanly with cidrsubnet()](examples/Terraform/tf-cidrsubnet-math.md) | Use Terraform cidrsubnet() so public, private, and DB subnets stay deterministic across AZs. | carousel, blog |
| Terraform | [Avoid local-exec Provisioners When Possible](examples/Terraform/tf-null-resource-avoid.md) | Skip fragile remote-exec/local-exec hacks; prefer native resources, user_data, or CI deploy steps. | story, instagram |
| Terraform | [Remember: sensitive Doesn't Encrypt State](examples/Terraform/tf-output-sensitive-note.md) | Hiding output text in terminal logs still leaves plaintext inside S3 state files. | github, blog |
| Terraform | [Secure Terraform CI Pipeline Blueprint](examples/Terraform/tf-ci-security-flow.md) | Run read-only plan checks on pull requests and restrict apply strictly to protected main runs. | carousel, slide |
| Terraform | [Cleanly Map Environment Config Values](examples/Terraform/tf-provider-regions-map.md) | Store small environment configs in typed map variables or separate tfvars files. | square, linkedin |
| Terraform | [Version Shared Terraform Modules with SemVer](examples/Terraform/tf-module-versioning.md) | Tag module repos with Git SemVer releases and document breaking variable changes clearly. | carousel |
| Terraform | [Safely Unlock a Stuck Terraform State Lock](examples/Terraform/tf-state-lock-recovery.md) | Verify the lock owner PID and running jobs first so force-unlock never corrupts active state. | linkedin, carousel |
| Terraform | [Design Multi-Account AWS with Terraform](examples/Terraform/tf-multi-account-layout.md) | Use AWS Organizations plus separate accounts for strongest security and billing isolation. | linkedin, x |
| Databases | [Pick the Right PostgreSQL Index Type](examples/Databases/db-index-types-map.md) | Stop using B-tree blindly — each PostgreSQL index type shines on a specific query pattern. | instagram, linkedin |
| Databases | [How to Read an EXPLAIN Plan in 60 Seconds](examples/Databases/db-explain-icons-guide.md) | Read query plans bottom-up and compare estimated versus actual row counts first. | carousel, blog |
| Databases | [Normalize First, Denormalize When Measured](examples/Databases/db-normalization-vs-denorm.md) | Store facts once up to 3NF, then selectively copy hot display fields when joins truly bottleneck. | story, instagram |
| Databases | [BIGINT vs UUIDv4 vs UUIDv7 vs ULID](examples/Databases/db-primary-key-choices.md) | Compare sequential IDs, random UUIDs, and time-ordered IDs for modern web backends. | github, blog |
| Databases | [ON DELETE CASCADE vs RESTRICT vs SET NULL](examples/Databases/db-foreign-key-actions.md) | Choose explicit foreign key delete rules based on whether child rows own independent value. | carousel, slide |
| Databases | [NULLs Never Collide in SQL UNIQUE Constraints](examples/Databases/db-unique-null-gotcha.md) | In standard SQL, two NULLs count as distinct — use Postgres 15+ NULLS NOT DISTINCT when needed. | square, linkedin |
| Databases | [Enforce Business Invariants with CHECK](examples/Databases/db-check-constraints.md) | Add lightweight CHECK constraints directly in PostgreSQL so bugs never save corrupt rows. | carousel |
| Databases | [SQL ENUM vs TEXT + CHECK Constraint](examples/Databases/db-enum-vs-lookup.md) | Prefer TEXT with CHECK (or a lookup table) when status values evolve frequently. | linkedin, carousel |
| Databases | [Speed Up LIKE 'prefix%' Searches](examples/Databases/db-like-prefix-index.md) | Use text_pattern_ops, LOWER() functional indexes, or pg_trgm for substring %search% queries. | linkedin, x |
| Databases | [Fuzzy Substring Search with pg_trgm](examples/Databases/db-pg-trgm-fuzzy.md) | Install PostgreSQL's built-in pg_trgm extension before deploying a separate search cluster. | instagram, linkedin |
| Databases | [Cache Heavy Reports with Materialized Views](examples/Databases/db-materialized-view.md) | Precompute expensive joins inside materialized views and refresh concurrently on schedule. | carousel, blog |
| Databases | [Find & Drop Unused Indexes Safely](examples/Databases/db-unused-indexes.md) | Query pg_stat_user_indexes to spot indexes burning disk and write IOPS with zero reads. | story, instagram |
| Databases | [WHERE vs HAVING in SQL Explained](examples/Databases/db-group-by-having.md) | Put row filters in WHERE so GROUP BY crunches less data; save HAVING for aggregate checks. | github, blog |
| Databases | [Avoid NULL Traps with NOT EXISTS](examples/Databases/db-exists-vs-in.md) | Prefer NOT EXISTS over NOT IN so a stray NULL in a subquery never returns zero results. | carousel, slide |
| Databases | [Use UNION ALL When Deduplication Isn't Needed](examples/Databases/db-union-vs-union-all.md) | Default to UNION ALL unless you truly want duplicate rows removed across branches. | square, linkedin |
| Databases | [Write Clean Readable SQL with CTEs](examples/Databases/db-cte-readable-sql.md) | Name intermediate query stages using WITH clauses so teammates understand SQL quickly. | carousel |
| Databases | [Handle Division by Zero with NULLIF](examples/Databases/db-coalesce-nullif.md) | Combine COALESCE and NULLIF to handle missing values and zero denominators cleanly. | linkedin, carousel |
| Databases | [Why Low-Cardinality Indexes Get Ignored](examples/Databases/db-index-selectivity.md) | Indexes shine on selective values; a 50/50 boolean column is usually faster as a sequential scan. | linkedin, x |
| Databases | [Five SQL Anti-Patterns to Stop Today](examples/Databases/db-sql-anti-patterns.md) | Quick code review guide for catching the most common slow SQL habits. | instagram, linkedin |
| Databases | [Size Postgres Connection Pools Correctly](examples/Databases/db-connection-math.md) | Calculate max pool size from DB CPU cores and max_connections, not guesswork. | carousel, blog |
| Databases | [Monitor Read Replica Lag Before Users Feel It](examples/Databases/db-replica-lag-monitor.md) | Alert when async replication trails behind SLA so read-after-write flows never show ghosts. | story, instagram |
| Databases | [Automate Schema Drift Checks in CI](examples/Databases/db-schema-diff-check.md) | Run automated schema comparisons between fresh migrated DBs and staging snapshots. | github, blog |
| Databases | [The 3-2-1 Database Backup Rule](examples/Databases/db-backup-3-2-1.md) | Keep three copies across two storage types with one isolated off-site or immutable copy. | carousel, slide |
| Databases | [How Write-Ahead Logging Keeps Data Safe](examples/Databases/db-wal-explained.md) | Postgres writes sequential WAL entries before modifying data pages, enabling crash recovery and PITR. | square, linkedin |
| Databases | [Reduce HOT Update Churn with fillfactor](examples/Databases/db-table-bloat-fillfactor.md) | Lower fillfactor (e.g. 80) on hot counter rows so updates stay Heap-Only Tuples without index writes. | carousel |
| Databases | [When SQLite Shines in Production](examples/Databases/db-sqlite-production.md) | Modern SQLite handles modest single-node apps cleanly with zero server overhead when configured right. | linkedin, carousel |
| Databases | [When to Use JSONB vs Real SQL Columns](examples/Databases/db-jsonb-vs-columns.md) | Stop stuffing whole relational schemas inside one JSONB blob when joins and constraints matter. | linkedin, x |
| Databases | [PostgreSQL Lock Levels Quick Reference](examples/Databases/db-locking-cheat-sheet.md) | Scan lock severity before running production migrations on busy tables. | instagram, linkedin |
| NoSQL | [Four Redis TTL & Expiry Patterns](examples/NoSQL/nosql-redis-ttl-strategies.md) | Pick fixed, sliding, jittered, or infinite-with-bust expiry intentionally per key type. | carousel, blog |
| NoSQL | [Redis RDB vs AOF Persistence Modes](examples/NoSQL/nosql-redis-persistence.md) | Use no persistence for pure caches, RDB for periodic backups, and AOF for durable state. | story, instagram |
| NoSQL | [Count Millions of Unique Visitors in 12KB](examples/NoSQL/nosql-redis-hyperloglog.md) | Track unique daily visitors or searches in tiny fixed memory instead of giant Sets. | github, blog |
| NoSQL | [Sliding Window Rate Limit with Sorted Sets](examples/NoSQL/nosql-redis-rate-sliding.md) | Track per-request timestamps in a ZSET, prune old entries, and check ZCARD atomically. | carousel, slide |
| NoSQL | [Redis Pub/Sub vs Streams vs SQS](examples/NoSQL/nosql-redis-pubsub-vs-streams.md) | Know when fire-and-forget Pub/Sub fits versus durable Streams consumer groups or SQS. | square, linkedin |
| NoSQL | [Clean Redis Key Naming Conventions](examples/NoSQL/nosql-redis-key-naming.md) | Namespace keys consistently with colons including env, app, entity, and version. | carousel |
| NoSQL | [MongoDB Embed vs Reference Decision Guide](examples/NoSQL/nosql-mongo-embedding-vs-ref.md) | Embed tightly owned small sub-documents; reference shared or unbounded growing entities. | linkedin, carousel |
| NoSQL | [Spot Slow MongoDB COLLSCANs Fast](examples/NoSQL/nosql-mongo-explain-ixscan.md) | Check explain('executionStats') for totalDocsExamined versus nReturned ratio. | linkedin, x |
| NoSQL | [Pick Safe MongoDB Write Concerns](examples/NoSQL/nosql-mongo-write-concern.md) | Use w: 'majority' for orders and payments instead of unacknowledged fire-and-forget writes. | instagram, linkedin |
| NoSQL | [Optimize MongoDB Aggregation Pipelines](examples/NoSQL/nosql-mongo-aggregation-order.md) | Push filters ahead of $lookup, $unwind, and $group so MongoDB uses indexes early. | carousel, blog |
| NoSQL | [On-Demand vs Provisioned DynamoDB Capacity](examples/NoSQL/nosql-dynamo-rcu-wcu.md) | Pick On-Demand for unpredictable traffic and Provisioned with autoscaling for steady high load. | story, instagram |
| NoSQL | [DynamoDB Query vs Scan at a Glance](examples/NoSQL/nosql-dynamo-query-vs-scan.md) | Query jumps straight to one partition key; Scan reads every single item in the entire table. | github, blog |
| NoSQL | [DynamoDB GSI vs LSI Trade-Offs](examples/NoSQL/nosql-dynamo-gsi-vs-lsi.md) | GSIs can be added anytime with their own keys; LSIs lock at table creation with 10GB limits. | carousel, slide |
| NoSQL | [Keep DynamoDB Items Small (< 400KB)](examples/NoSQL/nosql-dynamo-item-size.md) | DynamoDB enforces a strict 400KB item ceiling and charges WCU per 1KB written. | square, linkedin |
| NoSQL | [Optimistic Locking with Version Numbers](examples/NoSQL/nosql-dynamo-optimistic-lock.md) | Increment a version attribute on every write guarded by a ConditionExpression. | carousel |
| NoSQL | [Avoid Elasticsearch Oversharding](examples/NoSQL/nosql-es-shard-sizing.md) | Do not create 50 tiny shards per day — target sensible multi-GB shards sized to real data. | linkedin, carousel |
| NoSQL | [Elasticsearch text vs keyword Fields](examples/NoSQL/nosql-es-keyword-vs-text.md) | Use text for full-text search analysis and keyword for exact statuses, IDs, and facets. | linkedin, x |
| NoSQL | [Deep Pagination in Elasticsearch with search_after](examples/NoSQL/nosql-es-pagination-search-after.md) | Replace huge from/size offsets with cursor-like search_after plus a tie-breaker ID. | instagram, linkedin |
| NoSQL | [Compare LRU, LFU, and FIFO Eviction](examples/NoSQL/nosql-cache-eviction-cheatsheet.md) | Understand when Least Recently Used wins versus Least Frequently Used for sticky hot items. | carousel, blog |
| NoSQL | [Five Things You Should Never Cache](examples/NoSQL/nosql-cache-what-not.md) | Caching adds invalidation bugs — only add it where measured read load justifies complexity. | story, instagram |
| NoSQL | [Combine L1 In-Memory + L2 Redis Caching](examples/NoSQL/nosql-multi-level-cache.md) | Layer a tiny short-TTL local Map in front of Redis so feature flags answer in nanoseconds. | github, blog |
| NoSQL | [Redis Standalone vs Sentinel vs Cluster](examples/NoSQL/nosql-redis-sentinel-cluster.md) | Pick standalone for small caches, Sentinel for HA failover, and Cluster only when RAM exceeds one node. | carousel, slide |
| NoSQL | [Wide-Column Modeling Rules (Cassandra/Scylla)](examples/NoSQL/nosql-cassandra-model.md) | Understand partition key, clustering key, and denormalized query tables in wide-column stores. | square, linkedin |
| NoSQL | [How Vector Similarity Search Works](examples/NoSQL/nosql-vector-db-basics.md) | Store embeddings beside existing Postgres data first with pgvector before adding another cluster. | carousel |
| NoSQL | [Version NoSQL Documents with schemaVersion](examples/NoSQL/nosql-document-schema-ver.md) | Add a numeric schemaVersion field so background jobs or read mappers upgrade old docs cleanly. | linkedin, carousel |
| NoSQL | [Compare Strong, Causal, and Eventual Consistency](examples/NoSQL/nosql-consistency-models.md) | Visual matrix mapping consistency levels to latency, availability, and ideal features. | linkedin, x |
| APIs | [HTTP Methods Semantics Cheat Sheet](examples/APIs/api-http-methods-matrix.md) | Quick reference covering GET, HEAD, POST, PUT, PATCH, DELETE, and OPTIONS behavior. | instagram, linkedin |
| APIs | [HTTP 2xx Success Codes You Actually Need](examples/APIs/api-http-2xx-codes.md) | Use 200, 201, 202, and 204 accurately so clients immediately understand what happened. | carousel, blog |
| APIs | [HTTP 4xx vs 5xx: Who Fixes the Bug?](examples/APIs/api-http-4xx-5xx-map.md) | 4xx means the caller must change the request; 5xx means your backend needs attention. | story, instagram |
| APIs | [Partial Updates: JSON Merge Patch vs Patch Ops](examples/APIs/api-patch-merge-vs-json.md) | Define clear PATCH semantics so clients never accidentally erase optional fields. | github, blog |
| APIs | [HTTP Cache-Control Directives Cheat Sheet](examples/APIs/api-cache-control-cheatsheet.md) | Memorize private, public, no-store, max-age, s-maxage, and stale-while-revalidate. | carousel, slide |
| APIs | [DRY Up OpenAPI Specs with $ref Components](examples/APIs/api-openapi-components.md) | Define Error, Pagination, and Auth schemas once in components/ so specs stay compact and accurate. | square, linkedin |
| APIs | [Developer-Friendly Webhook UX Checklist](examples/APIs/api-webhook-delivery-ux.md) | Ship signing secrets, delivery logs, manual replay, and clear retry schedules for every webhook. | carousel |
| APIs | [Clean Event Naming: noun.past_tense](examples/APIs/api-webhook-events-naming.md) | Use dotted resource.action names in past tense so subscribers know something already happened. | linkedin, carousel |
| APIs | [API Keys vs OAuth2 vs JWT Sessions](examples/APIs/api-key-vs-oauth.md) | Use API keys for partner servers, OAuth2 for third-party delegation, and HttpOnly cookies for web apps. | linkedin, x |
| APIs | [Send Tokens in Authorization Header, Never URLs](examples/APIs/api-bearer-header-rules.md) | Query parameters get recorded in access logs and Referer headers — always use Authorization: Bearer. | instagram, linkedin |
| APIs | [Keep API Cursors Opaque to Clients](examples/APIs/api-cursor-opaque.md) | Base64url-encode cursor JSON on the server and document it strictly as an opaque string. | carousel, blog |
| APIs | [Return 200 [] for Empty Lists, Never 404](examples/APIs/api-empty-list-200.md) | Reserve 404 for missing single resources; an empty filter query succeeded and should return []. | story, instagram |
| APIs | [Handle Accept and Content-Type Strictly](examples/APIs/api-content-negotiation.md) | Check Content-Type on POST/PUT endpoints to stop CSRF form-encoded tricks hitting JSON handlers. | github, blog |
| APIs | [Unblock Frontend Teams with OpenAPI Mocks](examples/APIs/api-mock-server-prism.md) | Generate realistic mock servers straight from your OpenAPI YAML in one terminal command. | carousel, slide |
| APIs | [Standard RateLimit Response Headers](examples/APIs/api-rate-limit-headers.md) | Return remaining quota, reset time, and Retry-After on every throttled response. | square, linkedin |
| APIs | [Why HTTP Caching Is Tricky in GraphQL](examples/APIs/api-graphql-vs-rest-cache.md) | GraphQL POST requests skip standard CDN caching — use GET persisted queries when reads dominate. | carousel |
| APIs | [Map gRPC Status Codes to HTTP Cleanly](examples/APIs/api-grpc-status-codes.md) | One quick lookup table translating gRPC codes into accurate REST HTTP status codes. | linkedin, carousel |
| APIs | [Server-Sent Events Wire Format Cheat Sheet](examples/APIs/api-sse-format-spec.md) | SSE needs no custom library — just text/event-stream with id, event, data, and double newline. | linkedin, x |
| APIs | [Keep WebSockets Alive with Ping/Pong](examples/APIs/api-websocket-heartbeat.md) | Send periodic heartbeat pings so zombie sockets clear instead of leaking server memory. | instagram, linkedin |
| APIs | [Three Ways to Scope Multi-Tenant APIs](examples/APIs/api-multi-tenant-routing.md) | Derive tenantId from verified auth claims whenever possible — never trust an unchecked header. | carousel, blog |
| APIs | [API Query Parameter Design Checklist](examples/APIs/api-soft-limits-pagination.md) | Standardize parameter names across every list endpoint so your API feels handcrafted. | story, instagram |
| APIs | [Idempotency Key Edge Cases Matrix](examples/APIs/api-idempotency-lifecycle.md) | Four exact cases every payment or mutation endpoint should handle cleanly. | github, blog |
| APIs | [Write API Changelogs Developers Actually Read](examples/APIs/api-changelogs-dx.md) | Organize release notes cleanly into Added, Changed, Deprecated, and Removed sections. | carousel, slide |
| APIs | [Backward-Compatible API Release Checklist](examples/APIs/api-backward-compat-checklist.md) | Six checks before deploying any REST or GraphQL API update. | square, linkedin |
| APIs | [Respect Retry-After in API Clients & SDKs](examples/APIs/api-retry-after-client.md) | Parse Retry-After headers when receiving 429 or 503 before computing exponential backoff. | carousel |
| APIs | [Keep JSON Responses Flat and Predictable](examples/APIs/api-response-envelope.md) | Return clear top-level resources for single items and { data, page } for lists. | linkedin, carousel |
| APIs | [What Great API Endpoint Docs Always Include](examples/APIs/api-documentation-gold.md) | Include purpose, auth scope, realistic request/response JSON, and top error codes on every route. | linkedin, x |
| APIs | [Expose requestId Inside Error UIs](examples/APIs/api-correlation-response.md) | Echo X-Request-Id in responses and display a compact copyable reference code on error screens. | instagram, linkedin |
| APIs | [Layer Timeouts From Edge Down to Database](examples/APIs/api-timeout-budget.md) | Prevent retry storms and wasted compute by cascading shorter deadlines down the stack. | carousel, blog |
| Security | [Top 5 API Security Risks to Check First](examples/Security/sec-owasp-api-top.md) | Visual summary of the real-world API flaws that appear in pentests again and again. | story, instagram |
| Security | [Simple 4-Question Threat Model Before Coding](examples/Security/sec-threat-model-4q.md) | Use Adam Shostack's four questions on any new feature doc before writing production code. | github, blog |
| Security | [Defense in Depth: Never Rely on One Wall](examples/Security/sec-defense-in-depth.md) | Assume any single security control can fail and verify the next layer limits the blast radius. | carousel, slide |
| Security | [Three Core Zero Trust Principles](examples/Security/sec-zero-trust-principles.md) | Replace castle-and-moat VPN trust with identity-verified, encrypted, audited access everywhere. | square, linkedin |
| Security | [Secure Cookie Attributes Cheat Sheet](examples/Security/sec-cookie-flags-map.md) | Set every cookie attribute deliberately on login cookies so browsers enforce strong protections. | carousel |
| Security | [Why Passkeys Beat SMS 2FA](examples/Security/sec-passkeys-webauthn.md) | Passkeys bind cryptographic credentials to your exact domain, making fake phishing sites useless. | linkedin, carousel |
| Security | [Essential HTTP Security Headers Kit](examples/Security/sec-security-headers-kit.md) | Add five proven response headers to harden browsers against XSS, sniffing, and framing. | linkedin, x |
| Security | [Opaque Session IDs vs Stateless JWTs](examples/Security/sec-jwt-vs-opaque.md) | Opaque DB/Redis sessions revoke in 1ms; JWTs trade easy scaling for tricky instant logout. | instagram, linkedin |
| Security | [AES-GCM vs RSA/Ed25519 Explained](examples/Security/sec-symmetric-vs-asymmetric.md) | Use AES-256-GCM to encrypt data and Ed25519/RS256 to sign tokens or verify webhooks. | carousel, blog |
| Security | [Encoding vs Encryption vs Hashing](examples/Security/sec-encoding-vs-hashing.md) | One classic diagram clarifying reversible encoding, keyed encryption, and one-way hashing. | story, instagram |
| Security | [How Parameterized Queries Block All SQLi](examples/Security/sec-sql-injection-types.md) | Separate query structure from user data so database drivers treat untrusted strings strictly as literals. | github, blog |
| Security | [Disable External Entities in XML Parsers](examples/Security/sec-xxe-prevention.md) | Turn off DTD and external entity resolution whenever parsing untrusted XML uploads. | carousel, slide |
| Security | [Prevent Zip Slip Path Escapes on Extract](examples/Security/sec-zip-slip.md) | Reject zip entries containing ../ or absolute paths and enforce max uncompressed size limits. | square, linkedin |
| Security | [Five Rules for Handling App Secrets](examples/Security/sec-secret-management-rules.md) | No secrets in Git, Slack, screenshots, or client bundles — rotate fast and scope tightly. | carousel |
| Security | [Clear Security Incident Severity Matrix](examples/Security/sec-incident-severity.md) | Define clear response speeds and communication rules before an actual breach occurs. | linkedin, carousel |
| Security | [Pre-Pentest Readiness Checklist](examples/Security/sec-pentest-prep.md) | Prepare scope, test accounts, staging parity, and threat context before researchers start testing. | linkedin, x |
| Security | [SAST vs DAST vs SCA Explained](examples/Security/sec-sast-dast-sca.md) | Combine static code checks, dependency scans, and dynamic runtime tests in clean CI layers. | instagram, linkedin |
| Security | [Prevent Dangling DNS Subdomain Takeovers](examples/Security/sec-subdomain-takeover.md) | Old DNS records pointing at deleted S3, Pages, or Heroku apps let attackers claim your subdomain. | carousel, blog |
| Security | [Three Broken CORS Configurations to Avoid](examples/Security/sec-cors-misconfig.md) | Never copy request Origin blindly into Access-Control-Allow-Origin headers. | story, instagram |
| Security | [Modern Password Rules (NIST 800-63B)](examples/Security/sec-password-policy.md) | Require long passphrases, allow password managers, and block known-leaked passwords. | github, blog |
| Security | [Always Verify OAuth2 state Parameter](examples/Security/sec-oauth-state-csrf.md) | Generate a random unguessable state value per login start and check exact match on callback. | carousel, slide |
| Security | [Practice PII Minimization at Collection](examples/Security/sec-pii-minimization.md) | Question every form field, log payload, and analytics event before persisting personal data. | square, linkedin |
| Security | [Build Safe Email Magic-Link Logins](examples/Security/sec-magic-link-safety.md) | Use a confirmation button click on landing (POST) so corporate link prefetchers never consume tokens. | carousel |
| Security | [Inspect Unfamiliar package.json Scripts](examples/Security/sec-npm-script-safety.md) | Audit install lifecycle scripts and pin dependencies before running npm install in privileged environments. | linkedin, carousel |
| Security | [Guard Apps Against Prompt Injection](examples/Security/sec-ai-prompt-injection.md) | Never let model output execute shell commands, raw SQL, or privileged actions without strict validation. | linkedin, x |
| Security | [Design Granular Scopes for Developer APIs](examples/Security/sec-api-key-scopes.md) | Offer resource:action scopes so customer scripts never hold unnecessary delete powers. | instagram, linkedin |
| Security | [Monthly Cloud Security Hygiene Checklist](examples/Security/sec-cloud-audit-checklist.md) | Run this lightweight review every month across AWS, GitHub, and production databases. | carousel, blog |
| Security | [How to Triage a Security Bug Report](examples/Security/sec-responsible-disclosure.md) | Thank reporters quickly, reproduce privately, patch safely, and coordinate credit cleanly. | story, instagram |
| TypeScript | [type vs interface in TypeScript](examples/TypeScript/ts-type-vs-interface.md) | Use interface for extendable object contracts and type for unions, tuples, and mapped helpers. | github, blog |
| TypeScript | [Five Ways to Narrow Types in TS](examples/TypeScript/ts-narrowing-cheatsheet.md) | Visual guide covering typeof, instanceof, in operator, equality checks, and custom guards. | carousel, slide |
| TypeScript | [Ten TypeScript Utility Types Cheat Sheet](examples/TypeScript/ts-utility-cheatsheet.md) | Pocket reference for Partial, Required, Readonly, Pick, Omit, Record, Extract, Exclude, ReturnType, Awaited. | square, linkedin |
| TypeScript | [Stop Silencing Nulls with the ! Operator](examples/TypeScript/ts-avoid-non-null-bang.md) | The non-null assertion hides crashes from the compiler — check explicitly or narrow early. | carousel |
| TypeScript | [Readable Hover Types with Prettify<T>](examples/TypeScript/ts-prettify-hover.md) | One tiny mapped helper turns ugly A & B & C intersections into clean flat object previews. | linkedin, carousel |
| TypeScript | [Record<K, V> vs Map<K, V> Safety](examples/TypeScript/ts-record-vs-map-types.md) | Enable noUncheckedIndexedAccess or use Map.get() so missing keys never crash at runtime. | linkedin, x |
| TypeScript | [Keep Tuple Precision with const Generics](examples/TypeScript/ts-const-type-params.md) | Use <const T> in TypeScript 5+ so callers skip typing `as const` at every call site. | instagram, linkedin |
| TypeScript | [Write One Reusable getErrorMessage Helper](examples/TypeScript/ts-error-narrowing-helper.md) | Centralize unknown error formatting once so every API route and toast stays consistent. | carousel, blog |
| TypeScript | [Catch Explicit undefined with exactOptionalPropertyTypes](examples/TypeScript/ts-exact-optional-props.md) | Prevent sneaky PATCH bugs where { bio: undefined } overwrites existing values unintentionally. | story, instagram |
| TypeScript | [Keep Library Types Crisp & Minimal](examples/TypeScript/ts-dts-authoring.md) | Mark internal helpers private and check generated .d.ts files before publishing npm packages. | github, blog |
| TypeScript | [Validate & Narrow with asserts Functions](examples/TypeScript/ts-assertion-functions.md) | Use TypeScript asserts signatures to collapse repetitive null checks into clean early guards. | carousel, slide |
| TypeScript | [Treat `as unknown as T` as a Code Smell](examples/TypeScript/ts-double-cast-smell.md) | Every `as unknown as` bypasses TypeScript safety — document why or parse with Zod instead. | square, linkedin |
| TypeScript | [Narrow Object Variants with the `in` Operator](examples/TypeScript/ts-in-operator-check.md) | Use if ('error' in res) to differentiate API payloads cleanly even without a kind tag. | carousel |
| TypeScript | [Label Tuple Positions for Better Autocomplete](examples/TypeScript/ts-tuple-labeled.md) | Give tuple elements clear names so editors display meaning on hover immediately. | linkedin, carousel |
| TypeScript | [Freeze Nested Constants Safely](examples/TypeScript/ts-readonly-deep.md) | Use DeepReadonly or Object.freeze carefully for shared app config maps. | linkedin, x |
| TypeScript | [Keep Callback Props Flexible with Unions](examples/TypeScript/ts-variance-simple.md) | Remember parameter types are contravariant while return types are covariant. | instagram, linkedin |
| TypeScript | [Replace Giant Switches with Typed Lookup Maps](examples/TypeScript/ts-switch-object-map.md) | Use Record<Status, string> maps so adding a new status immediately enforces complete UI mapping. | carousel, blog |
| TypeScript | [Run TypeScript Natively in Node 22+](examples/TypeScript/ts-node-strip-types.md) | Stick to erasable TS syntax (no enums/namespaces) so modern Node executes .ts files directly. | story, instagram |
| TypeScript | [Speed Up Monorepo Builds with Project Refs](examples/TypeScript/ts-project-references.md) | Wire tsconfig references and composite flags so large TypeScript workspaces typecheck fast. | github, blog |
| TypeScript | [Type-Check Plain JS Files with @ts-check](examples/TypeScript/ts-jsdoc-checkjs.md) | Add // @ts-check and concise JSDoc comments to catch typos inside build and CLI scripts. | carousel, slide |
| TypeScript | [Slice Unions Cleanly with Extract & Exclude](examples/TypeScript/ts-extract-exclude.md) | Build narrower prop or route unions directly from one master union type. | square, linkedin |
| TypeScript | [Never Use Boxed String, Number, or Object Types](examples/TypeScript/ts-avoid-object-type.md) | Uppercase String and {} accept unintended values in TypeScript — use primitive lowercase types. | carousel |
| JavaScript | [JavaScript Array Methods Visual Cheat Sheet](examples/JavaScript/js-array-methods-map.md) | Stop reaching for reduce when map, filter, or Object.groupBy expresses intent more clearly. | linkedin, carousel |
| JavaScript | [Safe Nested Access with Optional Chaining](examples/JavaScript/js-optional-chaining.md) | Combine ?. with ?? for concise, null-safe reads without hiding genuine invariant errors. | linkedin, x |
| JavaScript | [Clean Function Params with Destructuring](examples/JavaScript/js-destructuring-defaults.md) | Replace confusing positional booleans with readable destructured option bags. | instagram, linkedin |
| JavaScript | [Spread {...obj} Is Only a Shallow Copy](examples/JavaScript/js-spread-shallow-trap.md) | Know that spread copies only top-level keys; use structuredClone when nesting matters. | carousel, blog |
| JavaScript | [All 8 Falsy Values in JavaScript](examples/JavaScript/js-truthy-falsy-list.md) | Memorize the exact eight falsy values to dodge subtle boolean bugs in conditionals. | story, instagram |
| JavaScript | [Four Promise Combinators Side by Side](examples/JavaScript/js-promise-combinators.md) | Compare fulfillment and rejection behavior across every built-in Promise combinator. | github, blog |
| JavaScript | [Use const by Default, let When Reassigning](examples/JavaScript/js-var-let-const.md) | Block-scoped const signals stable bindings and eliminates hoisting and loop closure surprises. | carousel, slide |
| JavaScript | [Know &&, ||, and ?? Return Values](examples/JavaScript/js-short-circuit-eval.md) | Remember React's `count && <Badge />` trap renders a literal zero on screen. | square, linkedin |
| JavaScript | [Tagged Templates Prevent Unsafe Interpolation](examples/JavaScript/js-template-tag-safety.md) | Tagged template functions receive static strings and values separately — never blind concat. | carousel |
| JavaScript | [Six Better console Methods Than console.log](examples/JavaScript/js-console-debugging.md) | Speed up browser and Node debugging with built-in table, time, trace, and dir helpers. | linkedin, carousel |
| JavaScript | [Read the Last Array Item Cleanly with .at(-1)](examples/JavaScript/js-at-negative-index.md) | Use .at() on arrays and strings for clean readable indexing from either end. | linkedin, x |
| JavaScript | [Why [10, 2, 1].sort() Returns [1, 10, 2]](examples/JavaScript/js-sort-gotcha.md) | Default sort converts elements to UTF-16 strings — pass (a, b) => a - b for numbers. | instagram, linkedin |
| JavaScript | [Combine map + filter in One Pass with flatMap](examples/JavaScript/js-flatmap-clean.md) | Return [] to skip an item or [val] to emit one cleanly inside flatMap. | carousel, blog |
| JavaScript | [Transform Objects Cleanly via Object.entries](examples/JavaScript/js-object-entries.md) | Pair Object.entries() with Object.fromEntries() instead of mutating inside for-in loops. | story, instagram |
| JavaScript | [Stop Losing Precision on 64-Bit Integer IDs](examples/JavaScript/js-bigint-ids.md) | JavaScript Number loses precision past 2^53 - 1 — serialize huge 64-bit IDs as strings. | github, blog |
| JavaScript | [Parse User Numbers Strictly Without parseInt Bugs](examples/JavaScript/js-number-parse-safe.md) | Use Number() with Number.isFinite() when validating strict numeric inputs from forms or queries. | carousel, slide |
| JavaScript | [Escape Dynamic Strings Before new RegExp()](examples/JavaScript/js-regexp-escape.md) | Never pass unescaped user text straight into new RegExp(q) — escape metacharacters or use includes(). | square, linkedin |
| JavaScript | [Replace Every Match Cleanly with replaceAll](examples/JavaScript/js-string-replaceall.md) | Use replaceAll for literal strings instead of constructing global regexes. | carousel |
| JavaScript | [for...of vs for...in: Never Mix Them Up](examples/JavaScript/js-for-of-vs-in.md) | for...in iterates enumerable string keys (including inherited ones); for...of iterates iterable values. | linkedin, carousel |
| JavaScript | [Load Heavy Modules Only When Clicked](examples/JavaScript/js-dynamic-import.md) | Defer rarely used PDF generators, charts, or syntax highlighters until users open them. | linkedin, x |
| JavaScript | [Create Custom Error Classes Cleanly](examples/JavaScript/js-error-subclass.md) | Extend native Error so instanceof checks, stack traces, and loggers all keep working. | instagram, linkedin |
| JavaScript | [Copy Text Safely with navigator.clipboard](examples/JavaScript/js-clipboard-api.md) | Use the async Clipboard API on button clicks and show brief copied confirmation. | carousel, blog |
| Node | [Node.js Event Loop Phases Visual Map](examples/Node/node-event-loop-phases.md) | Understand where setTimeout, fs I/O, setImmediate, and Promises execute on every tick. | story, instagram |
| Node | [Clean package.json Script Conventions](examples/Node/node-package-scripts.md) | Stick to predictable dev, build, test, lint, and typecheck commands across projects. | github, blog |
| Node | [npm vs pnpm vs Bun Package Managers](examples/Node/node-npm-vs-pnpm.md) | Pick pnpm for monorepos and strict imports, npm for zero-setup defaults, or Bun for speed. | carousel, slide |
| Node | [Understand Node Heap & --max-old-space-size](examples/Node/node-memory-flags.md) | Never size V8 heap equal to container memory limit — leave 25-30% for buffers and native libs. | square, linkedin |
| Node | [How Node Resolves Bare, Relative, & Export Imports](examples/Node/node-module-resolution.md) | Visual guide to ./relative.js, package.json exports, and node_modules lookup rules. | carousel |
| Node | [Tune Node HTTP Keep-Alive Above Load Balancers](examples/Node/node-http-server-timeouts.md) | Set server.keepAliveTimeout slightly higher than your load balancer's idle timeout. | linkedin, carousel |
| Node | [Always Forward Async Errors in Express](examples/Node/node-express-async-errors.md) | Upgrade to Express 5 or wrap Express 4 async routes so rejections reach error middleware. | linkedin, x |
| Node | [Node.js Production Security Checklist](examples/Node/node-security-checklist.md) | Practical baseline covering Helmet, rate limits, env validation, non-root Docker, and safe crypto. | instagram, linkedin |
| Node | [Manage Local vs Prod Env Vars Cleanly](examples/Node/node-dotenv-hygiene.md) | Separate configuration clearly across local laptops, CI runners, and cloud containers. | carousel, blog |
| Node | [Read ^ and ~ in package.json Accurately](examples/Node/node-semver-ranges.md) | Quick chart translating caret, tilde, exact, and range SemVer specifiers. | story, instagram |
| Node | [Use Clear Unix Exit Codes in Node CLIs](examples/Node/node-process-exit-codes.md) | Return 0 on success, 1 on runtime error, and 2 on invalid CLI arguments. | github, blog |
| Node | [Stream Large Text Files Line by Line](examples/Node/node-readline-stdin.md) | Combine fs.createReadStream with readline so Node never loads an entire file into RAM. | carousel, slide |
| Node | [Prefer Container Replicas Over Node Cluster](examples/Node/node-cluster-vs-replicas.md) | Avoid complex in-process cluster code inside containers — run one process per container replica. | square, linkedin |
| Node | [Combine Timeout + Cancel Signals with AbortSignal.any](examples/Node/node-abort-signal-any.md) | Use modern AbortSignal.any to merge multiple cancellation sources in one line. | carousel |
| Node | [Convert import.meta.url Safely Across OSes](examples/Node/node-url-fileurltopath.md) | Use fileURLToPath(new URL(..., import.meta.url)) instead of slicing .pathname strings. | linkedin, carousel |
| Node | [Measure Real Latency with performance.now()](examples/Node/node-perf-hooks.md) | Use node:perf_hooks timers and warm up loops before trusting micro-benchmarks. | linkedin, x |
| Node | [One Typed env.ts Module for Whole Backend](examples/Node/node-zod-env-module.md) | Validate all environment variables once at import time and export typed constants. | instagram, linkedin |
| Node | [Bound Concurrency When Calling APIs in Loops](examples/Node/node-promise-queue-limit.md) | Cap parallel outbound calls so you never trigger 429 bans or exhaust sockets. | carousel, blog |
| Node | [Observe Libraries Zero-Overhead with Diagnostics](examples/Node/node-diagnostics-channel.md) | Built-in diagnostics_channel lets observability tools subscribe without monkey-patching core. | story, instagram |
| Node | [Check Temp File Hygiene in Node Services](examples/Node/node-file-permissions-umask.md) | Never write predictable shared filenames inside /tmp — create unique random temp folders and clean up. | github, blog |
| Node | [Share Code Cleanly with npm Workspaces](examples/Node/node-workspaces-monorepo.md) | Keep shared validation schemas, types, and UI primitives inside a single workspace monorepo. | carousel, slide |
| Node | [Ten-Second Node API Production Boot Checklist](examples/Node/node-checklist-api-boot.md) | Env check, request ID, JSON logs, body limit, timeouts, /livez, /readyz, and SIGTERM drain. | square, linkedin |
| React | [Two Golden Rules of React Hooks](examples/React/react-hooks-rules.md) | Call hooks strictly at the top level of React functions so hook slot order stays identical every render. | carousel |
| React | [What Actually Triggers a React Re-Render?](examples/React/react-rerender-triggers.md) | A component re-renders only when its state changes, its parent re-renders, or its consumed Context updates. | linkedin, carousel |
| React | [useState vs useRef Decision Chart](examples/React/react-state-vs-ref.md) | Put anything shown on screen in useState; put DOM nodes, timers, and counters invisible to UI in useRef. | linkedin, x |
| React | [Switch to useReducer When States Move Together](examples/React/react-reducer-complex.md) | Replace five tangled useState flags with one predictable reducer action switch. | instagram, linkedin |
| React | [Avoid Wrapper Div Soup with Fragments](examples/React/react-fragments-clean.md) | Use <>...</> (or <Fragment key={id}> inside lists) so extra DOM wrappers never disrupt flex or grid. | carousel, blog |
| React | [Clean Conditional Rendering Patterns in JSX](examples/React/react-conditional-render.md) | Use early returns for page states and explicit booleans before && in JSX. | story, instagram |
| React | [Avoid Blind {...props} Spreading](examples/React/react-props-spreading.md) | Forward only known props on app components; reserve careful rest spreading for thin UI primitives. | github, blog |
| React | [Five Accessibility Checks for React Forms](examples/React/react-accessible-forms.md) | Make every form work effortlessly with keyboard navigation and screen readers. | carousel, slide |
| React | [Design All Four Async UI States Every Time](examples/React/react-empty-loading-error.md) | Account for loading, error, empty, and loaded states explicitly on every screen. | square, linkedin |
| React | [Clean Debounced Search Input Pattern](examples/React/react-debounced-search.md) | Update input state immediately, debounce only the network query, and cancel stale calls. | carousel |
| React | [Store Filters & Tabs in URL Search Params](examples/React/react-url-state-filters.md) | Keep search, sort, tab, and page inside the URL instead of ephemeral useState. | linkedin, carousel |
| React | [Accessible Modal Dialog Checklist](examples/React/react-modal-a11y-checklist.md) | Use battle-tested primitives like Radix Dialog instead of hand-rolling fragile div overlays. | linkedin, x |
| React | [Toast Notifications vs Inline Feedback](examples/React/react-toast-vs-inline.md) | Use subtle toasts for transient saves and persistent inline banners for failed actions. | instagram, linkedin |
| React | [Avoid Copying Props into Local State](examples/React/react-avoid-prop-sync.md) | If a parent owns the value, read it directly — or pass a key prop to reset drafts cleanly. | carousel, blog |
| React | [Virtualize 1,000+ Row Lists for 60fps](examples/React/react-virtualize-long-lists.md) | Adopt TanStack Virtual when long tables start lagging scroll or memory on mobile devices. | story, instagram |
| React | [Find Slow Components in React Profiler](examples/React/react-dev-profiler.md) | Look at render duration and 'Why did this render?' inside React DevTools Profiler. | github, blog |
| React | [Disable Buttons While Mutations Are Pending](examples/React/react-form-double-submit.md) | Track isPending state on async submits and pair with backend idempotency keys. | carousel, slide |
| React | [Fix React Hydration Mismatch Errors Fast](examples/React/react-hydration-mismatch.md) | Ensure initial client render matches server HTML identically; defer browser-only reads to useEffect. | square, linkedin |
| React | [Merge Conditional Tailwind Classes Cleanly](examples/React/react-tailwind-cn-helper.md) | Use a tiny cn() helper so className props safely override base component padding or colors. | carousel |
| React | [Keep React Components Small & Focused](examples/React/react-component-size.md) | Extract clear data hooks and focused presentational sub-components for easier code reviews. | linkedin, carousel |
| React | [Testing Library Query Priority Cheat Sheet](examples/React/react-testing-library-queries.md) | Prefer getByRole and getByLabelText over brittle data-testid selectors. | linkedin, x |
| React | [Write Helpful Component Error Fallbacks](examples/React/react-error-fallback-ux.md) | Never show raw JavaScript stack traces or generic empty boxes when a widget crashes. | instagram, linkedin |
| Nextjs | [Next.js App Router Special Files Map](examples/Nextjs/next-app-dir-files.md) | One clean visual card mapping every reserved filename in the App Router directory. | carousel, blog |
| Nextjs | [SSR vs SSG vs ISR: Pick the Right Mode](examples/Nextjs/next-ssr-ssg-isr.md) | Pre-render docs statically, revalidate blogs on edit, and dynamically render private dashboards. | story, instagram |
| Nextjs | [Keep Navigation Instant with <Link>](examples/Nextjs/next-link-prefetch.md) | Never use raw <a href> for internal routes; reserve external links for target=_blank + rel=noopener. | github, blog |
| Nextjs | [Auto-Generate Social Preview Cards in Code](examples/Nextjs/next-og-image-route.md) | Add opengraph-image.tsx using ImageResponse so every shared link shows the exact article title. | carousel, slide |
| Nextjs | [Next.js Technical SEO Launch Checklist](examples/Nextjs/next-seo-checklist.md) | Verify canonicals, robots, sitemap, JSON-LD, OG image, semantic H1, alt text, and real 404s. | square, linkedin |
| Nextjs | [What Props Can Cross the Server-Client Boundary](examples/Nextjs/next-rsc-serialization.md) | Keep props passed into 'use client' components plain serializable JSON primitives and arrays. | carousel |
| Nextjs | [Block Secret Modules from Client Bundles](examples/Nextjs/next-server-only-guard.md) | Turn accidental client imports of server secrets into immediate build-time errors. | linkedin, carousel |
| Nextjs | [Stream Fast & Slow Panels Independently](examples/Nextjs/next-suspense-granularity.md) | Show the page header and primary content immediately while analytics panels stream in. | linkedin, x |
| Nextjs | [Validate Dynamic Route Params & Search Params](examples/Nextjs/next-route-params-validate.md) | Parse params and searchParams through Zod before querying Postgres. | instagram, linkedin |
| Nextjs | [Deploy Next.js at the Edge on Cloudflare](examples/Nextjs/next-cloudflare-workers.md) | Verify Node APIs, image optimization, and caching rules when deploying Next.js to Cloudflare Workers. | carousel, blog |
| Nextjs | [Add global-error.tsx for Root Layout Crashes](examples/Nextjs/next-global-error.md) | Remember error.tsx does not catch errors thrown by its sibling layout.tsx — global-error.tsx does. | story, instagram |
| Nextjs | [Time-Based vs On-Demand Revalidation](examples/Nextjs/next-revalidate-vs-cache.md) | Pair conservative hourly ISR timers with instant webhook-triggered revalidateTag calls. | github, blog |
| Nextjs | [Server Actions vs Route Handlers Decision Guide](examples/Nextjs/next-api-vs-actions.md) | Use Server Actions for internal UI form mutations and Route Handlers for public REST APIs & webhooks. | carousel, slide |
| Nextjs | [Build Instant Light/Dark Themes with CSS Vars](examples/Nextjs/next-css-variables-theme.md) | Define semantic tokens like --bg and --fg on :root so switching themes skips re-rendering React trees. | square, linkedin |
| Nextjs | [Keep Canonical URLs Consistent Across Pages](examples/Nextjs/next-canonical-trailing.md) | Align metadataBase, canonical tags, sitemap.xml, and redirect rules to one single host format. | carousel |
| Nextjs | [Allow-List Remote Image Hosts Securely](examples/Nextjs/next-images-remote.md) | Never enable wildcards — list exact trusted CDN hostnames so nobody abuses your image optimizer. | linkedin, carousel |
| Nextjs | [Keep Admin & API Routes Out of Google](examples/Nextjs/next-robots-disallow.md) | robots.txt tells polite crawlers to skip URLs — always pair with real authentication middleware. | linkedin, x |
| Nextjs | [Load Analytics Without Hurting LCP/INP](examples/Nextjs/next-third-party-scripts.md) | Keep heavy chat widgets and tracking scripts from blocking initial paint or user clicks. | instagram, linkedin |
| Nextjs | [Consistent Page Titles with title.template](examples/Nextjs/next-metadata-template.md) | Set title.template once in root layout so subpages stay DRY and cleanly branded. | carousel, blog |
| Nextjs | [Validate Required Build Env Vars in next.config](examples/Nextjs/next-env-zod-build.md) | Check required public URLs and secrets early inside CI build checks. | story, instagram |
| Nextjs | [Preview Unpublished Drafts Safely](examples/Nextjs/next-draft-content-preview.md) | Gate Draft Mode previews behind signed cookies and exclude draft flags from RSS and sitemap.xml. | github, blog |
| Nextjs | [When to 404, 410, or 301 Redirect](examples/Nextjs/next-404-vs-redirect.md) | 301 moved pages to closest replacement; return real 404 or 410 Gone for permanently deleted junk. | carousel, slide |
| Python | [Readable Python Comprehensions Guide](examples/Python/py-list-dict-comprehensions.md) | Use list, dict, and set comprehensions cleanly without nesting three unreadable clauses. | square, linkedin |
| Python | [Four Useful Python f-string Shortcuts](examples/Python/py-fstring-tricks.md) | Use f'{var=}' for instant debug prints and format specs for aligned reports. | carousel |
| Python | [Keep *args & **kwargs Clear in APIs](examples/Python/py-args-kwargs-clean.md) | Force callers to name optional arguments explicitly so positional mix-ups become impossible. | linkedin, carousel |
| Python | [== vs `is` in Python: Never Confuse Them](examples/Python/py-is-vs-equals.md) | Value equality uses ==; object identity uses `is` — integers and strings can fail identity checks. | linkedin, x |
| Python | [Why You Never pip install into System Python](examples/Python/py-virtualenv-isolation.md) | Separate packages per repo so upgrading one app never breaks another tool on your laptop. | instagram, linkedin |
| Python | [Never Leak Password Hashes in FastAPI](examples/Python/py-fastapi-response-model.md) | Define separate UserIn, UserOut, and DB schemas so internal fields never escape API JSON. | carousel, blog |
| Python | [Always Set Timeouts on Python HTTP Calls](examples/Python/py-httpx-timeouts.md) | Unlike defaults in requests, always pass explicit connect and read timeouts. | story, instagram |
| Python | [Always Use Timezone-Aware UTC Datetimes](examples/Python/py-datetime-utc.md) | Use datetime.now(timezone.utc) everywhere so comparisons and ISO formatting never crash. | github, blog |
| Python | [Clean Branching with Python match/case](examples/Python/py-match-statement.md) | Use structural pattern matching on tagged payloads instead of deep isinstance chains. | carousel, slide |
| Python | [Stop Writing Manual Chunk Loops (batched)](examples/Python/py-itertools-recipes.md) | Leverage battle-tested C-speed helpers inside Python's standard library. | square, linkedin |
| Python | [Cover Ten Cases in One @pytest.mark.parametrize](examples/Python/py-pytest-parametrize.md) | Feed input/expected tables cleanly so failures name the exact broken row. | carousel |
| Python | [Spot Python Memory Bloat Early](examples/Python/py-memory-profiling.md) | Measure real peak allocations locally with Python's built-in tracemalloc module. | linkedin, carousel |
| Python | [Use StrEnum for Clean JSON & APIs](examples/Python/py-enum-strenum.md) | Inherit from StrEnum so equality, logs, and JSON responses work without .value noise. | linkedin, x |
| Python | [Avoid pickle on Untrusted Data Always](examples/Python/py-json-safe-load.md) | pickle executes arbitrary Python code on load — stick to JSON or yaml.safe_load(). | instagram, linkedin |
| Python | [Modern Python Config in One pyproject.toml](examples/Python/py-pyproject-toml.md) | Retire scattered setup.cfg, .flake8, and pytest.ini clutter in favor of standard pyproject.toml. | carousel, blog |
| Python | [Use Decimal for Exact Currency Math in Python](examples/Python/py-decimal-money.md) | Construct Decimal from strings (never floats) or store totals strictly as integer cents. | story, instagram |
| Python | [Never Call time.sleep or sync DB Inside async def](examples/Python/py-async-blocking-trap.md) | Keep async FastAPI endpoints genuinely async or drop `async` so FastAPI runs them in a threadpool. | github, blog |
| Python | [Use := Carefully for Clean Loop Reads](examples/Python/py-walrus-readable.md) | The walrus operator shines in while-chunk loops and regex checks — skip clever nested tricks. | carousel, slide |
| Python | [Duck Typing with Python typing.Protocol](examples/Python/py-type-narrow-protocol.md) | Define structural Protocols so mocks and real adapters plug in seamlessly. | square, linkedin |
| Python | [Guard CSV Exports Against Formula Injection](examples/Python/py-csv-injection-note.md) | Opening raw user strings inside Excel can execute embedded formulas unless sanitized. | carousel |
| Testing | [Top 5 Causes of Flaky CI Tests](examples/Testing/test-flaky-causes.md) | Quick checklist covering fixed sleeps, shared DB rows, real clocks, network calls, and order coupling. | linkedin, carousel |
| Testing | [Name Tests Like Clear Specifications](examples/Testing/test-good-test-names.md) | State the action and expected outcome clearly instead of vague names like 'test1' or 'works'. | linkedin, x |
| Testing | [Always Test Boundary Values (0, 1, Max, Max+1)](examples/Testing/test-boundary-values.md) | Skip testing five identical middle values — probe empty, zero, one, exact limit, and limit+1. | instagram, linkedin |
| Testing | [Fix Bugs Permanently with a Failing Test First](examples/Testing/test-first-regression.md) | Prove you reproduced the exact report before touching production code. | carousel, blog |
| Testing | [Stub vs Mock vs Fake vs Spy Cheat Sheet](examples/Testing/test-fake-vs-mock-vs-stub.md) | Use simple fakes and stubs for state; reserve spies/mocks for verifying critical side-effect calls. | story, instagram |
| Testing | [Keep PR Test Suites Under 5 Minutes](examples/Testing/test-ci-fast-feedback.md) | Layer parallel unit checks first, cache dependencies, and shard slow E2E suites. | github, blog |
| Testing | [Catch Weird Inputs with Property-Based Testing](examples/Testing/test-property-based.md) | Assert invariants that hold for ANY valid input instead of hand-picking three happy examples. | carousel, slide |
| Testing | [Catch Broken CSS Layouts with Visual Snapshots](examples/Testing/test-visual-regression.md) | Use Playwright screenshots on key design-system states while masking dynamic dates and avatars. | square, linkedin |
| Testing | [Run Five-Second Smoke Tests After Every Deploy](examples/Testing/test-smoke-post-deploy.md) | Hit critical read-only endpoints immediately post-deploy so broken configs trigger instant rollback. | carousel |
| Testing | [Build Readable Test Data with Factory Functions](examples/Testing/test-clean-fixtures.md) | Create makeUser(overrides) helpers so each test highlights only the fields relevant to its rule. | linkedin, carousel |
| Testing | [Always Test Negative Auth & Permission Cases](examples/Testing/test-negative-auth-matrix.md) | Assert unauthenticated callers get 401 and cross-tenant users get 403 or 404 on every private route. | linkedin, x |
| Testing | [Validate Live API Replies Against OpenAPI](examples/Testing/test-api-schema-assert.md) | Assert response JSON matches your published OpenAPI or Zod schema on every endpoint test. | instagram, linkedin |
| Testing | [Test Failure Paths, Not Just Happy Paths](examples/Testing/test-error-paths.md) | Verify users see clear recovery UI and servers never leak stack traces when dependencies fail. | carousel, blog |
| Testing | [Why 100% Line Coverage Doesn't Guarantee Quality](examples/Testing/test-coverage-myth.md) | A test executing every line with zero expect() calls scores 100% coverage and catches zero bugs. | story, instagram |
| Testing | [Debug Failing E2E Runs with Playwright Traces](examples/Testing/test-debug-traces.md) | Save trace zips automatically on first retry so CI failures replay visually on your laptop. | github, blog |
| Testing | [Write Parallel Tests for Money & Inventory](examples/Testing/test-concurrency-race.md) | Single-threaded unit tests never catch lost updates — test concurrent writes against real Postgres. | carousel, slide |
| Testing | [Unit vs Integration vs E2E Decision Guide](examples/Testing/test-contract-matrix.md) | Quick chart helping teams stop over-building slow E2E suites for pure validation logic. | square, linkedin |
| Testing | [Developer Self-Test Checklist Before Opening PR](examples/Testing/test-checklist-pr.md) | Run focused tests, inspect your diff, verify edge cases, and test the happy path by hand. | carousel |
| DevOps | [Four Deployment Strategies Compared](examples/DevOps/devops-deploy-strategies.md) | Visual matrix comparing downtime, rollback speed, compute cost, and complexity. | linkedin, carousel |
| DevOps | [Ten Git Commands Every Developer Needs Daily](examples/DevOps/devops-git-cheat-daily.md) | One clean desk reference using modern git switch and git restore instead of overloaded checkout. | linkedin, x |
| DevOps | [How to Undo Anything in Git Safely](examples/DevOps/devops-git-undo-map.md) | Never panic after a bad commit — match the exact undo command to whether you already pushed. | instagram, linkedin |
| DevOps | [Modern Container CI/CD Pipeline Blueprint](examples/DevOps/devops-docker-cicd-flow.md) | Clean visual flow covering test, scan, build, sign, deploy, and smoke-check gates. | carousel, blog |
| DevOps | [Six 12-Factor App Principles That Still Win](examples/DevOps/devops-12-factor-top6.md) | Build once, store config in env, stay stateless, log to stdout, and drain gracefully on exit. | story, instagram |
| DevOps | [Track Delivery Health with the 4 DORA Metrics](examples/DevOps/devops-dora-metrics.md) | Deploy frequency, lead time, change failure rate, and recovery time tell the real story. | github, blog |
| DevOps | [Keep Hooks Fast with Pre-Commit Checks](examples/DevOps/devops-git-hooks-husky.md) | Reserve slow test suites for CI; keep pre-commit under two seconds so developers never skip it. | carousel, slide |
| DevOps | [Semantic Versioning (MAJOR.MINOR.PATCH) Guide](examples/DevOps/devops-semver-rules.md) | One clear visual reference showing when to bump 1.0.0 vs 0.1.0 vs 0.0.1. | square, linkedin |
| DevOps | [Keep Dev, Staging, and Prod Aligned](examples/DevOps/devops-env-parity.md) | Run the same database engine, Node major, and container image shape across every environment. | carousel |
| DevOps | [Why ClickOps Breaks Growing Engineering Teams](examples/DevOps/devops-iac-vs-clickops.md) | Console clicks feel fast today and cause mystery outages, untracked costs, and unrebuildable DR tomorrow. | linkedin, carousel |
| DevOps | [Write User-Friendly Release Notes](examples/DevOps/devops-release-notes-good.md) | Group highlights into New, Improved, and Fixed with one clear line per item. | linkedin, x |
| DevOps | [Rollback vs Roll Forward During an Outage](examples/DevOps/devops-rollback-vs-rollforward.md) | When users are impacted right now, restore the last known healthy version before chasing the bug. | instagram, linkedin |
| DevOps | [Monorepo vs Polyrepo: Practical Trade-Offs](examples/DevOps/devops-monorepo-vs-polyrepo.md) | Monorepos make atomic cross-app refactors easy; polyrepos isolate independent ownership cleanly. | carousel, blog |
| DevOps | [Keep Staging Useful Without Turning It into a Bottleneck](examples/DevOps/devops-staging-checklist.md) | Automated smoke tests and preview environments beat one contested shared staging server. | story, instagram |
| DevOps | [Zero-Downtime Secret Rotation Pattern](examples/DevOps/devops-secrets-rotation.md) | Use dual-key grace windows whenever rotating API keys, JWT signing secrets, or webhook secrets. | github, blog |
| DevOps | [Write Exact Cache Keys for Fast CI Builds](examples/DevOps/devops-ci-caching-keys.md) | Hash the exact lockfile and OS/runtime version so CI never restores broken mismatched artifacts. | carousel, slide |
| Observability | [Logs vs Metrics vs Traces Cheat Sheet](examples/Observability/obs-three-pillars-map.md) | Use metrics to detect spikes, traces to pinpoint slow hops, and logs to read exact error context. | square, linkedin |
| Observability | [SLI vs SLO vs SLA Explained Simply](examples/Observability/obs-sli-slo-sla.md) | SLI is the measurement, SLO is your team's target, and SLA adds business penalties. | carousel |
| Observability | [Uptime Nines Translated to Real Downtime](examples/Observability/obs-nines-downtime.md) | Adding each extra nine multiplies infrastructure and on-call complexity drastically. | linkedin, carousel |
| Observability | [Five Rules to Eliminate Alert Fatigue](examples/Observability/obs-alert-fatigue.md) | Every noisy alert trains engineers to ignore the one page that actually matters. | linkedin, x |
| Observability | [Anatomy of a Great Structured Log Line](examples/Observability/obs-good-log-line.md) | One JSON line should answer who, what, where, and how long without digging elsewhere. | instagram, linkedin |
| Observability | [Write Calm Incident Status Page Updates](examples/Observability/obs-status-page-comms.md) | Share impact, current status, workaround, and exact next update time — avoid guessing root causes. | carousel, blog |
| Observability | [Five-Step Triage for Sudden API Latency](examples/Observability/obs-debug-latency-checklist.md) | Follow a calm repeatable checklist instead of randomly restarting pods. | story, instagram |
| Observability | [Keep Error Tracking Actionable (No Noise)](examples/Observability/obs-error-grouping-sentry.md) | Turn error trackers into signal by attaching release tags, user IDs, and clear severity filters. | github, blog |
| Observability | [Monitor Real Paths, Not Just Static Home](examples/Observability/obs-uptime-endpoints.md) | Pair an external static ping with an authenticated synthetic flow touching real logic. | carousel, slide |
| Observability | [Overlay Deploy Markers on Every Metric Graph](examples/Observability/obs-deploy-markers.md) | Send release SHA events to Grafana, Datadog, or CloudWatch on every production deploy. | square, linkedin |
| Observability | [Design Clean /health Endpoint JSON](examples/Observability/obs-health-response-json.md) | Return simple status fields and HTTP 503 when critical dependencies fail. | carousel |
| Observability | [Tier Log Storage to Slash Observability Bills](examples/Observability/obs-retention-tiers.md) | Stop paying premium SaaS search rates for six-month-old debug traces. | linkedin, carousel |
| Observability | [Prometheus Histogram vs Summary Cheat Sheet](examples/Observability/obs-histogram-vs-summary.md) | Client summaries cannot be averaged across instances — use histograms for fleet-wide p95/p99. | linkedin, x |
| Observability | [Five Ways to Cut Mean Time to Recovery (MTTR)](examples/Observability/obs-mttr-checklist.md) | Fast rollbacks, clear logs, deploy markers, runbooks, and rehearsed drills beat heroic guessing. | instagram, linkedin |
| Observability | [Name Trace Spans Clearly & Low-Cardinality](examples/Observability/obs-tracing-spans-tips.md) | Attach dynamic IDs and payloads as span attributes instead of stuffing them inside span titles. | carousel, blog |
| SystemDesign | [Latency Numbers Every Developer Should Feel](examples/SystemDesign/sd-latency-numbers.md) | Keep rough order-of-magnitude instincts so you spot chatty N+1 and cross-region bugs instantly. | story, instagram |
| SystemDesign | [Vertical vs Horizontal Scaling Trade-Offs](examples/SystemDesign/sd-vertical-vs-horizontal.md) | Scale up simply first; scale horizontally when you need high availability or hit single-box limits. | github, blog |
| SystemDesign | [Keep Web APIs Stateless for Effortless Scaling](examples/SystemDesign/sd-stateless-services.md) | Any server instance should be able to answer any user request identically. | carousel, slide |
| SystemDesign | [Message Queue vs Pub/Sub Topic](examples/SystemDesign/sd-queue-vs-topic.md) | Use queues when each job runs once; use topics when multiple independent services react. | square, linkedin |
| SystemDesign | [Why Exactly-Once Delivery Is Practically At-Least-Once](examples/SystemDesign/sd-at-least-once.md) | Distributed networks retry timeouts — expect duplicate deliveries and deduplicate cleanly. | carousel |
| SystemDesign | [What a Reverse Proxy Actually Does for You](examples/SystemDesign/sd-reverse-proxy-roles.md) | Understand why Nginx, Envoy, Caddy, or ALB sits in front of Node/Python app servers. | linkedin, carousel |
| SystemDesign | [Where Caching Lives Across a Web Stack](examples/SystemDesign/sd-caching-layers-map.md) | Layer simple cache headers from the edge inward before adding complex application caching. | linkedin, x |
| SystemDesign | [Simple Back-of-the-Envelope Scale Sanity Check](examples/SystemDesign/sd-estimation-guide.md) | Skip false precision — round to powers of ten to spot obvious bottlenecks early. | instagram, linkedin |
| SystemDesign | [Modular Monolith Before Microservices](examples/SystemDesign/sd-monolith-first.md) | Build clear internal modules sharing one deploy and DB; split out services only when team/scale forces it. | carousel, blog |
| SystemDesign | [How a URL Shortener Works at Scale](examples/SystemDesign/sd-url-shortener-flow.md) | Classic clean architecture breakdown from short-code generation to edge redirects. | story, instagram |
| SystemDesign | [Design a Multi-Channel Notification Pipeline](examples/SystemDesign/sd-notification-system.md) | Validate preferences once, fan out per channel queue, retry failures, and cap spam rates. | github, blog |
| SystemDesign | [Where to Place Rate Limiting in Your Stack](examples/SystemDesign/sd-rate-limiter-placement.md) | Layer coarse IP limits at WAF/CDN and precise user/key quotas in your API gateway or Redis. | carousel, slide |
| SystemDesign | [Understand East-West vs North-South Traffic](examples/SystemDesign/sd-zero-trust-mesh.md) | North-south crosses your internet edge; east-west flows between internal microservices. | square, linkedin |
| SystemDesign | [One-Page System Design Doc Template](examples/SystemDesign/sd-design-doc-template.md) | Short crisp RFC layout developers actually finish reading and reviewing. | carousel |
| Linux | [Six Power Pipes Every Terminal User Uses](examples/Linux/linux-pipe-cheatsheet.md) | Slice logs, count errors, and summarize CSVs straight from the shell in seconds. | linkedin, carousel |
| Linux | [Essential Linux Process Signals Cheat Sheet](examples/Linux/linux-signals-map.md) | Always give apps SIGTERM to drain gracefully before escalating to unstoppable SIGKILL. | linkedin, x |
| Linux | [Export, Unset, and Scope Shell Env Vars](examples/Linux/linux-env-vars-shell.md) | Prefix a single command with KEY=val instead of exporting sensitive tokens globally. | instagram, linkedin |
| Linux | [Survive Dropped SSH Sessions with tmux](examples/Linux/linux-tmux-basics.md) | Four essential tmux commands so a flaky Wi-Fi blip never kills a running server job. | carousel, blog |
| Linux | [Save Typing with ~/.ssh/config Aliases](examples/Linux/linux-ssh-config.md) | Configure host aliases, Ed25519 keys, and keepalives once inside your user SSH config. | story, instagram |
| Linux | [Search Code 10x Faster with ripgrep (rg)](examples/Linux/linux-grep-rg-fast.md) | Replace slow recursive grep -rn with modern rg for instant repo-wide searches. | github, blog |
| Linux | [Read Linux Load Average Correctly](examples/Linux/linux-top-htop-load.md) | Compare 1/5/15-minute load averages strictly against total CPU cores (`nproc`). | carousel, slide |
| Linux | [Master stdout (1), stderr (2), and 2>&1](examples/Linux/linux-redirect-streams.md) | Understand file descriptors 0/1/2 so cron jobs and CI pipelines never swallow failures. | square, linkedin |
| Linux | [Find & Clean Old Files Safely with find](examples/Linux/linux-find-safe.md) | Use find with -mtime and -name to clean logs or artifacts predictably. | carousel |
| Linux | [Understand Hard Links vs Symbolic Links](examples/Linux/linux-symlink-ln.md) | Use symbolic links for switching versions or dotfiles; know what breaks when targets move. | linkedin, carousel |
| Linux | [Test TCP Port Reachability Fast with nc](examples/Linux/linux-http-nc-telnet.md) | Check raw TCP connectivity on port 5432 or 6379 in one second using netcat. | linkedin, x |
| Linux | [Inspect TLS Certificates & Chains with openssl](examples/Linux/linux-openssl-cert-check.md) | Debug HTTPS handshake failures and wrong certificates with one quick command. | instagram, linkedin |
| Linux | [Stop Committing Build Trash with .gitignore](examples/Linux/linux-git-ignore-tip.md) | Keep project ignores focused on build outputs and move personal editor files to global gitignore. | carousel, blog |
| Linux | [Use $? and && / || Cleanly in Shell Scripts](examples/Linux/linux-exit-status-check.md) | Use && so step 2 runs only when step 1 succeeds; use ; only for truly independent checks. | story, instagram |
| Frontend | [Core Web Vitals Targets on One Card](examples/Frontend/fe-core-web-vitals.md) | Memorize Google's exact 'Good' thresholds measured at p75 on real mobile devices. | github, blog |
| Frontend | [border-box Makes CSS Sizing Predictable](examples/Frontend/fe-css-box-model.md) | Stop padding and borders from unexpectedly widening cards past 100%. | carousel, slide |
| Frontend | [Tame Crazy z-index: 99999 Wars with isolation](examples/Frontend/fe-z-index-isolation.md) | Keep header, dropdown, modal, and toast layers on one tiny named z-index scale. | square, linkedin |
| Frontend | [Check WCAG Color Contrast Ratios Fast](examples/Frontend/fe-color-contrast-wcag.md) | Target at least 4.5:1 contrast for regular text and 3:1 for large headings and UI borders. | carousel |
| Frontend | [Ship Tiny Crisp Logos & Icons with SVG](examples/Frontend/fe-svg-optimization.md) | Keep icons crisp at every retina scale while stripping bloated editor metadata from SVGs. | linkedin, carousel |
| Frontend | [Build Truly Reusable Cards with Container Queries](examples/Frontend/fe-css-container-queries.md) | Use @container so a card adapts cleanly whether placed inside a narrow sidebar or wide grid. | linkedin, x |
| Frontend | [Stop Page Jump When Scrollbars Appear](examples/Frontend/fe-scrollbar-gutter.md) | Keep centered layouts from shifting left/right when switching short and long pages. | instagram, linkedin |
| Frontend | [Make Mobile Buttons Easy to Tap (44×44px)](examples/Frontend/fe-min-tap-target.md) | Small 16px icons frustrate thumb taps — pad interactive hit boxes cleanly to 44px. | carousel, blog |
| Frontend | [Eliminate Orphan Words with text-wrap: balance](examples/Frontend/fe-text-balance.md) | Add text-wrap: balance to headings and text-wrap: pretty to short descriptions. | story, instagram |
| Frontend | [Write Useful Image alt Text (SEO & A11y)](examples/Frontend/fe-image-alt-guide.md) | Write clear concise alt text for content images and empty alt='' for purely decorative art. | github, blog |
| Frontend | [Add autocomplete Attributes on Auth & Address Forms](examples/Frontend/fe-autocomplete-attrs.md) | Use standard tokens like email, current-password, and one-time-code on every input. | carousel, slide |
| Frontend | [Organize Design Tokens in Three Tiny Tiers](examples/Frontend/fe-css-vars-tokens.md) | Keep dark mode and rebranding effortless by mapping UI styles strictly to semantic tokens. | square, linkedin |
| Frontend | [Pick cookie vs localStorage vs sessionStorage vs IndexedDB](examples/Frontend/fe-browser-storage-map.md) | Match sensitivity, lifetime, size limit, and server-send behavior cleanly. | carousel |

## In a terminal

It needs Node.js 22 or newer.

```bash
npx @cybertechmind/md2magic-image@latest post.md
```

This opens the file in your browser and follows every change. To make all images without a window:

```bash
npx @cybertechmind/md2magic-image@latest make post.md
```

To begin with an article instead of an empty file:

```bash
npx @cybertechmind/md2magic-image@latest from article.md
```

And for Claude Code:

```bash
claude mcp add md2image -- npx -y @cybertechmind/md2magic-image@latest mcp
```

The package `md2image` on npm belongs to somebody else. Ours is `@cybertechmind/md2magic-image`.

## Work on it

```bash
npm install && npm run dev
```

New layouts are welcome: [CONTRIBUTING.md](CONTRIBUTING.md). What comes next is in [the plan](docs/plan.md).

[MIT licence](LICENSE)
