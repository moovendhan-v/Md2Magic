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
