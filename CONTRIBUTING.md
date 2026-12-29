# Contributing

Ideas, mistakes you found and new animations are all welcome.

```bash
npm install && npm run dev
```

```bash
npm run package && npm test && npm run test:pictures
```

The last one needs Chrome.

## A new template

Put one complete Markdown file in `examples/<Genre>/`, for example `examples/Science/moon-phases.md`. The editor uses the folder name as the genre. Give the file a short title and add a link to the table in the README.

Add an entry in `examples/catalog.json` keyed by the relative path without `.md`, such as `Science/moon-phases`. Write an `about` sentence that says when to pick it and what problem it solves. Use `like` for alternative phrases people might search for, separated by semicolons. The editor and MCP share this catalog. The theme and format come from the file itself.

Open it from **Script → Templates** and check the result before submitting.

## A new animation

Make a folder in `src/animations` with an `index.ts` and an `example.md`. It is found by itself: no list has to be changed.

```ts
import { animation } from "../kit";
import { fit, font, heading, rising } from "@/lib/draw";

export default animation({
  id: "whisper", // The name of the folder.
  about: "One sentence in small letters. For a scene with only text. Choose it with `@use whisper`.",
  like: "quiet; secret; soft voice", // Other words that people look for it with.
  needs: { what: "a line of text", has: (s) => !!s.text }, // For the message when it isn't there.
  suits: () => 0, // Only when someone writes `@use whisper`.
  draw(d) {
    const { c, page, colors, scene, t } = d;
    heading(d);
    const { lines, px } = fit(c, scene.text, page.body.w, 5, 90, 40, (size) => font(c, size, "display"));
    c.fillStyle = colors.accent;
    rising(c, lines, page.body.x, page.body.y + px, px * 1.15, t, scene.from + 0.4);
  },
});
```

`c` is a [canvas](https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D), and `t` is the moment in the film, in seconds.

- **Draw only from `t`.** The same moment always has to give the same picture, because the player and the MP4 ask for moments in their own order. So no `Math.random()`, no timers, and nothing remembered from the picture before.
- **Use `page` and `colors`.** Then it works wide, square and tall, and light and dark. Look at it in each.
- **Stay inside `page.body`.** The heading is above it, and the subtitles are below it.
- **Follow the voice.** `reveals(scene, parts)` says when each part should appear.
- **Read well.** Letters under 28 pixels can't be read on a phone.

- **Only draw.** No network, no storage, no changes to the page. A test looks for that, because your code runs in other people's browsers. A person reads all of it before it is merged.

`example.md` is one scene that shows it with a voice. The gallery, the search, the AI and the tests all use it.

Then add a line about it to the table in `docs/guide.md`, run `npm run pictures`, look at `test/pictures/<name>.png`, and open a pull request with all of it. md2arch and md2slides draw the answers in `test/pictures/answers.json`, so you have to be online.

## Changing an animation

People have films that use it, and an old file keeps its look. So a change of the look is a new animation with a new name. If it should be chosen by itself, it gets the next `since`, and `VERSION` in `src/lib/film.ts` goes up: files with an older `version` stay as they are. Mistakes can be put right: then `npm run pictures` keeps the new pictures, and the pull request shows what changed.
