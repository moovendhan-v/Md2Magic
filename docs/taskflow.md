# Tasks with TaskFlow

[TaskFlow](https://taskflow.cybertechmind.com/) is where a team plans the work: boards, sprints, time, chat and docs in one place. It is a separate app, by the same maker as Md2Magic. It is free, and you host it yourself, so your tasks stay on your server.

## What it gives developers

- **Views of the same tasks**: list, board, table, calendar and timeline.
- **GitHub**: name a task in a pull request, and it moves on when the pull request opens or merges.
- **AI tools**: an MCP server and a UTCP manual. A tool works with the rights of the person who made its token, and can't delete.
- **Docs**: pages in Markdown, with slides and diagrams. `#12` or `:::task 12` puts a task into the text. The **Md2Magic** tab of a page shows all of it as one canvas, with the live status of each task. The ready-made images have that tab from version 0.2 on.

## Try it on your computer

You need Docker with Compose.

```bash
git clone https://github.com/moovendhan-v/TaskTracker && cd TaskTracker && ./scripts/prod.sh up
```

The script makes random passwords, builds the app and starts it at `http://localhost:8080`. Then make the first account:

```bash
./scripts/prod.sh admin you@example.com
```

It shows the password once. `./scripts/prod.sh down` stops everything and keeps your data.

## Host it for a team

Use the ready-made images, on a Linux server with Docker, a domain and HTTPS. [The self-hosting guide](https://github.com/moovendhan-v/TaskTracker/tree/main/infra/selfhost) has the files and each step: passwords, HTTPS and email. New people join by invitation.

## Connect your AI tool

In TaskFlow, open **Security → AI assistants** and make a token. Choose read only if the tool should not change anything. For Claude Code, with your own address and token:

```bash
claude mcp add --transport http taskflow https://tasks.example.com/api/mcp --header "Authorization: Bearer YOUR_TOKEN"
```
