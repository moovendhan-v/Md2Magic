---
app: md2video
version: 1
format: square
theme: dark
accent: "#ce3c37"
transition: push
voice: otis
music: none
---

# The bell lap

@use title

An 800 m race replay

@say In this sample race, Liv is last at the bell. Has she left it too late?

## Lap one

@use bars

| Runner | Time |
| --- | --- |
| Jo | 65 s |
| Mina | 66 s |
| Liv | 68 s |

@say Jo sets the pace at sixty five seconds.
@say Mina sits just behind her.
@say At the bell, Liv is three seconds off the lead.

## One lap to go

@use number

**400 m** to close the gap

@say Watch the gap to Jo. Liv needs more than three seconds on her to win outright.

## Lap two

@use timeline

- 500 m: Jo holds the rail
- 600 m: Liv catches Mina
- 700 m: Liv moves outside

@say Jo keeps the shortest line around the bend.
@say On the back straight, Liv draws level with Mina.
@say Now Liv swings wide. She can see the finish.

## At the line

@use compare

| Runner | Lap 2 | Total |
| --- | --- | --- |
| Liv | 61 s | 2:09 |
| Jo | 65 s | 2:10 |
| Mina | 65 s | 2:11 |

@say Liv runs the second lap in sixty one seconds.
@say Jo matches her opening lap, but finishes a second behind.
@say Mina comes home in third.

## The margin

@use punch
@enter cut

Four gained. One to spare.

@say Four seconds gained. One to spare.
@wait 0.7
