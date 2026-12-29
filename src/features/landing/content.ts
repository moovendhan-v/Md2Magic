import { BRAND } from "@/lib/brand";

/** All landing-page copy, in one place (edit words here, not in components). */

export const HERO = {
  title: "Your slides are just a Markdown file.",
  sub: "Write plain text in your repository. It becomes a designed deck that you present, share as a link, or save as PowerPoint.",
};

/** The slides of the live demo. Each is a whole deck, and can be edited on the page. */
export const DEMOS: { name: string; icon: string; file: string; md: string }[] = [
  {
    name: "Cards", icon: "squares-four", file: "launch.md",
    md: `---
theme: slate
mode: light
accent: #2a5cf0
font: grotesk
bodyScale: 1.35
---

^ Launch review
# Why teams switch

:::cards cols=3
- lightning | Fast | Under 80 ms, everywhere
- shield-check | Safe | The bank handles the cards
- code | Typed | TypeScript, Go and Python
:::

> [!TIP] Try it: add a fourth card.`,
  },
  {
    name: "Numbers", icon: "chart-bar", file: "q3-review.md",
    md: `---
theme: zinc
accent: #fbbf24
---

^ Q3 review
# Builds take 4 minutes now

:::stats style=plain
- 4 min | Build time | was 38
- 12 | Releases a week | was 2
:::

:::chart style=column
- Apr | 38
- May | 31
- Jun | 19
- Jul | 9
- Aug | 4
:::`,
  },
  {
    name: "Diagram", icon: "tree-structure", file: "system.md",
    md: `---
theme: zinc
mode: light
accent: #7443e6
---

# What happens when you pay

\`\`\`arch
Shop => Checkout API: HTTPS
AWS {
  Checkout API [go]
  PostgreSQL | orders
  Redis | cart
  SQS | emails
}
Checkout API => PostgreSQL
Checkout API -> Redis
Checkout API -> SQS
Checkout API -> Stripe: card
\`\`\``,
  },
  {
    name: "Code", icon: "code", file: "retries.md",
    md: `---
theme: night
accent: #34d399
bodyScale: 1.25
---

# Retry, but not forever

\`\`\`ts retry.ts {3-5}
async function retry(call, tries = 3) {
  for (let n = 0; n < tries; n++) {
    try { return await call() } catch {
      await sleep(2 ** n * 100)
    }
  }
  throw new Error("Still down")
}
\`\`\``,
  },
  {
    name: "Timeline", icon: "path", file: "roadmap.md",
    md: `---
style: blueprint
bodyScale: 1.4
---

^ Roadmap
# From beta to everyone

:::timeline style=h
- March | Closed beta
- May | Open to all teams
- August | Apple Pay?
- October | Old checkout off?
:::`,
  },
];

export const PAINS: { id: string; pain: string; fix: string; detail: string }[] = [
  { id: "code", pain: "Pasted code that is old by Friday", fix: "Code comes from your repository", detail: "Show lines of a real file, step through them, and let the slide follow when the file changes." },
  { id: "git", pain: "“Which version did we send the client?”", fix: "Every change is a commit", detail: "Compare two versions, go back, or let someone review the slides in a pull request." },
  { id: "design", pain: "Waiting for design help", fix: "One word changes the look", detail: "Pick a design, or drag things around. The text stays easy to read." },
  { id: "link", pain: "A 40 MB file by email", fix: "Send a link", detail: "The deck travels inside the link, so nothing is uploaded. Add a password if you like." },
];

const SAME = "\n^ Team day\n# Ship small, ship often\nFour habits that keep releases boring";
/** The slides in the pictures of PAINS. */
export const STALE = {
  code: "---\ntheme: zinc\naccent: #60a5fa\nnums: false\ntitleScale: 1.2\nbodyScale: 1.5\nstyle: frame\n---\n## How we sign a request\n```ts src/sign.ts {2-3}\nexport function sign(body: string) {\n  const key = process.env.SIGNING_KEY\n  return hmac(\"sha256\", key, body)\n}\n```",
  light: `---\ntheme: slate\nmode: light\naccent: #2a5cf0\nnums: false\ntitleScale: 1.2\nbodyScale: 1.5\n---${SAME}`,
  loud: `---\nstyle: loud\nnums: false\ntitleScale: 1.2\nbodyScale: 1.5\n---${SAME}`,
};

export const WORKFLOW: { title: string; text: string; code: string; slide: string }[] = [
  {
    title: "Write it",
    text: "Type it yourself, click on the slide, or ask your AI. Cards, charts and diagrams are a few lines of text.",
    code: "## Three things we learned\n\n:::cards style=numbered cols=3\n- | Measure first | …\n- | Cache less | …\n:::",
    slide: "---\ntheme: slate\nmode: light\naccent: #2a5cf0\nnums: false\ntitleScale: 1.2\nbodyScale: 1.5\nstyle: waves\n---\n^ Performance week\n## Three things we learned\n:::cards style=numbered cols=3\n- | Measure first | The slow part was not where we looked\n- | Cache less | Half of the entries were never read\n- | Say no | Two features went, nobody asked\n:::",
  },
  {
    title: "Push it",
    text: "Commit from the app or from your terminal. The deck sits next to the code that it explains.",
    code: "git add decks/q3.md\ngit commit -m \"Q3 review: add results\"\ngit push",
    slide: "---\ntheme: zinc\naccent: #60a5fa\nnums: false\ntitleScale: 1.2\nbodyScale: 1.5\nstyle: peaks\n---\n^ Q3 review\n## Results\n:::stats style=boxed\n- 42% | Faster deploys | +12%\n- 99.9% | Uptime\n- 3x | More releases | +1x\n:::",
  },
  {
    title: "Present it",
    text: "With notes, a timer, a pen and your phone as the remote. Or send the link, and people read it alone.",
    code: "/v#your-deck   a link\ndeck.html      one file, works offline\ndeck.pptx      for PowerPoint\ndeck.pdf       one slide per page",
    slide: "---\ntheme: stone\nstyle: skyline\nnums: false\ntitleScale: 1.2\nbodyScale: 1.5\n---\n^ Tech night\n# What we broke, and what we learned\nAn honest hour about our worst outage",
  },
];

/** Shelves of the template library: ids in community/templates. */
export const SHELVES: { name: string; ids: string[] }[] = [
  { name: "Popular", ids: ["tech-talk", "incident-review", "ai-agent-architecture", "startup-pitch", "sprint-review", "live-coding-talk"] },
  { name: "Lessons", ids: ["event-loop-explained", "git-undo-guide", "sql-joins-by-example", "rate-limiting-explained", "docker-image-diet", "dns-explained"] },
  { name: "Architecture", ids: ["arch-aws-serverless", "arch-event-driven", "arch-kubernetes-platform", "c4-model-tour", "arch-saas-web-app", "arch-rag-app"] },
  { name: "Teams and plans", ids: ["product-roadmap", "engineering-strategy", "tech-debt-proposal", "employee-onboarding", "dora-metrics", "client-proposal"] },
  { name: "Eye-catchers", ids: ["explain-it-as-a-comic", "one-big-decision", "nonprofit-impact", "trip-itinerary", "paid-twice", "hackathon-demo"] },
];

const MCP_JSON = '"md2slides": {\n  "command": "npx",\n  "args": ["-y", "@cybertechmind/md2magic-slides"]\n}';

export interface SetupClient {
  name: string;
  /** What to do with the code, in one line. */
  how: string;
  code: string;
}

export const AI_SETUP: { id: "plugin" | "mcp" | "utcp"; name: string; about: string; clients: SetupClient[]; prompt: string; result: string[] }[] = [
  {
    id: "plugin",
    name: "Plugin",
    about: "For Claude Code. Free, no md2slides account needed. It adds two commands: /md2slides:deck writes slides, /md2slides:architecture draws your project’s architecture.",
    clients: [
      { name: "Install", how: "Run this in a terminal, then open Claude Code in your project.", code: BRAND.pluginInstall },
      { name: "Older Claude Code", how: "Before version 2.1.292, run these two lines instead.", code: "claude plugin marketplace add moovendhan-v/md2-slides\nclaude plugin install md2slides@md2slides" },
      { name: "Update", how: "Get the newest version.", code: "claude plugin marketplace update md2slides\nclaude plugin update md2slides@md2slides" },
    ],
    prompt: "/md2slides:deck a 6-slide intro to this project for new team members",
    result: ["create_deck decks/team-intro.md · 6 slides · 0 problems", "preview: md2slides.cybertechmind.com/v#AQBVj1F…"],
  },
  {
    id: "mcp",
    name: "MCP",
    about: "Runs on your computer with npx. Claude writes the .md file straight into your project.",
    clients: [
      { name: "Claude Desktop", how: "Settings → Developer → Edit Config, paste this, then restart Claude.", code: `{\n  "mcpServers": {\n    ${MCP_JSON.replace(/\n/g, "\n    ")}\n  }\n}` },
      { name: "Cursor", how: "Put this in .cursor/mcp.json.", code: `{\n  "mcpServers": {\n    ${MCP_JSON.replace(/\n/g, "\n    ")}\n  }\n}` },
      { name: "VS Code", how: "Put this in .vscode/mcp.json.", code: `{\n  "servers": {\n    ${MCP_JSON.replace(/\n/g, "\n    ")}\n  }\n}` },
      { name: "Claude Code", how: "Without the plugin: run this in your project folder.", code: "claude mcp add md2slides -- npx -y @cybertechmind/md2magic-slides" },
    ],
    prompt: "Make a 6-slide client update in decks/acme-q3.md: results as stats, the new architecture as a Mermaid diagram, and next quarter's plan.",
    result: ["create_deck decks/acme-q3.md · 6 slides · 0 problems", "preview: md2slides.cybertechmind.com/v#AQBVj1F…"],
  },
  {
    id: "utcp",
    name: "UTCP",
    about: "The Universal Tool Calling Protocol lets an agent call this website’s tools directly, next to your other UTCP tools. It can write files too.",
    clients: [
      { name: "Claude Code", how: "Run both lines in your project folder.", code: 'npx -y @cybertechmind/md2magic-slides utcp init\nclaude mcp add utcp -e UTCP_CONFIG_FILE="$PWD/.utcp_config.json" -- npx -y @utcp/code-mode-mcp' },
      { name: "Claude Desktop", how: "Run “npx -y @cybertechmind/md2magic-slides utcp init” in a folder, then add this with the path it prints.", code: '{\n  "mcpServers": {\n    "utcp": {\n      "command": "npx",\n      "args": ["-y", "@utcp/code-mode-mcp"],\n      "env": {\n        "UTCP_CONFIG_FILE": "/path/to/.utcp_config.json"\n      }\n    }\n  }\n}' },
      { name: "Config file", how: "Already using UTCP? Add this to manual_call_templates.", code: `{\n  "name": "md2slides",\n  "call_template_type": "http",\n  "http_method": "GET",\n  "url": "${BRAND.url}/utcp.json"\n}` },
    ],
    prompt: "Make a 6-slide client update for Acme: results as stats, the new architecture as a Mermaid diagram, and next quarter's plan. Give me the link.",
    result: ["md2slides.create_deck_link · 6 slides · 0 problems", "md2slides.cybertechmind.com/v#AQBVj1F…"],
  },
];

export const AI_INTRO = {
  title: "Let your AI write the deck",
  sub: "Connect it once. It learns the format, writes the slides, corrects what the checker finds, and gives you a link.",
};

/** The slide in the answer of the AI. */
export const AI_RESULT = "---\ntheme: slate\nstyle: magazine\nnums: false\ntitleScale: 1.2\nbodyScale: 1.5\n---\n^ For new team members\n# Welcome to the project\nHow it is built, how we work, and your first week";

export const PRESENTER = {
  title: "Only you see the notes",
  text: "The next slide, the time and your notes stay on your screen. Scan a code, and your phone is the remote.",
  now: "---\ntheme: slate\nmode: light\naccent: #2a5cf0\nnums: false\ntitleScale: 1.2\nbodyScale: 1.5\nstyle: contour\n---\n^ Outage of 3 May\n## What went wrong\n:::flow style=pipeline\n- git-commit | Deploy | 14:02\n- database | Table locked | 14:03\n- warning | Shop down | 14:05\n:::",
  next: "---\ntheme: slate\nmode: light\naccent: #2a5cf0\nnums: false\ntitleScale: 1.2\nbodyScale: 1.5\n---\n^ Next\n## 11 minutes",
  notes: "Say it slowly: the change was fine, the time of day was not. Then ask who has locked a table before.",
};

/** What is not shown elsewhere on the page. */
export const FEATURES: [string, string][] = [
  ["Bring your PowerPoint", "Drop in a .pptx and get text you can edit: titles, lists, tables, charts, pictures and notes."],
  ["Charts that follow a file", "Show a .csv of your repository as a chart, or paste cells from Excel or Google Sheets."],
  ["Diagrams from words", "Write what talks to what. You get logos, boxes and arrows, still editable in PowerPoint. Mermaid works too."],
  ["Your brand, set once", "Logo, colours and fonts live in the repository. Every new deck starts with them."],
  ["Comments on slides", "Your team writes next to the slide, and the notes stay with the file on GitHub."],
  ["Take it with you", "PowerPoint, PDF, plain Markdown, or one HTML file that presents without internet."],
];

export const VSCODE = {
  title: "Slides next to your code",
  sub: "Open a .md file as slides without leaving VS Code. Edit the text or the slide, and the other one follows.",
  points: ["The same editor as on the web", "Present with notes, timer and pen", "Works offline, without an account"],
  code: "^ Onboarding\n# Your first pull request\n\n:::flow style=steps\n- git-branch | Branch | from main\n- code | Change | one thing\n- eye | Review | within a day\n:::",
  slide: "---\ntheme: zinc\naccent: #60a5fa\nnums: false\ntitleScale: 1.2\nbodyScale: 1.5\nstyle: circuit\n---\n^ Onboarding\n# Your first pull request\n:::flow style=steps\n- git-branch | Branch | from main\n- code | Change | one thing\n- eye | Review | within a day\n:::",
};

export const WAYS: [string, string, string][] = [
  ["Add a template", "One deck.md and one small file about it. Your name and GitHub profile appear on it.", `${BRAND.repo}/blob/main/CONTRIBUTING.md`],
  ["Report or fix a bug", "Issues and pull requests are welcome, from typing errors to the engine.", `${BRAND.repo}/issues`],
  ["Star the repository", "It helps other developers to find md2slides.", BRAND.repo],
];

export const DONATE: [string, string, string][] = [
  ["heart", "GitHub Sponsors", BRAND.support.sponsors],
  ["coffee", "Buy Me a Coffee", BRAND.support.buyMeACoffee],
  ["hand-heart", "Open Collective", BRAND.support.openCollective],
];

export const FAQ: [string, string][] = [
  ["Is it free?", "Yes. md2slides is open source, and there is nothing to buy."],
  ["Where are my decks stored?", "In your own GitHub repositories. md2slides reads and commits through GitHub, and has no database of its own."],
  ["Do share links upload my deck?", "No. The deck is packed into the link itself, in the part after #, which browsers never send to a server. A password encrypts it."],
  ["Is it only Markdown?", "Yes, with a few additions that stay easy to read: cards, numbers, timelines, diagrams, and a few lines at the top for the design."],
  ["Which AI tools does it work with?", "Claude Code has a free plugin. Claude Desktop, Cursor and VS Code can use the MCP server, and agents with UTCP call the tools at /utcp.json."],
  ["Does it work offline?", "The exported HTML file does, with the whole presenter. So does the VS Code extension."],
];
