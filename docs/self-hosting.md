# Run an app yourself

The apps are open source under the MIT licence, all in one repository. Each one runs on its own, on your computer or on Cloudflare Workers.

## On your computer

You need Node.js 22.19 or later.

```bash
git clone https://github.com/moovendhan-v/Md2Magic && cd Md2Magic && npm run rush -- install --to md2-slides && cd apps/md2slides && npm run dev
```

md2docs and md2arch start the same way: write `md2docs` or `md2arch` in place of both names. Writing, exporting and sharing work at once. Opening files from GitHub needs the next step.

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

Each app has a `wrangler.jsonc`. Change the names and addresses in it to yours first. Then connect the repository in the Cloudflare dashboard, once for each app: [the settings](https://github.com/moovendhan-v/Md2Magic/blob/main/.github/CLOUDFLARE.md).

The AI of md2slides uses Workers AI there. Elsewhere, set `AI_BASE_URL`, `AI_API_KEY` and `AI_MODEL` for any service that speaks OpenAI's format.

## Take part

See [CONTRIBUTING.md](https://github.com/moovendhan-v/Md2Magic/blob/main/CONTRIBUTING.md). Slide templates are welcome too: they live in `apps/md2slides/community/templates`, and **Submit to community** in the app opens the pull request for you.
