# The Md2Magic film

One film of three and a half minutes, made of code, with real recordings of the apps inside. The same code gives a dark and a light version, in the fonts and colours of the website.

## See it

```bash
cd video && npm install && npx playwright install chromium && npm start
```

Open http://127.0.0.1:5199/. Space plays, `T` switches between light and dark, `F` is full screen, `H` hides the bar. Add `?theme=light` to start in light.

## The launch film

The folder `launch/` holds a second film of four minutes with its own story, sound and captions. It uses the same `lib.js`, `clips/` and look. Open http://127.0.0.1:5199/?film=launch, or add `--film launch` to a command below. Its music and sounds were made in code, from sine waves and noise, and its pictures follow the sound: the times are in `launch/story.js`.

## Record it

You need [ffmpeg](https://ffmpeg.org). The films land in `video/out/`.

| Command | What you get |
| --- | --- |
| `npm run record -- both` | `md2magic-dark.mp4` and `md2magic-light.mp4`, 1920x1080, 60 pictures a second |
| `npm run record -- dark` | only the dark one |
| `npm run record -- light` | only the light one |
| `npm run record -- dark --4k` | the dark one in 3840x2160 |
| `npm run record -- dark --from 0 --to 20` | only a part, here the first three hooks |

It does not record the screen: every picture is drawn and saved one by one, so nothing stutters on a slow computer. The first time, it unpacks the recordings of the apps into `work/`, which takes about half a minute and 400 MB for each theme.

## Change it

- `story.js`: what is said and when. Everything follows these times, and every line starts on a beat of the music.
- `film.js`: the scenes.
- `lib.js`: movement and shared parts.
- `clips/`: the recordings of the apps, for each theme, and `marks.json`, the second at which something happens in each of them. The camera moves in the film follow these marks. md2slides is always dark, so it was recorded once.
- `film.html`: the colours of the two themes.
- `sound.py`: puts voice, music and sounds together, and writes `captions.srt`. Run `npm run sound` after a change of the times. It needs Python with numpy.

## What is real

The app screens are recordings of the apps. The Rush in the live traffic was recorded at half speed and is shown at normal speed. The Claude Code window, the PowerPoint window and the hooks are drawn. The change in the PowerPoint window was made in a file that md2slides exported. The characters in the scene about tokens are counted: 549 for the text of the diagram, 11,150 for the same diagram as SVG (`clips/diagram.svg`).

## Credits

- Music: "Elevate" by Fupi, [CC0](https://creativecommons.org/publicdomain/zero/1.0/), from [OpenGameArt](https://opengameart.org/content/elevate-instrument-tracks). It may be used anywhere, also commercially, and needs no credit.
- Voice: made with the built-in voice of md2arch (Kokoro, the American voice "Heart"). Sounds: made in `sound.py`.
- Icons: [Lucide](https://lucide.dev). Fonts: Archivo, Geist and Geist Mono, from Fontsource.
