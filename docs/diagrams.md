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

## From a repository

**From repo** reads up to 60 files of a repository and draws what it finds: dependencies and Docker Compose services, Prisma models, GitHub workflows, Terraform or Kubernetes manifests.

## Save, share, export

- **Save** commits to `docs/architecture/<name>.md`, or to the path you choose, and can put a picture of each diagram beside it for GitHub.
- **Pull request** makes a branch, commits and opens the pull request.
- **Share** packs the diagrams into the link itself, with an optional password and expiry date.

The [language on one page](https://md2arch.cybertechmind.com/llms-full.txt) has all of it, for people and for AI tools.
