/* What the insert menus put into the text for the larger blocks. */
export const SNIPPETS: Record<string, string> = {
  architecture: `
\`\`\`architecture
style: client-clean
users "Users | web browser" [icon: users]
group cloud "Our system | runs in the cloud" [color: blue] {
  web "Web app | what people see" [icon: web]
  api "API | checks every request" [icon: server]
  db "Database | keeps the data" [icon: database]
}
1. users -> web
2. web -> api
3. api <-> db
\`\`\`

`,
  steps: `
::: steps
1. **Ask** What happens first.
2. **Check** What happens next.
3. **Answer** How it ends.
:::

`,
  flow: `
::: flow [green]
1. **Edit** Change the page
2. **Approve** A person checks it
3. **Publish** It goes live
:::

`,
  columns: `
::: columns
### On the left

- One point
- Another point
+++
### On the right

- One point
- Another point
:::

`,
  figures: `
::: figures
- **$40** Storage | per month
- **99.9%** Uptime | last year
- **3 days** To set up | with the team
:::

`,
  panel: `
::: panel Approvals needed [blue]
1. The first decision.
2. The second decision.
:::

`,
};
