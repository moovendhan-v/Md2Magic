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
