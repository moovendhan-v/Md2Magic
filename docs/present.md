# Present, read aloud and live traffic

## Present slides

| Key | Does |
| --- | --- |
| `→`, `Space`, `Page Down` | Next |
| `←`, `Page Up` | Back |
| `O` | All slides |
| `D`, `C`, `L` | Pen, clear, laser pointer |
| `B` | Black screen |
| `F` | Full screen |
| `Z`, `T` | Zoom, strip of slides |
| `S` | Only the slide, without your notes |
| `Esc` | End |

**Phone** shows a code. Scan it with your phone to change slides and read your notes there. No app and no login are needed.

## Present a diagram

The diagram stays where it is, and its arrows draw themselves, one step after the other. Steps follow the numbers on the connections. Use the arrow keys, or press Play.

Say what happens with `@summary`, `@note` and `@audio` lines. They are described in [The file format](file-format.md).

## Reading aloud

Reading is off until you turn it on, and `V` mutes it. There are three kinds of voices:

- The voices of your device, which start at once.
- Quick natural voices, from [Kitten TTS 2 Pico](https://huggingface.co/KittenML/kitten-tts-2-pico): Eleanor, Otis, Edith and Frank. The first time downloads about 20 MB, and then a step is made faster than it is said.
- Fuller natural voices, from [Kokoro](https://github.com/hexgrad/kokoro): Heart, Michael, Emma and George. The first time downloads about 90 MB. Making a step can take longer than saying it, so the steps are prepared before it begins.

The natural voices speak English. They are open models that run in your browser, so your text is not sent anywhere. What was made once is kept in your browser and starts at once the next time.

Once you have chosen a natural voice, opening a file with diagrams is enough: their steps are prepared while you read, and the presenter shows how many are ready and about how long the others take. The quick voices are downloaded in the background when you open a file with slides or diagrams, so the first Play does not wait for them. That does not happen with data saving on or on a mobile network. The fuller voices are downloaded only when you choose one.

### Slides

Press **Read aloud** or `V` in the slide presenter. It says the title and then each point, and the point it is at stands out while the rest of the slide steps back. Click any point to read from there.

The options beside the voice say where it stops and waits for you: never, after every slide, or after every point. There you can also switch the highlight off, or have your speaker notes read instead of the slide.

To decide it for one slide, write marks in its notes, each on its own line:

| In the notes | What happens |
| --- | --- |
| `@audio 2: ...` | Says this about the second point instead of its text |
| `@pause 2: 3` | Waits 3 seconds after the second point |
| `@stop 2` | Waits after the second point until you press **Play** |
| `@skip 2` | Leaves the second point out |

Without a number, `@audio` is about the title, and `@pause` and `@stop` are about the end of the slide. The marks are not shown among your notes.

## Live traffic

**Live traffic** sends requests through the diagram. What is busy glows, copies start and stop, queues fill up until enough workers run, and limits turn requests away. Press **Rush** to see what happens on a busy day.

````md
## Try it

```md2arch
users "Users" [icon: users, sends: 80/s]
api "API" [icon: aws-fargate, handles: 50/s, scale: 2-10]
jobs "Jobs" [icon: aws-sqs]
workers "Workers" [icon: aws-ecs, handles: 30/s, scale: 1-20]
db "Database" [icon: aws-aurora]
1. users -> api : HTTPS
2. api --> jobs
3. jobs --> workers
4. workers -> db
```
````

Open the preview and press **Live traffic**. Without numbers, one copy takes 50 requests a second, and there are at most 10.

This is a model with a few plain rules. It explains how a system behaves, and does not replace a load test: 100 requests a second need two copies of what takes 50.
