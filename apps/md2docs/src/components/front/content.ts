/** Everything the front page says. Its documents are drawn by the app's own renderer. */
export const REPO = "https://github.com/moovendhan-v/Md2Magic/tree/main/apps/md2docs";
export const DOCS = "https://md2magic.cybertechmind.com/docs/documents";
export const VSCODE = "https://marketplace.visualstudio.com/items?itemName=Moovendhan-the-cybertechmind.md-to-docs";

const PROPOSAL = `---
template: proposal
page: landscape
margin: narrow
---
# Online orders: how it works

::: lead
Customers order on the website. The shop sees it at once.
:::

\`\`\`architecture
user "Customer | on the phone" [icon: users, beside: web]
group shop "Shop system | runs on AWS" [color: blue] {
  row {
    web "Website | shows the menu" [icon: browser]
    api "Orders API | checks and saves" [icon: aws-lambda]
  }
  row {
    pay "Payments | card and wallet" [icon: card]
    db "Orders | kept for a year" [icon: aws-dynamodb]
  }
}
group kitchen "Kitchen | sees it at once" [color: green] {
  screen "Order screen" [icon: chart]
  bell "Message | when it is ready" [icon: bell]
}
1. user -> web
2. web -> api
3. api -> pay
4. api -> db
5. api -> screen
screen -> bell
\`\`\`

::: steps
1. **Order** The customer picks and pays.
2. **Check** The API looks at stock and price.
3. **Tell** The kitchen gets the order.
:::

::: columns 3:2
::: panel What it costs | per month
::: figures
- **$24** Website | pages
- **$18** Orders | saved
- **$9** Messages | sent
:::
:::
+++
::: panel To decide [blue]
1. Do we start with one shop?
2. Who answers questions?
:::
:::
`;

const REPORT = `---
template: editorial
---
# Quarterly report

The new checkout went live in March. More visitors finish their order.

::: figures
- **+12%** Orders | since January
- **41 min** First answer | from support
- **2** Old systems | switched off
:::

## By region

| Region | Orders | Change |
| --- | ---: | ---: |
| ==North== | 4,210 | +12% |
| South | 3,180 | +8% |
| West | 2,940 | +15% |

> The best release was the one nobody noticed.
`;

const RUNBOOK = `---
template: technical
---
# Refund runbook

Use this when a customer was charged twice.

> [!WARNING] Do not retry by hand
> A second attempt can charge the customer again.

## Refund it

1. Open the payment in the admin tool.
2. Compare the two charge numbers.
3. Refund only the newer one.

\`\`\`bash
pay refund --charge ch_102 --reason duplicate
\`\`\`

| Step | Who | Time |
| --- | --- | --- |
| Refund | Finance | 1 hour |
| Tell the customer | Support | Same day |
`;

const PAPER = `---
template: academic
---
# How long is the queue?

A shop has one till. People arrive at rate $\\lambda$ and are served at rate $\\mu$. The till is busy for the share $\\rho$ of the day.

$$ \\rho = \\frac{\\lambda}{\\mu}, \\qquad L = \\frac{\\rho}{1 - \\rho} $$

## What it means

With 45 people an hour and room for 60, $\\rho$ is 0.75 and $L$ is 3 people. At 57 an hour it is 19.[^1]

| Arrivals | Busy | In the shop |
| ---: | ---: | ---: |
| 45 | 75% | 3 |
| 54 | 90% | 9 |
| 57 | 95% | 19 |

[^1]: On average, for arrivals that do not depend on each other.
`;

const FLOW = `---
template: ocean
---
# How we release

Every change takes the same way, on any day of the week.

\`\`\`mermaid
flowchart LR
  A[Pull request] --> B{Tests pass?}
  B -- yes --> C[Preview]
  C --> D[Release]
  B -- no --> A
\`\`\`

- [x] Two people have looked at it
- [x] The preview was opened on a phone
- [ ] The change log says what is new

> [!TIP] Small is safe
> A release with one change is easy to take back.
`;

export type DemoIcon = "proposal" | "report" | "runbook" | "paper" | "flow";
export const DEMOS: { name: string; icon: DemoIcon; file: string; md: string }[] = [
  { name: "Proposal", icon: "proposal", file: "proposal.md", md: PROPOSAL },
  { name: "Report", icon: "report", file: "report.md", md: REPORT },
  { name: "Runbook", icon: "runbook", file: "runbook.md", md: RUNBOOK },
  { name: "Paper", icon: "paper", file: "paper.md", md: PAPER },
  { name: "Flow chart", icon: "flow", file: "release.md", md: FLOW },
];

/** Designs that can be tried in the demo and are shown further down. */
export const LOOKS = ["editorial", "technical", "blueprint", "forest", "newspaper", "midnight"];
export const LOOK_TEXT = `---
margin: narrow
---
# Release notes

Version 2.4 is out. Search is faster, and old links keep working.

## What is new

- Results appear while you type.
- Files can be sorted by owner.

| Part | Before | Now |
| --- | ---: | ---: |
| Search | 900 ms | 120 ms |
| Start | 4 s | 1 s |

> Nothing to do on your side.
`;

export const PAINS = [
  { id: "word", pain: "Pasted into Word, and the layout is gone", fix: "A real Word file", detail: "Headings, tables and lists arrive as Word knows them, so the other side can go on editing." },
  { id: "git", pain: "report_final_v3_NEW.docx", fix: "Every version is a commit", detail: "The document sits next to your code on GitHub. See what changed, and who changed it." },
  { id: "diagram", pain: "The diagram is last year's screenshot", fix: "Diagrams are text too", detail: "Change a word and the picture follows, with cloud icons, groups and numbered steps." },
  { id: "brand", pain: "It has to look like our company", fix: "Bring your Word template", detail: "Load a .docx or .dotx. Its fonts, colours, margins and header are used for your Markdown." },
] as const;

export const STEPS = [
  { title: "Write it", text: "In the browser, in VS Code, or let your AI write the file. The pages appear beside the text.", code: "# Quarterly report\n\nThe new checkout went\nlive in March." },
  { title: "Commit it", text: "Sign in with GitHub and commit from the app, or push from your terminal as always.", code: "git add docs/report.md\ngit commit -m \"Q1 report\"\ngit push" },
  { title: "Send it", text: "As Word, PDF, one HTML page, or a link that carries the document inside it.", code: "report.docx   to edit\nreport.pdf    to print\nreport.html   for the web\n#share=…      a link" },
];

export const AI = [
  {
    id: "chat", name: "Any chat", about: "ChatGPT, Claude, Gemini and others only have to write a Markdown file. This page tells them how.",
    code: "Read https://md2docs.cybertechmind.com/llms-full.txt first.\nThen write a document about: ...\nGive me only the file.",
  },
  {
    id: "mcp", name: "MCP", about: "One server for md2docs, md2slides and md2arch. It needs no login. In Claude Code:",
    code: "claude mcp add --transport http md2magic https://md2magic.cybertechmind.com/api/mcp",
  },
  {
    id: "utcp", name: "UTCP", about: "Your agent calls the same tools over HTTP, with no server in between. Add this to its manuals:",
    code: '{\n  "name": "md2magic",\n  "call_template_type": "http",\n  "http_method": "GET",\n  "url": "https://md2magic.cybertechmind.com/utcp.json"\n}',
  },
];
export const AI_PROMPT = "Write a runbook for a full disk. Use our template.";
export const AI_RESULT = `---
template: technical
---
# The disk is full

Alarm: \`disk_used > 90%\` on a database server.

> [!CAUTION] Do not delete the write-ahead log
> The database cannot start again without it.

## Make room

1. Find the largest folders with \`du -sh /var/*\`.
2. Move old backups to the archive.
3. Watch the alarm for ten minutes.

| Still full? | Call |
| --- | --- |
| During the day | Platform team |
| At night | On-call |
`;

export const FEATURES: [string, string][] = [
  ["Formulas", "LaTeX, in a sentence or on its own line. Word gets a formula it can edit."],
  ["Client pages", "Columns, panels, numbered steps, big figures and landscape pages."],
  ["Contents and cover", "One line each. Page numbers are filled in for you."],
  ["Headers and footers", "Title, date, version and page, on the left and on the right."],
  ["Links with an end date", "A shared link can expire and can ask for a password."],
  ["With every push", "The GitHub Action writes Word, PDF and HTML files of your docs."],
];

export const FAQ: [string, string][] = [
  ["Is it free?", "Yes. md2docs is open source under the MIT licence, and there is nothing to buy."],
  ["Where are my documents?", "In your browser, or in your own GitHub repositories if you sign in. md2docs has no database for them."],
  ["Is my text uploaded to make the file?", "No. Word, PDF and HTML files are made in your browser."],
  ["Can other people edit the Word file?", "Yes. It is a normal .docx with real headings, tables and lists. Diagrams are placed in it as pictures."],
  ["What is different from GitHub's Markdown?", "Nothing is taken away. There are a few additions: lines at the top for the design, layout blocks that start with :::, and architecture diagrams."],
  ["Does it work without the website?", "Yes. There is a VS Code extension, a command for the terminal, and a GitHub Action."],
];
