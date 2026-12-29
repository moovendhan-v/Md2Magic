# Runbooks

It is 3 in the morning, the alert is on, and the runbook is a wall of text. **Run it** shows one step at a time, in large text, with a button that copies its command, and writes down what you did and when.

Two examples to open: [set up a computer for a project](https://md2magic.cybertechmind.com/view?example=set-up-a-project), on a Mac, Windows or Linux, and [Postgres is out of connections](https://md2magic.cybertechmind.com/view?example=runbook-postgres-connections).

## Make a file a runbook

Most runbooks need one line. Add `runbook: true` at the top:

```md
---
runbook: true
---
# The queue is full

## Fix it

1. **See how many wait.**

   Expect: a queue with many messages

2. **Restart the workers.**
```

| Write | What is a runbook |
| --- | --- |
| `runbook: true` between the `---` lines at the top | The whole file |
| `# Runbook: The queue is full` as the title | The whole file |
| `<!-- runbook -->` on a line of its own below a `##` heading | That topic |
| `## Runbook: The queue is full` | That topic |

In a file with several short runbooks, mark the topics. Each gets its own **Run it**.

## What the steps are

A topic uses the first of these that it has:

1. Headings with a number, such as `### 1. Look` or `### Step 2: Restart`.
2. Tasks, `- [ ] Look`.
3. A list with numbers, `1. Look`.
4. The topic itself, if it has a number: `## Step 1: Look`.

If no topic of the runbook has any of these, all headings below its topics are steps.

Everything up to the next step belongs to a step: text, code, pictures, links and lists. Topics without steps are not lost. What comes before the first step is shown at the start, and the rest is in the list of steps, under **To read**. Diagrams and slides stay on the page.

The first sentence of a step, or a sentence in bold at its beginning, is shown large.

## Say how to check it

Both lines are optional. They can be in a list or stand alone, with an empty line around them.

```md
2. **Restart the workers.**

   - Expect: `consumers` is no longer 0
   - If not: go to step 5
```

- `Expect:` says how someone sees that the step worked.
- `If not:` is shown when they press **Did not work**. With `go to step 5`, or a link to a topic such as `[Who to call](#who-to-call)`, there is a button that goes there. The number is the one in the same topic. If the topic has no such step, steps are counted through the whole runbook.

## A step for one machine only
<!-- covers: apps/web/src/lib/machine.ts -->

A Mac with Apple Silicon needs another command than one with Intel, and Windows another one again. Write all of them. Whoever opens the runbook chooses their computer, and only sees what is for it.

````md
2. **Install Node.js.**

   - Check: `node --version`

   On a Mac:

   ```sh
   brew install node
   ```

   On Windows:

   ```powershell
   winget install --id OpenJS.NodeJS.LTS -e
   ```

   - Expect: `node --version` shows `v20` or later
````

| Write | It is for that machine |
| --- | --- |
| `On Windows:` on a line of its own | What is below it, up to the next such line, or a line such as `- Expect:` |
| `- On Linux: use apt` | That line |
| `- Only on: Windows` in a step | The whole step |
| `## On Windows` as a heading | Everything below the heading |

The names are `Mac with Apple Silicon`, `Mac with Intel`, `Mac` for both, `Windows` and `Linux`. `On Mac and Linux:` works too, and `On any machine:` is for all again. Other names, as in `On the server:`, are ordinary text.

On the start page, your own computer is chosen already where the browser says what it is. You can change it at any time in the list of steps.

`- Check:` with a command says whether there is anything left to do. If the command works, the step is not needed.

## Values in commands

| In a command | What happens |
| --- | --- |
| `<DB_HOST>`, `<pod-name>` | You are asked for it, at the start or when a step needs it |
| `$HOST`, `${HOST}` | The same. Left empty, it stays, and your shell fills it in |

A value is typed once and goes into every command. The command on the screen is exactly what is copied. The website never runs anything, and does not add quotes. If a value has a space or a character that a shell reads in its own way, the page says so.

`$HOME`, `$PATH`, variables that the commands set themselves, and what is in single quotes are left alone.

**Secrets.** A value is hidden if its name has `TOKEN`, `PASSWORD`, `SECRET`, `KEY` or similar in it, or if it looks like one, such as an address with a password. It is not kept after a reload and not written into the timeline. If you type it into a note, it is taken out there too. It is in your clipboard after you copy the command.

**Careful.** Commands that delete, force or end something have a mark that says so in plain words. It does not stop you. A command without a mark can still be dangerous: the list only knows common ones, such as `rm -rf`, `DROP TABLE`, `delete`, `terminate` and `--force`.

## Run it on your computer
<!-- covers: packages/mcp/src/run.ts, apps/web/src/run/main.tsx -->

On the website you copy commands. With one line in a terminal, the same page gets a **Run** button for each of them:

```sh
npx -y @cybertechmind/md2magic run README.md
```

It works with any Markdown file that has steps, also without `runbook: true`. You need [Node.js](https://nodejs.org) 20 or later.

- **Start** first runs each `Check:` command, and ticks the steps that are done already.
- **Run** runs the command as it stands on the page, and shows its output with a tick or a cross. Nothing runs before you press a button, and a command with a **Careful** mark needs a second press.
- A command begins in the folder, and with the variables, that the one before it left. A block with several lines stops at the first line that fails.
- If a command asks something, such as your password, answer in the terminal.
- A program that goes on, such as `npm run dev`, runs until you press **Stop**, or `Ctrl C` in the terminal.
- On Windows, commands run in PowerShell, also those of a block marked `sh`. Blocks marked `cmd` run in the command prompt.

The page is only on your computer, at an address with a key that other pages and programs don't know. Read the commands of a file that you got from someone else before you run them, as you would in a terminal.

## Run it
<!-- covers: apps/web/src/components/runbook.tsx, apps/web/src/lib/runbook.ts, apps/web/src/lib/command.ts, apps/web/src/lib/run.ts -->

Press **Run it** on the page of the file. It works in a public link, after a login, and in VS Code. A video of the tour leaves it out.

| Key | Does |
| --- | --- |
| `D`, `X`, `S` | Done, did not work, skip |
| `U` | Take the last answer back |
| `C` | Copy the command. Press it again for the next one |
| `R` | Run the command, with `md2magic run` |
| `N` | Write a note. `Esc` leaves the field |
| `←`, `→` | Look at the step before or after |
| `L` | The list of steps, on a small screen |
| `T` | The timeline |
| `Esc` | Close. What you did is kept |

- **After a reload** the page offers **Go on** and **Start again**. Your progress, notes and values are kept in this browser only, and are sent nowhere. Others can't see them, and another computer does not have them. In a private window they may be gone when you close it, and the page says so if the browser refuses to keep them.
- **Without a network** an open runbook goes on working. Don't reload the page then.

## The timeline at the end

After the last step, or at any time with **Timeline**, you get the incident as Markdown, to copy or to download: when it started and ended, each step with its time, its result and your notes, and the steps that have no result. The headings *What happened*, *Cause* and *What we change* are there for you to fill in. Nothing is made up.

Times are in the time zone of your computer, which is named beside the start.
