# How to write a film

This page is for people and for AI. To have an AI write a film, give it this page and your topic, and paste the answer into md2video.

## Choose a starting point

For a complete film, ask `find_film_template` in MCP with `words` describing the problem and the outcome. Compare the descriptions and theme settings. Pass the chosen `id` to `get_film_template` for the Markdown. For a single scene, use `find_animation` instead.

| Situation | Template id | What to keep |
| --- | --- | --- |
| A test passes locally but fails in CI | `Engineering/flaky-test` | Reproduce the race, wait for the result and test failure too. |
| An orders page takes too long | `Engineering/slow-query` | Compare query plans under the same conditions. |
| A release causes payment errors | `Engineering/rollback` | Check rollback safety, redirect traffic and confirm recovery. |
| A JSON field needs a new name | `Engineering/api-migration` | Keep older clients working and define when support ends. |
| Browser memory grows after closing a panel | `Engineering/memory-leak` | Show listener cleanup and a repeatable check. |
| A team needs to choose between designs | `Engineering/design-decision` | Compare constraints, explain the choice and test the trade-off. |

Use the structure and theme that suit the audience. Replace example code, timings and results with the user's evidence. If results are missing, describe what to measure. Run `check_film` after editing.

## The file

- Between two lines of `---` at the top are the settings.
- `# Title` is the first scene. Text below it is a second, smaller line.
- Each `## Heading` begins the next scene. A line with `---` begins one without a heading.
- What is in a scene decides how it looks.
- Lines that begin with `@` are for the voice and the camera.

## Settings

| Name | Values | If it is missing |
| --- | --- | --- |
| `version` | `1`: the rules that this file was written for, so that it looks the same later | `1` |
| `title` | The name of the film and of its file | The first heading |
| `format` | `wide`, `square`, `tall` | `wide` |
| `theme` | `light`, `dark` | `light` |
| `voice` | `af_heart`, `am_michael`, `bf_emma`, `bm_george`: the most natural. `eleanor`, `otis`, `edith`, `frank`: made much faster. Or `none` | `af_heart` |
| `music` | `none`, `calm`, `focus`, `bright`. Or your own: a file name such as `song.mp3`, or a link that begins with `https://` | `calm` |
| `transition` | How scenes come in: `sheet`, `cut`, `fade`, `dip`, `slide`, `push`, `wipe`, `circle`, `zoom` | `sheet` |
| `accent` | A colour such as `"#2563eb"` | `"#e11d48"` |
| `credit` | `false` leaves out the last picture | `true` |
| `source` | `false` leaves this file out of the MP4. Otherwise the video has it inside, so that it can be opened and changed again | `true` |

## What a scene can show

One of these for each scene:

| Animation | What you write |
| --- | --- |
| `title` | The first scene: `# Title`, and a line of text |
| `cards` | A list with `-`, two to eight things |
| `steps` | A list with `1.`, two to six steps |
| `checklist` | A list with `- [x] Done` and `- [ ] Open`, up to seven |
| `timeline` | A list such as `- 2024: What happened` or `- 14:05: What happened`, three to eight moments |
| `number` | A line such as `**42%** of all requests` |
| `bars` | A table with a name and a number in each row, two to eight rows |
| `line` | A table with a time and a number in each row, three to sixteen rows |
| `compare` | A table, two to four columns and up to seven rows. The last column stands out |
| `versus` | Two times `### Heading` with a list below each, such as before and after |
| `quote` | Lines that begin with `>`. A last line such as `> — Name` is who said it |
| `chat` | A list with who speaks, such as `- You: Text`, and `@use chat` |
| `code` | A code block, up to about 16 lines. A name after the language is shown as the name of the file |
| `api` | A code block marked `api`: a call and its answer, see below |
| `diff` | A code block marked `diff`, with `-` and `+` in front of the lines |
| `terminal` | A code block marked `console`. Lines that begin with `$ ` are typed |
| `diagram` | A code block marked `md2arch`. Also `mermaid` (flowcharts, sequences and tables) and `dbml` (tables of a database) |
| `slide` | A code block marked `md2slides`, with one slide |
| `picture` | A picture or a video: `![What it is](photo.jpg)` |
| `cover` | The same, and `@use cover`: it fills everything, with the heading on top |
| `words` | Only a sentence |
| `cycle` | A list of three to six things that begin again, and `@use cycle` |
| `layers` | A list of three to six layers, the highest first, and `@use layers` |
| `hub` | A line of text for the middle, a list of three to eight things around it, and `@use hub` |
| `punch` | A sentence under twelve words that fills the picture, and `@use punch` |

`@use words` on a line of its own chooses an animation by its name.

An item of a list can have an icon and a text: `- :database: Database: Remembers your session`. The icons are those of [Lucide](https://lucide.dev/icons), by their names there.

## The voice and the camera

| Line | What happens |
| --- | --- |
| `@say Text` | The voice says it |
| `@show api, db: Text` | The camera goes to these boxes of the diagram, by id or name |
| `@show 2: Text` | The camera goes to the second block of a slide |
| `@show left: Text` | The camera goes closer to a part of a picture: `left`, `right`, `top`, `bottom`, `middle`, `top left`, `top right`, `bottom left`, `bottom right` |
| `@step 2: Text` | The camera follows the arrow with this number |
| `@all: Text` | The camera shows all of it again |
| `@wait 1.5` | Nobody speaks for so many seconds before the next line. After the last line, the scene stays longer |

- Parts of a list or a table appear when the voice names them. With one line of the voice for each part, or one more at the beginning, they follow the lines.
- If a sentence names a box of the diagram, the camera goes there by itself.
- A scene without `@say` stays long enough to be read.

## Transitions, zoom, colours, and things on top

| Line | What happens |
| --- | --- |
| `@enter fade` | How this scene comes in: `sheet`, `cut`, `fade`, `dip` (through black), `slide`, `push`, `wipe`, `circle`, `zoom`. A number is how many seconds it takes: `@enter fade 1.2` |
| `@camera zoom in` | The whole scene moves slowly and a little: `zoom in`, `zoom out`, `pan left`, `pan right`, `pan up`, `pan down` |
| `@camera 100 at 50 50 to 180 at 20 30` | The same, exactly: from all of it (100 percent) to 180 percent, 20 percent from the left and 30 from the top. In a scene with a photo or a video, only that moves, so more is possible there |
| `@adjust contrast 20, warmth 10` | `brightness`, `contrast`, `saturation`, `warmth` from -100 to 100, and `vignette` (dark corners) from 0 to 100 |
| `@length 4` | The scene is so many seconds long. Only for scenes without a voice: the voice is never cut off |
| `@add text "New" at 50 20` | Words on top of the scene. The place is that of their middle, in percent from the left and from the top |

- `@add` takes `text`, `label` (words on a colour), `icon star`, `picture "logo.png"`, `box`, `circle`, `line` and `arrow`.
- Behind it can stand, in any order: `size 8`, `turn -10`, `color accent` or `color #f59e0b`, `from 1.5` and `until 4` in seconds of the scene.
- The size is in hundredths of the shorter side of the picture. Of words it is the height of the letters: 8 is a heading, 4 is small. A box has two: `size 40 20`.
- A line and an arrow have an end: `@add arrow at 30 70 to 55 52`.
- `@add text "First\nSecond"` has two lines.
- Most scenes need none of these. One zoom, or one arrow that points at the thing the voice talks about, says more than five.

## Calls to an API

````markdown
```api
POST /v1/orders
{
  "product": "book-12"
}

201 Created
{
  "id": "ord_81"
}
```
````

The method and the path, what is sent, an empty line, the status with a word or two, and the answer. Up to about ten lines on each side. The answer comes with the second `@say`.

## Diagrams

````markdown
```md2arch
diagram architecture
direction right

app "Browser" [icon: web]
api "Server" [icon: nodejs]
db "Sessions" [icon: postgres]

1. app -> api : Name and password
2. api -> db : New session
3. api --> app : Cookie
```
````

Give arrows numbers to follow them with `@step`. A workflow with decisions is a `diagram flowchart`:

````markdown
```md2arch
diagram flowchart
direction right

order "New order" [icon: cart, shape: pill]
paid "Paid?" [shape: diamond]
send "Send it" [icon: box]
ask "Remind the customer" [icon: mail]

1. order -> paid
2. paid -> send : yes
3. paid -> ask : no
```
````

- `group cloud "AWS Cloud" [color: #f59e0b] { … }` puts boxes into a frame. Groups can be in groups.
- There are also `diagram sequence` and `diagram erd`.
- Icons are `user`, `users`, `web`, `browser`, `mobile`, `server`, `database`, `queue`, `storage`, `mail`, `lock`, `key`, `cloud`, `ai`, `bot`, `git`, `card`, `cart`, `chart`, `clock`, `code`, brands such as `nodejs`, `postgres`, `redis`, `kafka`, `docker`, `github`, `cloudflare`, `stripe`, and clouds such as `aws-lambda`, `aws-api-gateway`, `aws-s3`, `gcp-cloud-run`, `azure-functions`, `k8s-pod`.
- Up to about twelve boxes can be read in a video.

[md2arch](https://md2arch.cybertechmind.com) shows all of it.

## Slides

````markdown
```md2slides
# Three rules

:::cards cols=1
- lock | Hide it | No script can read it
- clock | End it | It does not live forever
:::
```
````

Slides can have pictures and videos of your own, such as `![Our team](team.jpg)` or `![The new page](demo.mp4)`. In the app, **Library → Slides** has the slides of md2slides to choose from.

## You don't have to know all of this

In the app, everything is on the left: drag a scene, a diagram, a picture, a text or a transition to the timeline or onto the film, and change it on the right. **Library → Your file** opens a Markdown file that you already have, such as a README, an OpenAPI file or a file of another app of the family, and shows each diagram, table, list and API call in it as a scene to take.

In the text, type `/` or `@` at the beginning of an empty line. A menu shows what you can add there, with a picture of each: slides, diagrams, effects, pictures of your own, and what the voice says. Go on typing to find something, such as `/cloud` or `/chart`. It also works inside of a diagram, a slide and the settings.

## Your own pictures, videos and music

```markdown
## The new page

![Search, now with filters](demo.mp4)

@say This is the new search.
@show top right: The filters are up here.
```

- The name is that of a file. On the website, choose the file once under **Media**: it stays in your browser and is not uploaded. With `npx @cybertechmind/md2magic-video` it is a file beside the film, also in a folder: `images/demo.mp4`.
- Or a link that begins with `https://`. The website of the file has to allow it.
- `demo.mp4#t=5` begins at the fifth second. A video that is shorter than its scene begins again.
- The sound of a video is heard in scenes in which nobody speaks. `@wait 8` keeps such a scene for longer.
- Music of your own: `music: song.mp3` in the settings.

An AI can't see your files. Tell it their names and what is on them.

## A part of another file

```markdown
## Our prices

![](talks/launch.md#3)
```

- `deck.md#3` is the third slide of a deck. `notes.md#checkout` is what is below the heading “Checkout”: a diagram, a slide, a list, a table or code. `notes.md#diagram-2` is the second diagram.
- The scene shows the part as it is in the other file. Change it there, and it changes here.
- Pictures in a linked slide come along. They are looked for beside the deck. In Md2Magic they are then looked for from the top of the repository, and a picture that this file names is read from the repository, too.
- The path is as seen from this file. A slide has its own heading, so put `---` above it in the place of `## Heading`.
- With `npx @cybertechmind/md2magic-video` the file lies in the folder of this one or below it. In Md2Magic, press **Repository** at the bottom left, choose your repository, and click what you need.

## What makes a film good

1. **One thought for each scene.** Better one scene more than one that is full.
2. **Begin with what the viewer knows**, or with the problem. The first sentence decides who stays.
3. **Write as people speak.** Short sentences, up to about 20 words. Write out what is hard to say: "HTTP only" and not `HttpOnly`.
4. **The voice explains, the picture shows.** Don't read the picture aloud.
5. **Few words on the screen.** Two or three for a name, up to eight for a text.
6. **Change the kind of scene.** Not three lists in a row.
7. **Only real numbers.** If you don't know one, leave it out.
8. **Five to ten scenes** make one to three minutes.
