# How to write a film

This page is for people and for AI. To have an AI write a film, give it this page and your topic, and paste the answer into md2video.

## The file

- Between two lines of `---` at the top are the settings.
- `# Title` is the first scene. Text below it is a second, smaller line.
- Each `## Heading` begins the next scene.
- What is in a scene decides how it looks.
- Lines that begin with `@` are for the voice and the camera.

## Settings

| Name | Values | If it is missing |
| --- | --- | --- |
| `title` | The name of the film and of its file | The first heading |
| `format` | `wide`, `square`, `tall` | `wide` |
| `theme` | `light`, `dark` | `light` |
| `voice` | `af_heart`, `am_michael`, `bf_emma`, `bm_george`, `none` | `af_heart` |
| `music` | `none`, `calm`, `focus`, `bright` | `calm` |
| `accent` | A colour such as `"#2563eb"` | `"#e11d48"` |
| `credit` | `false` leaves out the last picture | `true` |

## What a scene can show

One of these for each scene:

| Animation | What you write |
| --- | --- |
| `title` | The first scene: `# Title`, and a line of text |
| `cards` | A list with `-`, two to eight things |
| `steps` | A list with `1.`, two to six steps |
| `number` | A line such as `**42%** of all requests` |
| `compare` | A table, two to four columns and up to seven rows. The last column stands out |
| `code` | A code block, up to about 16 lines. A name after the language is shown as the name of the file |
| `diagram` | A code block marked `md2arch` |
| `slide` | A code block marked `md2slides`, with one slide |
| `words` | Only a sentence |

`@use words` on a line of its own chooses an animation by its name.

An item of a list can have an icon and a text: `- :database: Database: Remembers your session`. The icons are those of [Lucide](https://lucide.dev/icons), by their names there.

## The voice and the camera

| Line | What happens |
| --- | --- |
| `@say Text` | The voice says it |
| `@show api, db: Text` | The camera goes to these boxes of the diagram, by id or name |
| `@show 2: Text` | The camera goes to the second block of a slide |
| `@step 2: Text` | The camera follows the arrow with this number |
| `@all: Text` | The camera shows all of it again |

- Parts of a list or a table appear when the voice names them. With one line of the voice for each part, or one more at the beginning, they follow the lines.
- If a sentence names a box of the diagram, the camera goes there by itself.
- A scene without `@say` stays long enough to be read.

## Diagrams

````markdown
```md2arch
diagram architecture
direction right

app "Browser" [icon: web]
api "Server" [icon: nodejs]
db "Sessions" [icon: postgresql]

1. app -> api : Name and password
2. api -> db : New session
3. api --> app : Cookie
```
````

Give arrows numbers to follow them with `@step`. md2arch has [more kinds of diagrams and all the icons](https://md2arch.cybertechmind.com).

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

## What makes a film good

1. **One thought for each scene.** Better one scene more than one that is full.
2. **Begin with what the viewer knows**, or with the problem. The first sentence decides who stays.
3. **Write as people speak.** Short sentences, up to about 20 words. Write out what is hard to say: "HTTP only" and not `HttpOnly`.
4. **The voice explains, the picture shows.** Don't read the picture aloud.
5. **Few words on the screen.** Two or three for a name, up to eight for a text.
6. **Change the kind of scene.** Not three lists in a row.
7. **Only real numbers.** If you don't know one, leave it out.
8. **Five to ten scenes** make one to three minutes.
