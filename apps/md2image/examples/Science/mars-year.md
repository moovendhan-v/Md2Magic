---
app: md2image
version: 1
title: A year on Mars
sizes: carousel
theme: dark
accent: "#ff7849"
background: glow
font: bold
align: center
---

# A year on **Mars**

@use title
@label Astronomy

How old would you be in Martian years?

## One lap around the Sun

@use bars
@background plain
@align left

| Planet | Earth days |
| --- | --- |
| Mercury | 88 |
| Venus | 225 |
| Earth | 365 |
| Mars | 687 |

## Why the longer wait?

@use cards
@align left

- :orbit: Mars travels a longer path around the Sun.
- :gauge: Mars also travels more slowly than Earth.

## Your tenth birthday on Mars

@use number
@background grid

**6,870** Earth days after birth, just short of 19 Earth years.

## Now try **Mercury**

@use title
@background gradient

How old would you be after ten Mercury years?

@button Check your answer in the caption

```caption
Ten years on Mercury take about 880 Earth days. You’d still be two years old by Earth’s calendar. These orbital periods are rounded to the nearest Earth day.
```
