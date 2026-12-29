# md2video

Write Markdown, and your browser makes the video: animated, with a voice, subtitles and music, and saved as an MP4 on your computer.

- **One file is the source.** A film is a Markdown file. Keep it in Git, compare it, change a line, and make the video again.
- **An editor.** Media, text, elements, transitions and sound on the left, the chosen scene on the right, and a timeline below. Zoom, pan, colours and things on top of the picture, all with the mouse. Each change is one line in the Markdown.
- **A library.** Diagrams, slides, databases and API calls to drag into the film, and everything that a Markdown, OpenAPI, DBML or Mermaid file of yours has already.
- **No server.** The pictures, the voice and the MP4 are all made in your browser. Your text is not sent to a server.
- **AI writes, md2video draws.** Give [the guide](docs/guide.md) to ChatGPT, Claude or any other AI with your topic, and paste in what comes back.
- **Part of a family.** Diagrams come from [md2arch](https://md2arch.cybertechmind.com), and slides from [md2slides](https://md2slides.cybertechmind.com).

md2video is new. This is its first version.

## A film

````markdown
---
app: md2video
title: How a sign-in works
---

# How a sign-in works

@say You press sign in, and a moment later you are in. So what happened?

## Two places take part

- :monitor: Browser: Shows the page
- :server: Server: Checks who you are

@say Your browser shows the page.
@say And the server checks who you are.

## Follow the request

```md2arch
diagram architecture
direction right

app "Browser" [icon: web]
api "Server" [icon: nodejs]

1. app -> api : Name and password
2. api --> app : Cookie
```

@say Let's follow one request.
@step 1: The browser sends your name and password.
@step 2: And the server answers with a cookie.
````

In [examples](examples) are whole films: a sign-in, a cloud architecture and a workflow. And [docs/guide.md](docs/guide.md) explains all of it.

## From the terminal

```bash
npx @cybertechmind/md2magic-video@latest film.md
```

opens a film and follows every change to the file. `check` names each mistake with its line, `make` writes the MP4 without a window (with `--srt` also the subtitles as a file, for YouTube and others), and `mcp` gives all of it to Claude Code and other AI tools. [All commands](packages/md2video/README.md).

## Versions

A video changes when its file changes, and nothing else changes it.

- **Every MP4 has its text inside.** Open the video in md2video, or run `md2video source film.mp4`, and you have the Markdown again. `source: false` leaves it out.
- **See what changed.** Changes in the app shows each scene before and now: since the last video, since any commit in Git, or against another file. `md2video changes` says it in words.
- **Know when a video is old.** `md2video check` says when the MP4 beside a film was made from an older version, and `make` does nothing when nothing changed.
- **An old file keeps its look.** `version: 1` in the file holds it to the animations that it was written for.

## Diagrams and slides

A block marked `md2arch` becomes a cloud architecture, a workflow, a sequence or a database diagram that builds itself, and the camera follows the voice. A block marked `md2slides` is a slide of any deck; the app has the slides of md2slides to choose from. Pictures, videos and music of your own go in by name: `![The new page](demo.mp4)`. There are 24 animations, and a gallery that finds one by what you want to show.

The search uses the small table of word meanings from md2slides (3.8 MB, made from [potion-base-8M](https://huggingface.co/minishlab/potion-base-8M), MIT). It runs in the browser and in the terminal.

## Work on md2video

Node.js 22.18 or newer:

```bash
git clone https://github.com/moovendhan-v/md2video.git
```

```bash
cd md2video && npm install && npm run dev
```

Then open <http://localhost:4860>. You have to be online for the voice, the diagrams and the slides, because md2arch and md2slides draw them inside your browser.

## Browsers

| | Play | Download MP4 |
| --- | --- | --- |
| Chrome, Edge | Yes | Yes |
| Safari | Yes | From version 26 |
| Firefox on a computer | Yes | From version 130 |

The film begins to play while its voice is still being made. There are two kinds of voices:

- **Fast**: Eleanor, Otis, Edith and Frank, by [Kitten TTS 2 Pico](https://huggingface.co/KittenML/kitten-tts-2-pico). They are made faster than they speak.
- **Most natural**: Heart, Michael, Emma and George, by [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M). They load about 90 MB, once, and many computers need longer for a sentence than it lasts.

Both stay in the browser after the first time.

## Add an animation

What comes next is in [the plan](docs/plan.md).

Each animation is one folder in [`src/animations`](src/animations). [CONTRIBUTING.md](CONTRIBUTING.md) shows how to add yours.

## Licence

[MIT](LICENSE). The music was made for Md2Magic. [Mediabunny](https://mediabunny.dev) writes the MP4 and has the licence MPL-2.0. Its sound encoder for browsers without one is made from FFmpeg.
