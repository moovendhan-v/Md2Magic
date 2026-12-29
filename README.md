# md2video

Write Markdown, and your browser makes the video: animated, with a voice, subtitles and music, and saved as an MP4 on your computer.

- **One file is the source.** A film is a Markdown file. Keep it in Git, compare it, change a line, and make the video again.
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

[examples/sign-in.md](examples/sign-in.md) is a whole film with every kind of scene, and [docs/guide.md](docs/guide.md) explains all of it.

## Start it on your computer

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

The first voice loads about 90 MB, once. After that it stays in the browser.

## Add an animation

Each animation is one folder in [`src/animations`](src/animations). [CONTRIBUTING.md](CONTRIBUTING.md) shows how to add yours.

## Licence

[MIT](LICENSE). The music was made for Md2Magic. [Mediabunny](https://mediabunny.dev) writes the MP4 and has the licence MPL-2.0. Its sound encoder for browsers without one is made from FFmpeg.
