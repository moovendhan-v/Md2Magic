# Contributing

Ideas, mistakes you found and new layouts are all welcome.

```bash
npm install && npm run dev
```

```bash
npm run package && npm test
```

## A new template

Put one complete Markdown file in `examples/<Genre>/`, for example `examples/Science/mars-year.md`. The editor uses the folder name as the genre. Give the file a short title and add a link to the table in the README.

Add an entry in `examples/catalog.json` keyed by the relative path without `.md`, such as `Science/mars-year`. Write an `about` sentence that says when to pick it and what problem it solves. Use `like` for alternative phrases people might search for, separated by semicolons. The editor and MCP share this catalog. The theme and sizes come from the file itself.

Open it from **Design → Ready designs** and check the result before submitting.

## A new layout

Write it in one of the files in `src/layouts`, and add it to the list in `src/layouts/index.ts`.

```ts
export const whisper: Layout = {
  id: "whisper",
  about: "One sentence in small letters. Choose it with `@use whisper`.",
  like: "quiet secret soft", // Other words that people look for it with.
  suits: () => 0, // Only when someone writes `@use whisper`.
  example: "# Slow is smooth\n\n@use whisper\n",
  draw(d) {
    place(text(d, d.sheet.title, 60, { color: d.colors.ink, align: d.look.align }), d.area);
  },
};
```

A part of an image is a `Block`: `high(w, s)` says how high it is if its letters have the size `s`, and `draw(r, s)` draws it. So `place` finds the largest size that fits, in every shape. `text`, `stack` and `boxes` in `src/lib/draw.ts` make blocks, and `compose` puts a heading and a body beside or below each other.

- **Stay inside `d.area`,** and use `d.colors`. Then it works in every size, light and dark. Look at it in `youtube`, `linkedin`, `story` and `banner`.
- **Letters under 28 can't be read on a phone.** Sizes are for an image of 1080 × 1080, and are scaled for the others.
- **Only draw.** No network, no storage, no changes to the page.

Then add a line to the table in `docs/guide.md`. The gallery, the search, the AI and the tests use the example.

People have files that use a layout, so a change of its look is a new layout with a new name. If it should be chosen by itself, it gets the next `since`, and `VERSION` in `src/lib/doc.ts` goes up.
