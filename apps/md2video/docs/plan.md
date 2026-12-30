# Plan

md2video turns one Markdown file into a film, in the browser of the person who wrote it. This is what is there, what comes next, and the rules that don't change.

## Rules

1. **The Markdown file is the source of truth.** Everything in a film comes from it, and nothing is kept on a server.
2. **A picture depends only on the file and the moment.** The player and the MP4 use the same code, so a film is never a screen recording.
3. **One clock.** The voice decides how long everything takes, and the pictures follow it.
4. **An old file keeps its look.** `version: 1` at the top of a file says which rules and animations it was written for. An animation that is published doesn't change how it looks: a new look is a new animation, or a new version.
5. **The file format is a promise.** AI, contributors and old files depend on it. A word in it never changes its meaning. New words may come, and older versions of md2video show them as text.
6. **A video knows its file.** Its text is inside of the MP4, so one can always see what changed, and change it again.
7. **Made in the browser, also from the terminal.** The command starts the Chrome or Edge that is already there, without a window. So there is one way of drawing and not two, and nothing else to install.
8. **No costs.** No server, no paid AI, no account.

## Linked with the family

| From | What a film gets | How |
| --- | --- | --- |
| md2arch | Cloud architecture, workflows, sequences, database diagrams, ten styles | A block marked `md2arch`. It builds itself, and the camera follows the voice |
| md2slides | Any slide of any deck, with its theme | A block marked `md2slides`. Its blocks appear one after the other |
| Md2Magic | The film beside the documents, slides and diagrams of a repository | Later |

## Steps

- [x] **1. Proof.** One file becomes an MP4 with a voice.
- [x] **2. The app and the format**
  - [x] `version` in the file
  - [x] Messages with the number of the line, for people and for AI
  - [x] More than 20 animations, with a gallery
  - [x] Long films are written to the disk while they are made, where the browser can do that
  - [x] Versions: what changed in each scene, before and now, since a video, a commit in Git or another file
  - [x] The Markdown inside of every MP4, and a message when a video is older than its file
  - [x] An editor: a timeline with scenes, voice and music, dragging, undo, and the text in colours. All of it writes into the Markdown
  - [x] Menus in the text: click a word that has other choices, and see them with pictures. Lists have pages
  - [x] Music of your own, from the computer or from a link
  - [x] Pictures, videos and screen recordings of your own, as scenes and inside of slides
  - [x] `/` and `@` in an empty line show what can be added, with examples
  - [x] The slides of md2slides to choose from, and slides of your own deck
  - [x] The film plays while the voice is made, and there are fast voices
  - [x] A desk like in other video editors: media, library, text, elements, transitions and sound on the left, everything about the chosen scene on the right
  - [x] Zoom and pan, transitions, light and colours, and things on top, each as one line of the file
  - [x] A library to drag from: diagrams of md2arch, slides, databases, API calls, and the parts of a Markdown file that is there already
  - [x] A picture test for every animation, so that a change can't break other people's films
- [ ] **3. AI and the terminal**
  - [x] A guide for ChatGPT, Claude and others
  - [x] The npm package `@cybertechmind/md2magic-video`: open a file, check it, make the MP4 without a window, find an animation by its meaning
  - [x] An MCP server in the same package, for Claude Code and others
  - [x] First publication on npm. After that each new version is published by GitHub, without a password
  - [ ] Finding slides of md2slides and styles of md2arch by meaning from here too
- [ ] **4. People contribute**
  - [x] One folder for each animation, found by itself
  - [ ] A page for each contributor, as in md2slides
  - [ ] Themes: colours and letters as a small file
- [ ] **5. Around it**
  - [x] Landing page that plays real films
  - [x] A spoken tour on the landing page
  - [x] md2video in the app switcher and in Md2Magic
  - [ ] md2video in VS Code
  - [ ] More languages for the voice
  - [ ] Only the changed scenes are made again, for long films
  - [x] The subtitles as an `.srt` file, from the app, the terminal and an AI tool
  - [ ] Subtitles that know the exact moment of each word

## How a contributed animation gets in

It runs in other people's browsers, so a person reads all of its code before it is merged. It may only draw: no network, no storage, no changes to the page. A test looks for those, and another compares its pictures.
