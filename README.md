# md2image

Write Markdown, and your browser draws the images: LinkedIn posts and carousels, Instagram posts and stories, YouTube thumbnails, blog covers, link previews and long infographics.

![Images that md2image made](docs/images.png)

- **One file is the source.** Change a word, and every size is drawn again. Keep it in Git beside your code.
- **A blog post becomes an infographic.** Paste it, and its main points become one long image or a carousel. [md2video](https://md2video.cybertechmind.com) makes a video of the same file.
- **Change it in the image.** Click the words, drag an arrow, an icon or a picture to its place, and choose another layout or style. Every change is one line of the Markdown, so your AI and the command can write it too.
- **Every size has its own layout.** Nothing is cut or stretched, and a story keeps free what the app covers.
- **No server.** Your browser draws everything. Your text and your pictures are not uploaded to us.
- **AI writes, md2image draws.** Give [the guide](docs/guide.md) to ChatGPT, Claude or any other AI with your topic, and paste in what comes back.
- **Part of a family.** Diagrams come from [md2arch](https://md2arch.cybertechmind.com), and slides from [md2slides](https://md2slides.cybertechmind.com).

## A file

````markdown
---
app: md2image
title: Before you merge
sizes: carousel, story, linkedin
background: glow
handle: "@yourname"
---

# Four questions before you **merge**

@label Code review

## Does the test fail without the change?

- :circle-check: Yes: Then it tests something
- :circle-x: No: Then write another one

```caption
Four questions that I ask before I merge. Which one would you add?
```
````

[How to write a file](docs/guide.md) has all sizes, layouts and settings. More files are in [examples](examples).

## In a terminal

It needs Node.js 22 or newer.

```bash
npx @cybertechmind/md2magic-image@latest post.md
```

This opens the file in your browser and follows every change. To make all images without a window:

```bash
npx @cybertechmind/md2magic-image@latest make post.md
```

To begin with an article instead of an empty file:

```bash
npx @cybertechmind/md2magic-image@latest from article.md
```

And for Claude Code:

```bash
claude mcp add md2image -- npx -y @cybertechmind/md2magic-image@latest mcp
```

The package `md2image` on npm belongs to somebody else. Ours is `@cybertechmind/md2magic-image`.

## Work on it

```bash
npm install && npm run dev
```

New layouts are welcome: [CONTRIBUTING.md](CONTRIBUTING.md). What comes next is in [the plan](docs/plan.md).

[MIT licence](LICENSE)
