# Obsidian

The Md2Magic plugin opens the files in your vault as finished pages. The files stay plain text, and you need no account.

## Install it

Until it is in Obsidian's plugin list:

1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/moovendhan-v/md2magic-obsidian/releases/latest).
2. Put them into `.obsidian/plugins/md-to-magic/` in your vault. The folder `.obsidian` is hidden, so show hidden files first.
3. In Obsidian, open **Settings → Community plugins**, reload the list and turn on **Md2Magic**.

It runs on desktop and mobile. On iPhone and iPad it needs iOS 16.4 or later.

## Use it

Open a file and press the sparkles icon at the left, or run **Md2Magic: Open this file as a page**.

| File | What you see |
| --- | --- |
| A note with `md2arch`, `md2slides` or `dbml` blocks | The blocks are drawn inside the note. As a page, it can be presented and can read itself aloud |
| A `.dbml` file | A diagram and documentation of the database |
| An OpenAPI or Swagger file | API docs with a "Try it" button |

**Md2Magic: Copy what to tell your AI agent** gives you a prompt, so that your agent can write such files into the vault.

## What needs the internet

Diagrams and slides are drawn by md2arch and md2slides in frames from their websites, which are given the text of the block. Database and API pages are made inside Obsidian. "Try it" sends your request to the server that you chose.

The source is in [md2magic-obsidian](https://github.com/moovendhan-v/md2magic-obsidian).
