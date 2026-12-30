---
app: md2video
version: 1
format: wide
theme: dark
accent: "#087fa4"
transition: fade
voice: otis
music: none
---

# Return signal

@use title

A dispatch from the last weather station

@say On the last night before evacuation, the weather dish started picking up a voice from below the ice.

## Station log

@use terminal

```console
$ scan --source ice
Depth       640 m
Signal      speech
Repeats     every 12 s
```

@say The signal came from six hundred and forty metres down.
@say Every twelve seconds the same four words came through.

## Channel seven

@use quote
@enter cut

> Leave the kettle on.

@say Leave the kettle on.
@wait 1.5
@say It was my mother's voice.

## Twelve years earlier

@use timeline

- 04:10: Drilling crew descends
- 04:32: The ice shifts
- 04:33: Radio contact lost

@say Mum was on the first crew down.
@say Twenty two minutes later, the ice shifted.
@say Her radio went quiet before she could finish saying goodbye.

## This time I answered

@use chat

- Station: Mum? Can you hear me?
- Below: Of course. Is it boiling?
- Station: Where are you?
- Below: Just outside.

@say I asked if she could hear me.
@say She wanted to know if the water was boiling.
@say Where are you, Mum?
@wait 1
@say Just outside.

## The airlock

@use punch
@enter dip 0.9

Then came the knock.

@say Then came the knock.
@wait 2
