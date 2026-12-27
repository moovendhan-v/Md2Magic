# Present, read aloud, live traffic and what breaks

## Take a tour

Open a file in Md2Magic and press **Take a tour**. It goes through the file from top to end: it reads the text aloud and marks where it is, opens each diagram and lets it play, plays the slides, then comes back and goes on with the next topic.

- **Pause**, and the arrows for the previous and the next topic, are in the bar below.
- Click any text to go on from there.
- The voice for the whole file is prepared first, with its progress on the screen. The tour begins when it can play to the end without a stop. What was prepared is kept in your browser, so the next time it begins at once. To spare everyone else the wait, [save the voice with the file](shared-voice.md).
- If the voice would take longer than a minute on your computer, a lighter voice reads for now, and a note says so. The voice you chose is made in the background while the page is open, and you can change to it when it is ready. To wait for it instead, press **Wait for Heart**.
- `Esc` ends the tour. While a diagram or slides are open, it closes them and goes on.

The tour reads a summary: the beginning of each topic, its first points, and what you wrote for the steps of a diagram with `@note` and `@audio`. Choose **Everything** beside the voice to hear all of it. Code is never read.

If the file has [questions for the reader](file-format.md), the tour does not read them. It offers **Try the quiz** at its end: one question at a time, with the answer right after it, and links to the topics to read again. Questions are left out of a video.

Of the [decisions](file-format.md) in a file, the tour says the accepted ones, with their reason.

A page in [another language](file-format.md) is read by a voice of your device in that language, because the natural voices speak only English. If your device has none, the tour goes on without sound and shows the words. You can add voices in the language settings of most devices. Some browsers make their voices on the web, and then the text is sent there.

### Download it as a video
<!-- covers: apps/web/src/components/film-tour.tsx, apps/web/src/lib/record.ts, apps/web/src/lib/short.ts, apps/web/src/lib/music.ts -->

Press the button with the camera beside **Take a tour**, or **Video** in the bar of the tour. Choose how it should be, and when the voice is ready, press **Start recording** and allow your browser to share this tab, with its sound. The tour plays once and is recorded, without menus and buttons. Then the video is in your downloads.

- **Format.** Wide for YouTube or a talk, square for a feed, tall for Shorts and Reels. Square and tall videos have what is said as large subtitles, and draw a wide diagram downwards if that makes it larger. You see the video beside the page while it is made.
- **Show.** All of the file, one topic, or one video for each topic. One topic with a diagram is often about a minute, which suits a short video. YouTube takes Shorts of up to 3 minutes.
- **Music.** None, one of three tracks, or a file of yours. It gets quieter while the voice speaks. Calm, Focus and Bright were made for Md2Magic: use them in your videos for free, without naming anyone. Your own file stays on your computer; only use music that you are allowed to publish.
- Recording takes as long as the video. Keep the tab in front, and don't change the size of the window: a large window gives a sharper video.
- **Stop and save** ends it early and keeps what was recorded so far.
- The video begins with the title of the file. The line “Made with Md2Magic” at the end can be left out.
- The voice has to be a natural one. The voices of your device can't be recorded, so videos are only in English for now.
- It works in Chrome and Edge on a computer. Your browser makes the video itself, and nothing is uploaded.

#### One video for each topic

Choose **One video for each topic** under **Show** to get all of them in one go. Tick the topics you want. You allow the sharing once, and then the topics are recorded one after the other. Each video has its own title, subtitles, music from the beginning, and end.

- It takes as long as all the videos together, and the dialog says about how long that is. The tab has to stay in front all that time.
- **Skip this one** leaves a video out and goes on with the next. **Stop and save** ends it, and keeps the finished videos and the present one as far as it is. **Cancel** drops the present one, but the finished videos can still be downloaded.
- If one topic can't be recorded, the others still are.
- At the end you see a list. The first video is downloaded by itself; press **Download all** for the others, or take them one by one. Your browser may ask whether the page may download several files. Download them before you close the list, since they are kept nowhere else.
- The files are numbered in the order of the topics, such as `01-the-big-picture-tall.mp4`.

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

The diagram stays where it is, and its arrows draw themselves, one step after the other. **Auto zoom** goes closer to where each step happens, and back to the whole diagram at the end. Turn it off in the corner or with `Z`; your browser remembers it. Steps follow the numbers on the connections. Use the arrow keys, or press Play.

The list of steps shows what is said in each. Click a step to see and hear it again. The button with the list puts it on the right, below the diagram, or away.

Say what happens with `@summary`, `@note` and `@audio` lines. They are described in [The file format](file-format.md).

## Reading aloud

Reading is off until you turn it on, and `V` mutes it. The voice is Heart, an American one, until you choose another. There are three kinds of voices:

- The voices of your device, which start at once.
- Quick natural voices, from [Kitten TTS 2 Pico](https://huggingface.co/KittenML/kitten-tts-2-pico): Eleanor, Otis, Edith and Frank. The first time downloads about 20 MB, and then a step is made faster than it is said.
- Fuller natural voices, from [Kokoro](https://github.com/hexgrad/kokoro): Heart, Michael, Emma and George. The first time downloads about 90 MB. Making a step can take longer than saying it, so the steps are prepared before it begins.

The natural voices speak English. They are open models that run in your browser, so your text is not sent anywhere. What was made once is kept in your browser and starts at once the next time.

Once you have chosen a natural voice, opening a file with diagrams is enough: their steps are prepared while you read, and the presenter shows how many are ready and about how long the others take. Your voice is downloaded in the background when you open a file, so the first Play does not wait for it. That does not happen with data saving on or on a mobile network. If Heart is slow on your computer, choose one of the quick voices.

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

## What breaks if this goes down?

Press **What breaks** above a diagram, or choose it in the presenter beside **Live traffic**. Click a box to switch it off, and see what the others do. Click it again to switch it on. Several can be off at once, and the name of a group switches everything in it.

| Sign | Meaning |
| --- | --- |
| Stopped | It needs something that is off |
| Waiting | A queue. Messages wait in it until someone reads them again |
| In part or slower | Some of what it does goes on |
| Nothing to do | It runs, but nothing reaches it |
| Works | Not affected, or it can do without what is off |

The list beside the diagram gives the reason for each. Before you switch anything off, it shows all boxes, the most needed first. With the keyboard, go from box to box with `Tab` and press `Enter`.

It follows from the arrows, by these rules:

1. What calls something that is off stops too, and so does what calls that.
2. A queue, topic or stream keeps two boxes apart. What writes to it goes on while its reader is off.
3. Without a cache or a replica, it is slower. While the database is off, a cache still gives out what it has stored. Redis counts as a cache.
4. A load balancer goes on with the copies that are left, such as `API 1` and `API 2`. So do workers that read the same queue.
5. Users, gateways, web pages and decisions lose only the part that is off.
6. A dashed arrow is optional. So is an arrow to logs, metrics or monitoring.

One box stands for all of its copies: with `scale: 2-10`, all of them are off.

Say more with a line beside the diagram. It begins with the id or the name of a box:

````md
## Reads

```md2arch
api "API" [icon: aws-fargate]
limits "Limits" [icon: redis]
db "Database" [icon: postgres]
api -> limits
api -> db
```

@down limits: stops. Nobody may order without a limit.
````

The text is shown while the box is off. If it begins with `stops.`, `slower.` or `works.`, that is what happens to the boxes that call it, whatever the arrows say.

This is a way to think about a design and to explain it. It knows nothing about timeouts, retries or your code, and does not replace a test.
