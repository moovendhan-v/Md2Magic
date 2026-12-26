# Run an app yourself

md2docs, md2slides and md2arch are open source under the MIT licence. Each one runs on its own, on your computer or on Cloudflare Workers.

## On your computer

You need Node.js 22 or later.

```bash
git clone https://github.com/moovendhan-v/md2-slides && cd md2-slides && npm install && npm run dev
```

The other two are at `moovendhan-v/md2Docs` and `moovendhan-v/md2arcch`, and start the same way. Writing, exporting and sharing work at once. Opening files from GitHub needs the next step.

## Sign in with GitHub

1. Create an [OAuth App on GitHub](https://github.com/settings/developers). Its callback URL is your address with `/api/auth/github/callback` at the end.
2. Make a session secret:

```bash
openssl rand -hex 32
```

3. Set these for the app:

| Name | What it is |
| --- | --- |
| `GITHUB_CLIENT_ID` | From the OAuth App |
| `GITHUB_CLIENT_SECRET` | From the OAuth App. Secret |
| `SESSION_SECRET` | From step 2. Secret |

md2slides and md2arch read them from `.env.local` on your computer. md2docs signs people in only on Cloudflare. There, they belong under the Worker's **Settings → Variables and Secrets**. Never commit the secrets.

## On Cloudflare

Each repository has a `wrangler.jsonc`. Connect the repository in the Cloudflare dashboard, with `npm run build` as the build command and `npx wrangler deploy` as the deploy command. Change the names and addresses in `wrangler.jsonc` to yours first.

The AI of md2slides uses Workers AI there. Elsewhere, set `AI_BASE_URL`, `AI_API_KEY` and `AI_MODEL` for any service that speaks OpenAI's format.

## Take part

Each repository has a `CONTRIBUTING.md`. Slide templates are welcome too: they live in `community/templates` of md2-slides, and **Submit to community** in the app opens the pull request for you.
