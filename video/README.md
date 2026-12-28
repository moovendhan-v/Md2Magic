# The Md2Magic film

One film, made of code. The same code gives a dark and a light version, in the fonts and colours of the website.

## See it

```bash
cd video && npm install && npx playwright install chromium && npm start
```

Open http://127.0.0.1:5199/. Space plays, `T` switches between light and dark, `F` is full screen, `H` hides the bar. Add `?theme=light` to start in light.

## Record it

You need [ffmpeg](https://ffmpeg.org). The films land in `video/out/`.

| Command | What you get |
| --- | --- |
| `npm run record -- both` | `md2magic-dark.mp4` and `md2magic-light.mp4`, 1920x1080, 60 pictures a second |
| `npm run record -- dark` | only the dark one |
| `npm run record -- light` | only the light one |
| `npm run record -- dark --4k` | the dark one in 3840x2160 |
| `npm run record -- dark --from 0 --to 27.5` | only a part, here the five hooks |

It does not record the screen: every picture is drawn and saved one by one, so nothing stutters on a slow computer.

## Change it

- `story.js`: what is said and when. Everything follows these times, and every line starts on a beat of the music.
- `film.js`: the scenes.
- `lib.js`: movement and shared parts.
- `film.html`: the colours of the two themes.
- `sound.py`: puts voice, music and sounds together, and writes `captions.srt`. Run `npm run sound` after a change of the times. It needs Python with numpy.

## Credits

- Music: "Funky House" by Of Far Different Nature, [CC0](https://creativecommons.org/publicdomain/zero/1.0/), from [OpenGameArt](https://opengameart.org/content/funky-house). It may be used anywhere, also commercially, and needs no credit.
- Voice: made with the built-in voice of md2arch (Kokoro). Sounds: made in `sound.py`.
- Icons: [Lucide](https://lucide.dev). Fonts: Archivo, Geist and Geist Mono, from Fontsource.
