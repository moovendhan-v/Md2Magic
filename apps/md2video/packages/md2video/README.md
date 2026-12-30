# md2video

One Markdown file becomes an animated video with a voice, subtitles and music. It is made on your own computer: no server, no account.

```bash
npx @cybertechmind/md2magic-video@latest new film.md
```

```bash
npx @cybertechmind/md2magic-video@latest film.md
```

The first writes an example, and the second opens it. Change the file in your editor, or let your AI do it, and the page follows.

| Command | What it does |
| --- | --- |
| `md2video [film.md]` | Opens the film in your browser |
| `md2video new <film.md>` | Begins with an example |
| `md2video check [film.md]` | Names each mistake with its line |
| `md2video make [film.md]` | Makes the MP4 without a window. Needs Chrome or Edge |
| `md2video make film.md --srt` | Also the subtitles as a file, for YouTube and others. `--no-subtitles` leaves them out of the picture |
| `md2video changes [film.md] [since]` | What changed since a commit, an older file or a video |
| `md2video source <film.mp4>` | The Markdown file that is inside of a video |
| `md2video find "<words>"` | Finds an animation by what you want to show |
| `md2video guide` | How to write a film, for you or for your AI |
| `md2video mcp` | The same for AI tools, as an MCP server |

With `@latest`, npx always takes the newest version. A film that says `version: 1` keeps its look.

## For Claude Code

```bash
claude mcp add md2video -- npx -y @cybertechmind/md2magic-video@latest mcp
```

Then ask: "Make a one-minute video about how our deployment works." It reads the guide, writes the file, checks it, and makes the MP4.

## Good to know

- The first voice loads about 90 MB, once.
- The voice, diagrams and slides are made by [md2arch](https://md2arch.cybertechmind.com) and [md2slides](https://md2slides.cybertechmind.com) inside your browser. So you have to be online, but your text is not saved on a server.
- If Chrome is in an unusual place, put its path into `MD2VIDEO_CHROME`.

[The guide, the code and how to add an animation](https://github.com/moovendhan-v/Md2Magic/tree/main/apps/md2video) · MIT
