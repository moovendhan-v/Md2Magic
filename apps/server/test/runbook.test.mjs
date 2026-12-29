import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { canvasOf } from "../../web/src/lib/canvas.ts";
import { dangersOf, fill, isSecret, isTyped, oddIn, textOf, typedIn, valuesIn } from "../../web/src/lib/command.ts";
import { machinesIn } from "../../web/src/lib/machine.ts";
import { alreadyDone, begin, clock, goTo, lasted, mark, parseRun, placeOf, reportOf, resultsOf, undo, withoutSecrets } from "../../web/src/lib/run.ts";
import { codeIn, commandsIn, runbookIn, runbookOf } from "../../web/src/lib/runbook.ts";

const open = (text) => canvasOf({ text, app: "docs", path: "page.md" });
const read = (path) => readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8");
const whole = (text) => runbookOf(open(`---\nrunbook: true\n---\n${text}`));
const titles = (book) => book.steps.map((s) => s.title);

test("runbook: which files and topics are one", () => {
  const body = "\n\n## Fix\n\n1. Restart it\n";
  assert.equal(runbookOf(open(`# Queue is full${body}`)), null);
  assert.equal(runbookOf(open(`---\napp: md2docs\nrunbook: true\n---\n# Queue is full${body}`)).title, "Queue is full");
  assert.equal(runbookOf(open(`---\nrunbook: false\n---\n# Queue is full${body}`)), null);
  assert.equal(runbookOf(open(`# Runbook: Queue is full${body}`)).title, "Queue is full");
  assert.equal(runbookOf(open(`# Runbooks and why we have them${body}`)), null);
  assert.ok(runbookOf(open(`# Queue\n\n<!-- runbook -->${body}`)));
  assert.equal(runbookOf(open(`# Queue\n\nWrite \`<!-- runbook -->\` or\n\n\`\`\`md\n<!-- runbook -->\n\`\`\`${body}`)), null, "an example of the mark is not the mark");

  const c = open("# Ops\n\n## About\n\n1. Not a step\n\n## Runbook: Disk is full\n\n1. Look\n2. Clean\n\n## Queue\n<!-- runbook -->\n- [ ] Look\n\n## Runbook\n\nWhat that is.");
  assert.equal(runbookOf(c), null);
  assert.deepEqual(c.topics.map((t) => runbookIn(c, t)).map((b) => b && [b.title, titles(b)]), [null, ["Disk is full", ["Look", "Clean"]], ["Queue", ["Look"]], null]);
  assert.deepEqual(whole("# Empty\n\nNothing yet.").steps, [], "it says so, and someone forgot the steps");
});

test("runbook: steps as people write them", () => {
  assert.deepEqual(titles(whole("# T\n\n## A\n\n- [ ] One\n- [x] Two\n  1. in two\n* [ ] Three\n\n## B\n\n1. Four\n1. Five\n   - [ ] in five")), ["One", "Two", "Three", "Four", "Five"].filter((t) => t));
  assert.deepEqual(titles(whole("# T\n\n## Step 1: Look\n\nText\n\n## Step 2 - Fix\n\nMore\n\n## Later\n\nText")), ["Look", "Fix"]);
  assert.deepEqual(titles(whole("# T\n\n## Fix\n\n### 1. Look\n\n1. a\n2. b\n\n### 2. Do\n\nx")), ["Look", "Do"], "a numbered heading is the step, not the list in it");
  assert.deepEqual(titles(whole("# T\n\n## Fix\n\n### Look\n\na\n\n### Do\n\nb")), ["Look", "Do"]);
  assert.deepEqual(titles(whole("# T\n\n## Signs\n\n### What you see\n\na\n\n## Fix\n\n1. Do it")), ["Do it"], "plain headings only count without anything better");
  assert.deepEqual(titles(whole("# T\n\n1. Look\n2. Do")), ["Look", "Do"], "without any topic");
  assert.deepEqual(titles(whole("# T\n\n## A\n\n```\n1. not this\n- [ ] nor this\n```\n\n<!--\n1. an old step\n-->\n\n1. This")), ["This"]);
});

test("runbook: everything between two steps belongs to the first, also if it is not indented", () => {
  const { steps, intro, others } = whole("# T\n\nRead me.\n\n## How it works\n\nLike that.\n\n## Fix\n\nBe careful.\n\n1. **Look at it.** Then run:\n\n```bash\nls <DIR>\n```\n\nMore text\n\n2. Next:\n   ```\n     two\n   ```\n\n### At last\n\nOnly at night.\n\n3. Do it\n\n### If nothing helps\n\nCall someone.\n\n## Who to call\n\nThe team");
  assert.deepEqual(steps.map((s) => [s.number, s.lead, s.body, s.before, s.under]), [
    [1, "Look at it", "Then run:\n\n```bash\nls <DIR>\n```\n\nMore text", "", ["Fix"]],
    [2, "Next:", "```\n  two\n```", "", ["Fix"]],
    [3, "Do it", "### If nothing helps\n\nCall someone.", "Only at night.", ["Fix", "At last"]],
  ]);
  assert.equal(intro, "Read me.\n\n## How it works\n\nLike that.\n\nBe careful.");
  assert.deepEqual(others, [{ id: "who-to-call", title: "Who to call", md: "The team" }]);
});

test("runbook: how to check a step, and where to go if it did not work", () => {
  const { steps } = whole("# T\n\n## A\n\n1. One\n\n   Expect: less than 90,\n   or nothing\n\n   If not: go to step 3\n2. Two\n   - **Expected:** `ok`\n   - **If not:** see [B](#b)\n   - If not, go to [C](#c-and-more)\n3. Three\n   Expect a few errors here\n\n## B\n\n1. Four\n   - If not: go to step 2\n2. Five\n   - If not: go to step 3\n3. Six\n   - If not: go to step 99\n   - If not: go to step 3\n\n## C and more\n\nText");
  assert.deepEqual(steps.map((s) => s.expect), [["less than 90, or nothing"], ["`ok`"], [], [], [], []]);
  assert.deepEqual(steps.map((s) => s.ifNot.map((n) => n.step ?? n.topic ?? null)), [[2], [3, "c-and-more"], [], [4], [5], [null, null]]);
  assert.equal(steps[1].body, "");
  assert.equal(steps[2].title, "Three Expect a few errors here");
  // The number of the same topic first, then the one counted through.
  assert.equal(whole("# T\n\n## A\n\n1. a\n2. b\n\n## B\n\n1. c\n   - If not: go to step 4\n2. d").steps[2].ifNot[0].step, 3);
});

test("runbook: names in a sentence stay, drawings are left on the page, and HTML is not a step", () => {
  const { steps } = whole("# T\n\n1. Restart <SERVICE> with `x <POD>`\n\n   ```md2arch\n   a -> b\n   ```\n\n   <b>bold</b>");
  assert.equal(steps[0].lead, "Restart `<SERVICE>` with `x <POD>`");
  assert.match(steps[0].body, /^\*There is a drawing here/);
  assert.doesNotMatch(steps[0].body, /a -> b/);
  assert.deepEqual(whole("# T\n\n1. Restart <SERVICE>\n   ```\n   x <POD>\n   ```").values.map((v) => v.key), ["SERVICE", "POD"]);
});

test("runbook: what is shown large", () => {
  const lead = (text) => { const [s] = whole(`# T\n\n1. ${text}`).steps; return [s.lead, s.body]; };
  assert.deepEqual(lead("**Clean up** the old logs."), ["**Clean up** the old logs.", ""]);
  assert.deepEqual(lead("**Clean up.** The logs go."), ["Clean up", "The logs go."]);
  assert.deepEqual(lead("**Clean up**: the logs go."), ["Clean up", "the logs go."]);
  const long = "It has been there for a long time, and nobody has looked at it since then, so be careful with what you do.";
  assert.deepEqual(lead(`Look at the queue. ${long}`), ["Look at the queue.", long]);
});

test("runbook: odd text does not stop it", () => {
  for (const odd of ["", "1.", "- [ ]", "1. ", "```", "1. a\n   ```", "<!--", `1. ${"a".repeat(50_000)}`, `1. ${"`".repeat(5000)}`, "1. a\n".repeat(3000), "- [ ] ".repeat(4000), `1. a\n${" ".repeat(20_000)}x`, "1. x\n- If not: [a](#%E0%A4%A)", "<!-- ".repeat(5000), "```\n".repeat(3001)]) {
    const started = performance.now();
    whole(`# T\n\n${odd}`);
    assert.ok(performance.now() - started < 1500, odd.slice(0, 20));
  }
});

const keys = (source, language = "bash") => valuesIn([{ source, language }]).map((v) => v.name);
test("commands: the values to ask for", () => {
  assert.deepEqual(keys("ssh <USER>@$HOST -p ${PORT} && kubectl logs <pod-name> -n $HOST"), ["<USER>", "$HOST", "${PORT}".replace(/[{}]/g, ""), "<pod-name>"]);
  assert.deepEqual(keys("cat <<EOF > a\nEOF\nsort <in >out\necho $HOME $1 $? $$ $(date) $lower ${X:-1} \\$ESC"), []);
  assert.deepEqual(keys("HOST=a; for POD in x; do read -r LINE; echo $HOST $POD $LINE $ZONE; done"), ["$ZONE"]);
  assert.deepEqual(keys(`awk '{print $TOTAL}' f # don't $X\npsql -c "where a = '$DB'"`), ["$DB"], "a shell leaves what is in single quotes");
  assert.deepEqual(keys("NAME READY\nweb <none> <unknown>", ""), []);
  assert.deepEqual(keys("List<String> a = <T>", "java"), []);
  assert.deepEqual(keys("host: <DB_HOST>\nx: $HOST", "yaml"), ["<DB_HOST>"]);
  assert.deepEqual(keys("<POD> $HOST", "text"), []);
  assert.deepEqual(valuesIn([{ source: "a $DB_HOST", language: "sh" }, { source: "b <db-host>", language: "sh" }]), [{ key: "DB_HOST", name: "<db-host>", optional: false }]);
});

test("commands: what is shown is what is copied", () => {
  const source = "psql -h <HOST> -c \"select '$DB'\" <HOST> <OTHER>";
  const values = valuesIn([{ source, language: "bash" }]);
  const bits = fill(source, "bash", values, { HOST: "$& <OTHER>", DB: "" });
  assert.equal(textOf(bits), "psql -h $& <OTHER> -c \"select '$DB'\" $& <OTHER> <OTHER>", "a value is put in once, as it is");
  assert.deepEqual(bits.filter((b) => b.value).map((b) => [b.value.key, b.filled]), [["HOST", true], ["DB", false], ["HOST", true], ["OTHER", false]]);
  assert.equal(textOf(fill("a <X>", "bash", [], { X: "1" })), "a <X>");
  assert.deepEqual(typedIn("$ ls -l \\\n  /tmp\ntotal 0\n$ pwd\n/tmp\n"), { command: "ls -l \\\n  /tmp\npwd", output: "total 0\n/tmp" });
  for (const command of ["systemctl restart nginx", "ls -l", "./run now", "SELECT 1"]) assert.ok(isTyped(command), command);
  for (const words of ["idle in transaction", "FATAL: sorry, too many clients", "max_connections", "--force"]) assert.ok(!isTyped(words), words);
  assert.deepEqual(typedIn("ls\n$ x\n"), { command: "ls\n$ x", output: "" });
});

test("commands: values to look at twice, and secrets", () => {
  for (const good of ["", "db-1.example.com", "10.0.0.1:5432", "arn:aws:iam::1:role/x", "a_b@c", "50%"]) assert.equal(oddIn(good), "", good);
  for (const odd of ["a b", "a;rm", "$(x)", "a'b", "-rf", "é", "a\u202eb", "*", "a|b"]) assert.notEqual(oddIn(odd), "", odd);
  for (const name of ["API_TOKEN", "DB_PASSWORD", "CLIENT_SECRET", "AWS_ACCESS_KEY_ID", "PGPASSWORD"]) assert.ok(isSecret(name), name);
  assert.ok(isSecret("URL", `postgres://${["me", randomUUID()].join(":")}@host/db`));
  assert.ok(isSecret("X", `${"gh"}p_${randomUUID()}`));
  assert.ok(!isSecret("URL", "https://example.com:8080/a@b"));
  assert.ok(!isSecret("HOST", "db"));
});

test("commands: which can break something", () => {
  for (const bad of ["rm -rf /tmp/x", "sudo rm -r x", "rm --recursive x", "kubectl exec p -- rm -fr /data", "kubectl delete pod x", "psql -c 'DROP TABLE a'", "terraform destroy", "git push --force", "aws ec2 terminate-instances", "kill -9 1", "dd if=a of=/dev/sda", "kubectl scale d/x --replicas=0", "redis-cli FLUSHALL"]) assert.ok(dangersOf(bad, "bash").length, bad);
  assert.ok(dangersOf("SELECT pg_terminate_backend(1)", "sql").length);
  assert.ok(dangersOf("DELETE FROM a", "sql").length);
  for (const fine of ["ls -rf", "rm a.txt", "kubectl get pods", "# rm -rf /\nls", "echo form -r", "kubectl scale d/x --replicas=05"]) assert.deepEqual(dangersOf(fine, "bash"), [], fine);
  assert.deepEqual(dangersOf("-- drop table a\nselect 1", "sql"), []);
  assert.deepEqual(dangersOf("delete: true", "yaml"), []);
  assert.match(dangersOf("ls \u202e x", "")[0], /can't be seen/);
});

const BOOK = whole("# Queue\n\n1. Look at <SERVICE>\n   ```\n   x <SERVICE> $API_TOKEN\n   ```\n2. Fix\n3. Check");
/** Stands for a secret, and is another one each time. */
const CANARY = randomUUID();
const T0 = Date.UTC(2026, 11, 26, 21, 58, 0);
test("run: from step to step, with a slip taken back", () => {
  let run = begin(BOOK, T0, {});
  run = goTo(mark(run, BOOK, "failed", T0 + 62_000), BOOK, 2, T0 + 62_000);
  assert.equal(placeOf(run, BOOK), 2);
  run = mark(run, BOOK, "done", T0 + 70_000);
  assert.deepEqual(run.log.map((e) => [e.number, e.result, e.took]), [[1, "failed", 62_000], [3, "done", 8000]]);
  const back = undo(run);
  assert.deepEqual([placeOf(back, BOOK), back.since, back.log.length], [2, T0 + 62_000, 1]);
  assert.equal(resultsOf(run).get(BOOK.steps[1].id), undefined);
  assert.equal(placeOf({ ...run, step: "gone" }, BOOK), 0, "the file changed");
  assert.equal(undo(begin(BOOK, T0, {})).log.length, 0);
});

test("run: what is kept has no secrets, and what is broken is not read", () => {
  const run = { ...begin(BOOK, T0, { SERVICE: "shop", API_TOKEN: CANARY, URL: `https://${["a", CANARY].join(":")}@c` }), notes: { x: { title: "Look", number: 1, at: T0, text: `used ${CANARY} here` } } };
  const kept = JSON.stringify(withoutSecrets(run));
  assert.ok(!kept.includes(CANARY));
  assert.deepEqual(parseRun(kept).values, { SERVICE: "shop" });
  assert.equal(parseRun(kept).notes.x.text, "used [hidden] here");
  for (const broken of [null, "", "{", "[]", "1", '{"v":2}', JSON.stringify({ ...run, log: [{}] }), JSON.stringify({ ...run, notes: { a: 1 } }), JSON.stringify({ ...run, started: "x" }), JSON.stringify({ ...run, log: null })]) assert.equal(parseRun(broken), null, String(broken));
});

test("run: the timeline says what happened, and invents nothing", () => {
  let run = begin(BOOK, T0, { SERVICE: "shop", API_TOKEN: CANARY });
  run = goTo(mark(run, BOOK, "failed", T0 + 62_000), BOOK, 2, T0 + 62_000);
  run.notes[BOOK.steps[0].id] = { title: BOOK.steps[0].title, number: 1, at: T0 + 50_000, text: `503, with ${CANARY}\n# not a heading` };
  run = { ...mark(run, BOOK, "done", T0 + 240_000), ended: T0 + 240_000 };
  const report = reportOf(run, BOOK, { source: "acme/ops/queue.md", now: T0 + 999_000, ahead: 60 });
  assert.equal(report, `# Incident: Queue

- **Started:** 2026-12-26 22:58:00 (UTC+01:00)
- **Ended:** 23:02:00
- **Total time:** 4 min
- **Runbook:** acme/ops/queue.md
- **Values:** \`<SERVICE>\` is \`shop\`
- **Left out, because they may be secret:** \`$API_TOKEN\`

## What happened

_To fill in: what people noticed, and who was affected._

## Timeline

- **22:58:00** Started
- **22:59:02** Step 1, Look at \\<SERVICE>: **did not work** after 1 min 2 s
  > 503, with [hidden]
  > # not a heading
- **23:02:00** Step 3, Check: **done** after 2 min 58 s
- **23:02:00** Ended

### Steps without a result

- Step 2, Fix

## Cause

_To fill in: why it happened, and how you know._

## What we change

_To fill in: what, who and by when. Also what was wrong or missing in the runbook._
`);
  const later = reportOf({ ...begin(BOOK, T0, {}), notes: { a: { title: "Fix", number: 2, at: T0 + 7_500_000, text: "slow" } } }, BOOK, { now: T0 + 7_600_000, ahead: -330 });
  assert.match(later, /not yet, as of 18:34:40/);
  assert.match(later, /UTC-05:30/);
  assert.match(later, /Step 2, Fix: note\n {2}> slow/);
  assert.deepEqual([clock(425_000), clock(4_025_000), lasted(42_000), lasted(4_020_000), lasted(7_200_000)], ["7:05", "1:07:05", "42 s", "1 h 7 min", "2 h"]);
});

test("runbook: the example and what AI tools are told", () => {
  const book = runbookOf(open(read("examples/runbook-postgres-connections.md")));
  assert.equal(book.steps.length, 9);
  assert.deepEqual(book.steps.map((s) => s.number), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.ok(book.steps.every((s) => s.expect.length), "each step says how to check it");
  assert.deepEqual(book.steps.map((s) => s.ifNot[0]?.step ?? s.ifNot[0]?.topic ?? null), [null, "when-it-is-not-this", null, 4, 5, 6, null, 2, null]);
  assert.deepEqual(book.steps.map((s) => codeIn(s.body).some((c) => dangersOf(c.source, c.language).length)), [false, false, false, false, true, false, false, false, false]);
  assert.ok(book.steps.slice(0, 8).every((s) => commandsIn(s).some((c) => !c.inline)));
  const told = /^````md\n(---\nrunbook: true[\s\S]*?)^````$/m.exec(read("apps/web/public/llms-full.txt"))[1];
  const taught = runbookOf(open(told));
  assert.ok(taught.steps.length >= 2 && taught.values.length && taught.steps.some((s) => s.ifNot.some((n) => n.step !== undefined)));
});

test("machines: the names that count", () => {
  for (const [said, is] of [["Mac", "mac-arm mac-intel"], ["a Mac with Apple Silicon", "mac-arm"], ["MacBook (M1)", "mac-arm"], ["M1/M2/M3", "mac-arm"], ["Intel Mac", "mac-intel"], ["a Mac with an Intel processor", "mac-intel"], ["**macOS** and Linux", "mac-arm mac-intel linux"], ["Windows 11", "windows"], ["any machine", "mac-arm mac-intel windows linux"], ["the server", ""], ["Windows Server", ""], ["apple", ""], ["machine", ""], ["", ""]]) assert.equal((machinesIn(said) ?? []).join(" "), is, said);
});

test("machines: a runbook only shows what is for one of them", () => {
  const text = "# T\n\n1. **Install it.**\n\n   On a Mac with Apple Silicon:\n\n   ```sh\n   arm\n   # On Windows:\n   ```\n\n   On a Mac with Intel:\n\n   ```sh\n   intel\n   ```\n\n   - On Windows:\n     ```powershell\n     win <NAME>\n     ```\n   - Linux: use `apt install`\n\n   - Check: `it --version`\n   - Expect: a number\n2. Open a new terminal\n   - Only on: Windows\n3. On the server: restart it\n   - If not: go to step 2\n   - If not: go to step 1\n\n## On Linux\n\n1. Enable it\n";
  const c = open(`---\nrunbook: true\n---\n${text}`);
  const on = (m) => runbookOf(c, m);
  assert.deepEqual(["mac-arm", "mac-intel", "windows", "linux"].map((m) => codeIn(on(m).steps[0].body).map((x) => x.source.trim())), [["arm\n# On Windows:"], ["intel"], ["win <NAME>"], ["apt install"]]);
  assert.deepEqual(["mac-arm", "windows", "linux"].map((m) => titles(on(m))), [["Install it", "On the server: restart it"], ["Install it", "Open a new terminal", "On the server: restart it"], ["Install it", "On the server: restart it", "Enable it"]]);
  assert.deepEqual(["mac-arm", "windows"].map((m) => on(m).values.length), [0, 1], "it only asks for what it needs");
  assert.deepEqual(on("mac-arm").steps[0].check, ["it --version"]);
  assert.deepEqual(on("mac-arm").steps[0].expect, ["a number"], "what is for all comes after the parts");
  assert.deepEqual(["mac-arm", "windows"].map((m) => on(m).steps.find((s) => s.number === 3).ifNot.map((n) => n.step)), [[undefined, 0], [1, 0]], "a step that is not for this machine is no place to go");
  assert.equal(on().steps.length, 4, "without a machine, all of it is there");
  assert.deepEqual(whole("# T\n\n1. Look at the server: it is up\n   - Check: the logs").machines, []);

  const real = open(read("examples/set-up-a-project.md"));
  assert.deepEqual(["mac-arm", "mac-intel", "windows", "linux"].map((m) => runbookOf(real, m).steps.length), [6, 6, 7, 6]);
  assert.match(codeIn(runbookOf(real, "mac-arm").steps[0].body)[0].source, /opt\/homebrew/);
  assert.match(codeIn(runbookOf(real, "mac-intel").steps[0].body)[0].source, /usr\/local/);
});

test("machines: steps that were done already, and the report", () => {
  const book = runbookOf(open("---\nrunbook: true\n---\n# T\n\n1. a\n   - Only on: Mac\n2. b\n3. c"), "mac-intel");
  const run = alreadyDone(begin(book, 0, {}, "mac-intel"), book, [book.steps[0].id], 1000);
  assert.equal(placeOf(run, book), 1);
  assert.deepEqual(parseRun(JSON.stringify(run)), { ...run, ended: undefined });
  const report = reportOf(run, book, { now: 2000, ahead: 0 });
  assert.match(report, /- \*\*Machine:\*\* Mac\n/);
  assert.match(report, /Step 1, a: \*\*done\*\*[^\n]*\n  > It was there already\./);
});
