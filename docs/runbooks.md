# Runbooks

It is 3 in the morning, the alert is on, and the runbook is a wall of text. **Run it** shows one step at a time, in large text, with a button that copies its command, and writes down what you did and when.

[Open an example: Postgres is out of connections](https://md2magic.cybertechmind.com/view?example=runbook-postgres-connections)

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

## Values in commands

| In a command | What happens |
| --- | --- |
| `<DB_HOST>`, `<pod-name>` | You are asked for it, at the start or when a step needs it |
| `$HOST`, `${HOST}` | The same. Left empty, it stays, and your shell fills it in |

A value is typed once and goes into every command. The command on the screen is exactly what is copied. Md2Magic never runs anything, and does not add quotes. If a value has a space or a character that a shell reads in its own way, the page says so.

`$HOME`, `$PATH`, variables that the commands set themselves, and what is in single quotes are left alone.

**Secrets.** A value is hidden if its name has `TOKEN`, `PASSWORD`, `SECRET`, `KEY` or similar in it, or if it looks like one, such as an address with a password. It is not kept after a reload and not written into the timeline. If you type it into a note, it is taken out there too. It is in your clipboard after you copy the command.

**Careful.** Commands that delete, force or end something have a mark that says so in plain words. It does not stop you. A command without a mark can still be dangerous: the list only knows common ones, such as `rm -rf`, `DROP TABLE`, `delete`, `terminate` and `--force`.

## Run it
<!-- covers: apps/web/src/components/runbook.tsx, apps/web/src/lib/runbook.ts, apps/web/src/lib/command.ts, apps/web/src/lib/run.ts -->

Press **Run it** on the page of the file. It works in a public link, after a login, and in VS Code. A video of the tour leaves it out.

| Key | Does |
| --- | --- |
| `D`, `X`, `S` | Done, did not work, skip |
| `U` | Take the last answer back |
| `C` | Copy the command. Press it again for the next one |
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
