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
