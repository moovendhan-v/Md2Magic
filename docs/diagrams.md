# Diagrams with md2arch

Say what exists and what talks to what. md2arch finds the places, the icons and the lines.

[Open md2arch](https://arch.md2magic.cybertechmind.com/)

## A diagram

````md
## Orders

```md2arch
direction right
users "Users" [icon: users]

group aws "AWS" [icon: cloud] {
  api "API | takes orders" [icon: aws-fargate]
  jobs "Jobs" [icon: aws-sqs]
  db "Orders" [icon: aws-aurora]
}

1. users -> api : HTTPS
2. api -> db : SQL
3. api --> jobs : enqueue
```
````

One statement on each line. `#` after a space starts a comment.

## Things

```text
id "Name | small text" [icon: aws-fargate, shape: box, color: #f59e0b]
```

- Only the id is needed. It starts with a letter, and can hold letters, digits, `_`, `.` and `-`.
- `shape` is `box`, `pill`, `diamond`, `cylinder` or `text`.
- Icons come from AWS (`aws-lambda`), Azure (`azure-functions`), Google Cloud (`gcp-cloud-run`), Kubernetes (`k8s-pod`), and many technologies (`postgres`, `nextjs`). [All names](https://md2arch.cybertechmind.com/icons.txt).

## Connections

| Write | Get |
| --- | --- |
| `a -> b` | A call |
| `a --> b` | A dashed line, for work that happens later |
| `a <-> b` | Both ways |
| `a -> b : HTTPS` | With a label |
| `a -> b -> c` | A chain |
| `a -> b [color: #16a34a]` | A coloured line |
| `1. a -> b`, `2a. b -> c`, `2b. b -> d` | Numbered steps. `2a` and `2b` happen side by side |

## Boundaries

`group id "Name" [icon: aws-vpc] { … }` draws an account, a VPC, a cluster or anything else that contains things. Groups can be nested, and a connection can end at one.

## Styles

`style: dark-glow` on a line of its own gives an architecture diagram or a flowchart a finished look, with a layout to match. Leave out `direction` then. Without a style, the diagram is plain and follows the light or dark theme of the page.

| Style | Good for |
| --- | --- |
| `client-clean` | Proposals and solution designs |
| `aws-frames` | Cloud architecture, for engineers |
| `dark-glow` | Talks, videos and developer pages |
| `hand-sketch` | Blog posts, workshops and first ideas |
| `colour-bands` | An overview for managers |
| `mono-line` | Papers, books and print |
| `blueprint` | Networks, sites and infrastructure plans |
| `pastel-flow` | Onboarding, journeys and start-up decks |
| `swim-lanes` | A process that several teams share |
| `icon-story` | Social posts and lessons |

On the canvas, the palette button at the bottom left shows all ten. The same names work in [documents](documents.md).

## Other kinds

The first line says which: `diagram architecture` (without a line, this one), `diagram flowchart`, `diagram sequence` or `diagram erd`.

````md
## Data model

```md2arch
diagram erd
entity users "users" {
  id uuid pk
  email text
}
entity orders "orders" {
  id uuid pk
  user_id uuid fk
}
users -> orders : has many
```

## Sign in

```md2arch
diagram sequence
browser -> api : email and password
api -> db : find the user
api --> browser : session cookie
```
````

## Numbers for the live traffic

| Write in the brackets | Meaning |
| --- | --- |
| `sends: 200/s` | What a client sends |
| `handles: 50/s` | What one copy can take |
| `scale: 1-10` | The least and the most copies |
| `limit: 100/s` | More than this is turned away |
| `size: 0.25 vCPU 1 GB` | Only shown |

A connection labelled `80%` takes that part of the requests. What happens with these numbers is in [Present](present.md).

## From your files

Open [From code](https://md2magic.cybertechmind.com/view?from=code), and drop or paste Docker Compose, Kubernetes, Terraform or OpenAPI files. They become a Markdown page with a first diagram, which you can change, take a tour of and save. The files are read in your browser and uploaded nowhere.

| From | Boxes and frames | Arrows |
| --- | --- | --- |
| Docker Compose | Services, networks | `depends_on`, `links`, settings and commands that name another service, published ports |
| Kubernetes | Ingresses, routes, Services, workloads, namespaces | Ingress to Service, Service to the workload that its selector fits, settings and ConfigMaps that name a Service |
| Terraform | Resources, modules, networks | References, also through `locals` and task definitions, target groups, event sources, and rights to use something (`may use`) |

- **Values are left out.** A setting such as `postgres://user:password@db` only gives an arrow to `db` with the label PostgreSQL. Secrets, `.env`, `.tfvars` and state files are not read.
- **Supporting parts are left out**, such as roles, routes and certificates. The page says how many.
- **Large systems stay readable.** Above 25 boxes, boxes that are alike become one. Then those with the fewest arrows are left out, and the page names them.
- **Limits:** 100 files, 500 KB for each, 2 MB together. Helm templates have to be filled in first, with `helm template`.

The files don't say everything. Check the diagram before you rely on it.

### The flows of an API

An OpenAPI file (3.0, 3.1 or Swagger 2, as YAML or JSON) lists the calls of an API, but not their order. From code finds the main flows, and writes a page with a sequence diagram, notes and `curl` examples for each one. At the end is a table of all calls. No AI is used. These are the rules:

1. **Links first.** If the file has OpenAPI `links`, they give the order.
2. **Then ids.** If the answer of `POST /orders` has an `id`, the calls that need an `orderId` or are below `/orders/{id}` come after it. What a call needs from elsewhere, such as a `productId`, comes before it.
3. **One thing from beginning to end:** create, add to it, read, change, actions such as `/orders/{id}/pay`, and last what ends it, such as cancel or delete. If the answers don't show an id, the paths alone give the order, and the page says so.
4. **Sign in** is the first step when the calls need a token and the file has a call that gives one.
5. **Callbacks** come after the call that starts them. Webhooks have a diagram of their own, because the file doesn't say when they are sent.

A flow has up to 8 steps, and each one is a call or a message in the file. The page starts with up to 6 flows. Tick others on or off before you make it. The page says what was left out.

- **Examples** are made from the types and examples in the file. Tokens, passwords, keys, e-mail addresses and long codes are replaced by names such as `$TOKEN`. The address of the first server is shown. Look through the page before you share it.
- **References** (`$ref`) are followed inside the file only. Put an API with several files into one file first.
- **Your own AI can go on from there.** Press **Copy the text**, and give it to your AI with the saved page. It asks for better names and a better order.

## What needs what

**What breaks** in the presenter switches boxes off and [follows the arrows](present.md). It is right if the arrows are:

- Draw an arrow from what needs something to what it needs: `api -> db`.
- Draw the queue, topic or stream where there is one. It keeps what is before it going.
- Use a dashed arrow for what the caller can do without.
- Give a cache or a replica its icon or its name: `cache "Cache" [icon: redis]`.

## From a repository

**From repo** reads up to 60 files of a repository and draws what it finds: dependencies and Docker Compose services, Prisma models, GitHub workflows, Terraform or Kubernetes manifests.

## Save, share, export

- **Save** commits to `docs/architecture/<name>.md`, or to the path you choose, and can put a picture of each diagram beside it for GitHub.
- **Pull request** makes a branch, commits and opens the pull request.
- **Share** packs the diagrams into the link itself, with an optional password and expiry date.

The [language on one page](https://md2arch.cybertechmind.com/llms-full.txt) has all of it, for people and for AI tools.
