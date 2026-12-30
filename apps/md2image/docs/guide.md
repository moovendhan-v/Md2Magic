# How to write images for md2image

md2image draws images from one Markdown file: posts, carousels, stories, thumbnails, covers and link previews. You write what is in an image, and md2image decides where it stands and how large it is, for each size again. This page is for people and for AI.

Try it: https://md2image.cybertechmind.com

## Choose a starting point

For a complete post or carousel, ask `find_image_template` in MCP with `words` describing the problem and the outcome. Compare the descriptions and theme settings. Pass the chosen `id` to `get_image_template` for the Markdown. For a single image layout, use `find_layout` instead.

| Situation | Template id | What to keep |
| --- | --- | --- |
| A test passes locally but fails in CI | `Engineering/flaky-test` | Reproduce the race, wait for the result and test failure too. |
| An orders page takes too long | `Engineering/slow-query` | Compare query plans under the same conditions. |
| A release causes payment errors | `Engineering/rollback` | Check rollback safety, redirect traffic and confirm recovery. |
| A JSON field needs a new name | `Engineering/api-migration` | Keep older clients working and define when support ends. |
| Browser memory grows after closing a panel | `Engineering/memory-leak` | Show listener cleanup and a repeatable check. |
| A team needs to choose between designs | `Engineering/design-decision` | Compare constraints, explain the choice and test the trade-off. |

Use the structure and theme that suit the audience. Replace example code, timings and results with the user's evidence. If results are missing, describe what to measure. Run `check_images` after editing.

## The shape of a file

````markdown
---
app: md2image
version: 1
title: Before you merge
sizes: carousel, story
theme: dark
accent: "#c026d3"
background: glow
handle: "@yourname"
---

# Four questions before you **merge**

@label Code review

A short list for tired reviewers

## Does the test fail without the change?

- :circle-check: Yes: Then it tests something
- :circle-x: No: Then write another one

# Which one would you **add**?

```caption
Four questions that I ask before I merge.

Which one would you add?

#codereview
```
````

- Each `# Heading`, `## Heading` and line with `---` begins the next image. `---` is for an image without a heading.
- Each image is made in each size of `sizes`. Several images in `linkedin`, `carousel`, `instagram` or `square` are a carousel, with a number and an arrow on each.
- `**words**` in a heading get your colour. Mark one or two words, and not all of them. `<br>` begins a new line.
- `### Smaller headings` make two sides in one image, such as before and after.
- The block marked `caption` is the text of the post beside the images. It is not drawn.

## Settings

All of them can be left out.

| Setting | What it does | If it is missing |
| --- | --- | --- |
| `app` | Always `md2image`, so that tools know the file | |
| `version` | The version of these rules. A file keeps its look, even when md2image gets new layouts | `1` |
| `title` | The name of the files | The first heading |
| `sizes` | Where you post it, such as `linkedin, story`. All names are below | `linkedin` |
| `theme` | `dark` or `light` | `dark` |
| `accent` | Your colour, with quotes: `"#2563eb"` | `"#c026d3"` |
| `background` | `plain`, `field` (your colour), `gradient`, `glow`, `grid`, `dots`, `corner`, `paper`, or a picture of your own | `plain` |
| `font` | The headings: `bold`, `narrow` (for thumbnails), `clean`, `serif` or `mono` | `bold` |
| `align` | `left` or `center` | `left` |
| `frame` | Around pictures: `none`, `browser` or `phone` | `none` |
| `brand`, `handle` | Your name, and `"@yourname"` or your website. They stand at the bottom | |
| `logo` | Your logo or a photo of you, such as `logo.png` | |
| `numbers` | `false` leaves out the page numbers of a carousel | `true` |
| `source` | `false` leaves this text out of the PNG. With it, a PNG can be opened and changed again | `true` |

## Sizes

| Name | Pixels | For |
| --- | --- | --- |
| `linkedin` | 1200 × 1200 | A LinkedIn post |
| `carousel` | 1080 × 1350 | A LinkedIn carousel. Upload the PDF as a document |
| `instagram` | 1080 × 1350 | An Instagram post, also with several images |
| `square` | 1080 × 1080 | A square post on Instagram or Facebook |
| `story` | 1080 × 1920 | A story, a reel or a short. Nothing is written where the app has its buttons |
| `youtube` | 1280 × 720 | A thumbnail, under 2 MB |
| `x` | 1600 × 900 | A post on X |
| `link` | 1200 × 630 | The preview of a link (Open Graph) |
| `github` | 1280 × 640 | The social preview of a repository, under 1 MB |
| `blog` | 1600 × 840 | The picture above an article |
| `devto` | 1000 × 420 | A cover on dev.to |
| `banner` | 1584 × 396 | The banner of a LinkedIn profile |
| `infographic` | 1080, as high as it needs | One long image with all parts of the file |
| `pinterest` | 1000 × 1500 | A pin |
| `slide` | 1920 × 1080 | A screen or a talk |

Your own size is written `1200x800`, from 200 to 4096 pixels.

## Lines that begin with `@`

They belong to the image that they stand in.

| Line | What it does |
| --- | --- |
| `@use punch` | Shows it in this layout |
| `@label New` | A small line above the heading, in your colour |
| `@button Read more` | A button below the text. It is only drawn, because an image has no links |
| `@sizes youtube` | Makes this image only in these sizes |
| `@add text "New" at 80 15` | Puts something on top of the image. See below |
| `@adjust contrast 20, warmth -10` | Light and colours of the picture: `brightness`, `contrast`, `saturation`, `warmth` and `vignette`, from -100 to 100 |
| `@theme`, `@accent`, `@background`, `@align`, `@frame` | The setting, only for this image |

## Things on top

`@add` puts something on an image, whatever its layout is. Use it for one or two things that catch the eye, and not for text that the layout can show.

````markdown
# We ship on **Fridays**

@add text "Really?" at 72 82 size 9 turn -8 color accent
@add icon rocket at 85 14 size 16
@add arrow at 36 93 to 48 86
````

- `text`, `label` (words on your colour), `icon`, `picture`, `box`, `circle`, `line` and `arrow`. Words and file names stand in quotes, and `\n` begins a new line.
- `at 72 82` is the middle: 72 percent from the left and 82 from the top. `arrow` and `line` go from `at` to `to`.
- `size` is in hundredths of the shorter side. For words it is the height of the letters. A box takes two, such as `size 40 20`.
- `turn` is in degrees, and `color` is `accent` or six digits such as `#f59e0b`.
- What is written last lies above the others. The places are the same in each size, so look at all sizes. An image with only `---` and `@add` lines is an empty page that you fill yourself.

## Layouts

md2image takes the layout that suits what you wrote. `@use name` chooses another one.

| Layout | What you write |
| --- | --- |
| `title` | A heading, and a line of text if you like |
| `punch` | A few words with `@use punch`. They fill everything |
| `quote` | `> What was said` and `> — Who said it` |
| `post` | A few sentences with `@use post`, on a card with your name |
| `cards` | A list with icons: `- :lock: Safe: Only your team can see it` |
| `points` | A plain list |
| `steps` | A list with `1.`, `2.` |
| `checklist` | `- [x] Done` and `- [ ] Open` |
| `timeline` | `- 2024: What happened`, or `- 14:05: What happened` |
| `number` | `**42%** of all requests`, alone on its line |
| `bars` | A table with two columns, a name and a number |
| `line` | The same with times, and `@use line` |
| `compare` | A table with two to four columns. The last one stands out, and `yes` and `no` become marks |
| `versus` | Two times `### Heading`, each with a list |
| `code` | A code block with its language: ` ```ts cart.ts `. In a `diff`, `+` and `-` are marked |
| `terminal` | A code block marked `console`, with `$ ` before each command |
| `chat` | A list such as `- You: Is it done?` with `@use chat` |
| `picture` | `![](screen.png)`, with `@frame browser` or `@frame phone` for a screenshot |
| `side` | A picture and a heading with `@use side`. The picture fills one half |
| `cover` | A picture and a heading with `@use cover`. The picture is behind the words |
| `diagram` | A code block marked `md2arch` |
| `slide` | A code block marked `md2slides` |

Icons are written `:name:`. The names are on [lucide.dev/icons](https://lucide.dev/icons).

## Pictures of your own

Write the name of a file beside the Markdown file, such as `![](photo.jpg)`, or a link that begins with `https://`. On the website you choose the file, and it stays in your browser. If somebody else opens your Markdown there, they need the pictures too.

## Diagrams

A diagram is drawn by [md2arch](https://md2arch.cybertechmind.com). In a tall image it goes down, and in a wide one to the right. Keep it small: with more than six boxes nobody can read it on a phone.

````markdown
## What happens when you press buy

```md2arch
diagram architecture
direction right

user "Customer" [icon: users]
app "Orders" [icon: aws-lambda]
db "Order table" [icon: aws-dynamodb]

1. user -> app : Buys
2. app -> db : Saves
```
````

`diagram` is `architecture`, `flowchart`, `sequence` or `erd`. The rest is on https://md2arch.cybertechmind.com/llms.txt.

## Slides

A slide is drawn by [md2slides](https://md2slides.cybertechmind.com), in a code block marked `md2slides`. It fills an image with the same shape, such as `slide`, `youtube` or `x`. The rest is on https://md2slides.cybertechmind.com/llms.txt.

## From an article

An infographic is for people who will never read the article. They have to understand it from the picture alone.

- Use `sizes: infographic`: all images of the file stand below each other in one long image. Every heading begins a part of it.
- Take six to ten parts, in the order of the article. Leave out what is only interesting for a few.
- Say how something works with a diagram, how much with bars or `**42%** of all requests`, how to do it with `1.` and what changed with two `### Headings`.
- The first part, large numbers, quotes and a last part with `@button` get your colour by themselves. Put one or two of them between the lists.
- The same file with `sizes: carousel` has a page for each part. The app also opens it as a video in md2video, with a voice.
- `npx @cybertechmind/md2magic-image@latest from article.md` makes a first file without an AI. It can only cut out sentences, so write them shorter afterwards.

## A part of another file

```markdown
## Our prices

![](talks/launch.md#3)
```

- `deck.md#3` is the third slide of a deck. `notes.md#checkout` is what is below the heading “Checkout”: a diagram, a slide, a list, a table or code. `notes.md#diagram-2` is the second diagram.
- The image shows the part as it is in the other file. Change it there, and it changes here.
- Pictures in a linked slide come along. They are looked for beside the deck. In Md2Magic they are then looked for from the top of the repository, and a picture that this file names is read from the repository, too.
- The path is as seen from this file. A slide has its own heading, so put `---` above it in the place of `## Heading`.
- With `npx @cybertechmind/md2magic-image` the file lies in the folder of this one or below it. In Md2Magic, press **Repository** at the bottom left, choose your repository, and click what you need.

## What makes people stop

- **The first image is the hook.** Up to six words. A question, a number or something that people don't expect.
- **One idea for each image.** If it has a list and code, make two images of it.
- **Five to eight images for a carousel.** The last one asks for something: to save it, to answer, to try it.
- **Use different layouts.** Three lists behind each other are boring. Put a number, a quote or code between them.
- **Little text.** Up to five points with up to eight words each. People read on a phone.
- **A thumbnail has three words.** The title stands beside it already. Use `font: narrow`, and `@use side` with a face or a screenshot.
- **Only true numbers.** Don't invent numbers, names or quotes. Leave them out if you don't have them.

## Check it

The website shows mistakes below the text. In a terminal, `npx @cybertechmind/md2magic-image@latest check post.md` names each one with its line.

If you work on the computer of the person, write the file, check it until it says `ready`, run `npx @cybertechmind/md2magic-image@latest make post.md`, and look at the images. All commands are in `npx @cybertechmind/md2magic-image@latest --help`.
