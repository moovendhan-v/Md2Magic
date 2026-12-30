import type { DiagramKind } from "@/domain/dsl/types";

/** Everything the front page says. Its diagrams are drawn by the app itself. */
export const REPO = "https://github.com/moovendhan-v/Md2Magic/tree/main/apps/md2arch";
export const DOCS = "https://md2magic.cybertechmind.com/docs/diagrams";
export const VSCODE = "https://marketplace.visualstudio.com/items?itemName=moovendhan-the-cybertechmind.md2arch";

export const DEMOS: { name: string; kind: DiagramKind; file: string; source: string }[] = [
  {
    name: "Architecture", kind: "architecture", file: "orders",
    source: `diagram architecture
direction right

shop "Shop" [icon: users]

group aws "AWS" [icon: cloud, color: #f59e0b] {
  api "Orders API" [icon: aws-lambda]
  db "Orders" [icon: aws-dynamodb]
  files "Invoices" [icon: aws-s3]
  bus "Events" [icon: aws-eventbridge]
  mail "Emails" [icon: aws-ses]
}

1. shop -> api
2. api -> db
3. api -> files
4. api --> bus : Paid
5. bus --> mail
`,
  },
  {
    name: "Flowchart", kind: "flowchart", file: "release",
    source: `diagram flowchart
direction down

push "Push to main" [shape: pill, icon: github]
test "Run tests" [icon: githubactions]
ok "Passed?" [shape: diamond]
fix "Push a fix"
live "Live" [shape: pill]

push -> test -> ok
ok -> live : Yes
ok -> fix : No
fix -> test
`,
  },
  {
    name: "Data model", kind: "erd", file: "shop-tables",
    source: `diagram erd

entity customers "customers" {
  id uuid pk
  email text unique
}

entity orders "orders" {
  id uuid pk
  customer_id uuid
  total int
}

entity items "order_items" {
  order_id uuid
  product text
  amount int
}

orders -> customers : customer_id
items -> orders : order_id
`,
  },
  {
    name: "Sequence", kind: "sequence", file: "sign-in",
    source: `diagram sequence

browser "Browser" [icon: web]
app "Your app" [icon: nextjs]
gh "GitHub" [icon: github]

browser -> app : Sign in
app --> browser : Go to GitHub
browser -> gh : Allow
gh --> app : Code
app -> gh : Code for a token
gh --> app : Token
app --> browser : Signed in
`,
  },
];

/** One diagram for the player, with what its services can take. */
export const PLAY = `# A busy shop

\`\`\`md2arch
diagram architecture
direction right

users "Shoppers" [icon: users, sends: 120/s]
cdn "CDN" [icon: cloudflare]
api "Orders API" [icon: aws-fargate, handles: 50/s, scale: 1-6]
cache "Cache" [icon: redis, shape: cylinder]
db "Database" [icon: postgres, shape: cylinder, handles: 300/s]
queue "Paid orders" [icon: queue]
worker "Email worker" [icon: aws-lambda, handles: 20/s, scale: 1-8]

1. users -> cdn : Open the shop
2. cdn -> api : Place an order
3. api -> cache : Prices
4. api -> db : Save the order
5. api --> queue : Order paid
6. queue --> worker : Send the receipt
\`\`\`

1. Someone opens the shop. The pages come from the CDN.
2. The order goes to the API.
3. Prices are read from the cache, which is quicker than the database.
4. The order is saved.
5. A message says that the order is paid. Nobody waits for it.
6. The worker takes the message and sends the receipt.
`;
export const MODES = [
  { id: "present", name: "Step by step", text: "Arrows draw themselves in order, and each step says what happens. It can be read aloud." },
  { id: "live", name: "Live traffic", text: "Send requests through it. Queues fill up, services start copies, and limits turn requests away." },
  { id: "failure", name: "What breaks", text: "Click a box to switch it off. See what stops, what waits and what still works." },
] as const;

export const PAINS = [
  { id: "place", pain: "An hour of lining up boxes", fix: "It finds the places", detail: "Write the names and the arrows. Everything gets its place, and you can still drag a box to where you want it." },
  { id: "old", pain: "The diagram shows last year's system", fix: "It lives next to the code", detail: "The text is in your repository. A change to the system and to its diagram go through the same pull request." },
  { id: "icons", pain: "Looking for the right cloud icon", fix: "The icons are already here", detail: "AWS, Azure, Google Cloud, Kubernetes and many tools. Or bring your own as SVG." },
  { id: "code", pain: "Nobody has time to draw what exists", fix: "Read it from the repository", detail: "Terraform, Kubernetes, Docker Compose, Prisma and GitHub Actions become a first diagram that you can change." },
] as const;

export const AI = [
  { id: "mcp", name: "MCP", about: "Your agent changes the diagram that is open in your browser. You see each change on the canvas, and accept it or not. In Claude Code:", code: "claude mcp add md2arch -- npx -y @cybertechmind/md2magic-arch" },
  { id: "utcp", name: "UTCP", about: "The same tools over HTTP, for agents that call tools directly. Start it, and give your agent the address:", code: "npx -y @cybertechmind/md2magic-arch serve\n\nhttp://127.0.0.1:4127/utcp" },
  { id: "chat", name: "Any chat", about: "ChatGPT, Claude, Gemini and others only have to write the text. This page tells them how.", code: "Read https://md2arch.cybertechmind.com/llms-full.txt first.\nThen draw: ...\nGive me only the diagram." },
];
export const AI_PROMPT = "Put a queue between the API and the emails.";
export const AI_RESULT = `diagram architecture
direction right
api "Orders API" [icon: aws-lambda]
queue "Email jobs" [icon: aws-sqs, color: #16a34a]
mail "Emails" [icon: aws-ses]
api -> queue : Order paid [color: #16a34a]
queue -> mail [color: #16a34a]
`;

export const FEATURES: [string, string][] = [
  ["Edit on the drawing", "Rename, connect, group and recolour with the mouse. The text follows."],
  ["Many pages, one file", "A workspace is one Markdown file with text around its diagrams."],
  ["Pictures for GitHub", "Each save can add an SVG, so the diagram also shows where the file is read."],
  ["PNG and SVG", "Save a picture, or copy it straight into a chat or a slide."],
  ["A link is enough", "The diagram travels inside the link. Add a password or a last day."],
  ["Slides and documents", "md2slides and md2docs show the same diagram."],
];

export const FAQ: [string, string][] = [
  ["Is it free?", "Yes. md2arch is open source under the MIT licence, and there is nothing to buy."],
  ["Do I need an account?", "No. Diagrams are kept in your browser. Sign in with GitHub when you want to save them to a repository."],
  ["Do I have to learn a language?", "No. Everything can be done on the canvas, and md2arch writes the text for you. The text is short, so many people switch to it."],
  ["Is the live traffic a load test?", "No. It is a simple model that shows how the parts work together. Its numbers come from the diagram."],
  ["Can it read a private repository?", "Yes, after you sign in with GitHub. Without signing in, it reads public ones."],
  ["Can I use the cloud icons in my own documents?", "They belong to their vendors, who mostly allow them in architecture diagrams. Look at their terms if you want to do more with them."],
];
