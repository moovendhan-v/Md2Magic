/**
 * The commands of a runbook: which values they need, how they read with those filled in, and which of them can break
 * something. Nothing here runs a command. It is only text that someone copies.
 */

/** Languages that a terminal or a database takes. A block without a language counts too. */
const TYPED = /^(|sh|bash|zsh|fish|ksh|shell|console|terminal|shell-session|shellsession|powershell|pwsh|ps1?|cmd|bat|batch|sql|psql|pgsql|postgres|postgresql|mysql|plsql|tsql|redis|mongo|mongosh|cql|promql)$/;
/** Of these, the ones in which `$HOST` is a variable, as in sh. */
const SHELL = /^(|sh|bash|zsh|ksh|shell|console|terminal|shell-session|shellsession)$/;
/** What `md2magic run` can run on a computer: no SQL, and nothing that is only shown. */
export const isRunnable = (language: string) => /^(|sh|bash|zsh|shell|console|terminal|shell-session|shellsession|powershell|pwsh|ps1?|cmd|bat|batch)$/.test(language.toLowerCase());
/** What a command answered, or a log. It is shown as it is. */
const OUTPUT = /^(text|txt|plain|plaintext|output|log|logs|diff)$/;
/** `<NAME>` is a tag or a type here. */
const MARKUP = /^(html|xml|svg|jsx|tsx|vue|svelte|astro|php|md|markdown|mdx|java|kotlin|scala|swift|cs|csharp|c|cpp|h|hpp|rust|rs|ts|typescript|go|dart)$/;
export const isCommand = (language: string) => TYPED.test(language.toLowerCase());

/** Code in a sentence that someone would type, unlike `idle in transaction`. It only decides whether it has a button to copy it. */
export const isTyped = (code: string) => /^\S+\s+\S/.test(code) && (/(?:^|\s)[-\/.~$]|[=<|\/]/.test(code) || /^(sudo|systemctl|service|kubectl|helm|docker|podman|git|npm|npx|yarn|pnpm|make|psql|mysql|redis-cli|ssh|curl|aws|gcloud|az|terraform|journalctl|kill|tail|cat|grep|SELECT|SHOW|ALTER|SET|VACUUM|ANALYZE|CREATE|DROP|TRUNCATE|DELETE|UPDATE|INSERT)\s/.test(code));

/** The shell has these already, or a program such as awk. */
const OWN = new Set("HOME PATH USER LOGNAME PWD OLDPWD SHELL HOSTNAME RANDOM SECONDS LINENO EDITOR TMPDIR LANG TERM IFS UID EUID PPID NF NR FS OFS REPLY OPTARG OPTIND KUBECONFIG".split(" "));
/** A program prints these: `kubectl get` shows <none>. */
const PRINTED = /^(none|nil|null|unknown|pending|unset|invalid|defunct|eof|br|hr|p|b|i|a|div|span|img|pre|code|details|summary|table|tr|td|th|ul|ol|li|kbd|sub|sup|em|strong)$/i;

export interface Value {
  /** The same for `<DB_HOST>`, `<db-host>` and `$DB_HOST`. */
  key: string;
  /** As it stands in the command. */
  name: string;
  /** `$HOST`: left empty, the shell fills it in. */
  optional: boolean;
}
interface Place extends Value { from: number; to: number }
const keyOf = (name: string) => name.toUpperCase().replace(/[\s.-]+/g, "_");

/** Which characters stand in single quotes or in a comment, where a shell leaves `$HOST` as it is. */
function untouched(source: string) {
  const out = new Uint8Array(source.length);
  let quote = "";
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (quote === "'") {
      out[i] = 1;
      if (c === "'") quote = "";
    } else if (c === "\\") i++;
    else if (c === '"') quote = quote ? "" : '"';
    else if (c === "'" && !quote) quote = "'";
    else if (c === "#" && !quote && /^$|\s/.test(source[i - 1] ?? "")) while (i < source.length && source[i] !== "\n") out[i++] = 1;
  }
  return out;
}

function places(source: string, language: string): Place[] {
  const lang = language.toLowerCase();
  if (OUTPUT.test(lang)) return [];
  const found: Place[] = [];
  if (!MARKUP.test(lang)) {
    // Not `<<EOF>`, not `List<String>`, and not `sort <in >out`.
    for (const m of source.matchAll(/(?<!<)<([A-Za-z][\w.-]*(?: [\w.-]+){0,3})>/g)) {
      const loud = /^[A-Z][A-Z\d_. -]*$/.test(m[1]);
      if (PRINTED.test(m[1]) || (!loud && (!TYPED.test(lang) || /\w/.test(source[m.index - 1] ?? "")))) continue;
      found.push({ key: keyOf(m[1]), name: m[0], optional: false, from: m.index, to: m.index + m[0].length });
    }
  }
  if (SHELL.test(lang)) {
    const still = untouched(source);
    for (const m of source.matchAll(/(?<![\\$])\$(?:\{([A-Z][A-Z\d_]*)\}|([A-Z][A-Z\d_]*)(?![a-z\w]))/g)) {
      const name = m[1] ?? m[2];
      if (!OWN.has(name) && !still[m.index]) found.push({ key: keyOf(name), name: `$${name}`, optional: true, from: m.index, to: m.index + m[0].length });
    }
  }
  return found.sort((a, b) => a.from - b.from);
}

/** What the commands set themselves: `HOST=…`, `read HOST` and `for HOST in`. */
const setIn = (source: string) => [...source.matchAll(/(?:^|[\s;(&|])([A-Z][A-Z\d_]*)=|\bfor\s+([A-Z][A-Z\d_]*)\s+in\b|\bread\s+(?:-\w+\s+)*([A-Z][A-Z\d_]*)/gm)].map((m) => m[1] ?? m[2] ?? m[3]);

/** The values that these commands need, each once, in the order they come. */
export function valuesIn(commands: { source: string; language: string }[]): Value[] {
  const own = new Set(commands.filter((c) => SHELL.test(c.language.toLowerCase())).flatMap((c) => setIn(c.source)));
  const all = new Map<string, Value>();
  for (const c of commands) {
    for (const { key, name, optional } of places(c.source, c.language)) {
      if (optional && own.has(name.slice(1))) continue;
      const known = all.get(key);
      if (!known || (known.optional && !optional)) all.set(key, { key, name, optional });
    }
  }
  return [...all.values()];
}

export interface Bit {
  text: string;
  /** The value that stands here, or is missing here. */
  value?: Value;
  filled?: boolean;
}
/** The command in bits, with what was typed in its places. All bits together are exactly what is copied. */
export function fill(source: string, language: string, values: Value[], typed: Record<string, string>): Bit[] {
  const out: Bit[] = [];
  let at = 0;
  for (const p of places(source, language)) {
    const value = values.find((v) => v.key === p.key);
    if (!value || p.from < at) continue;
    if (p.from > at) out.push({ text: source.slice(at, p.from) });
    const mine = typed[p.key] ?? "";
    out.push({ text: mine || source.slice(p.from, p.to), value, filled: !!mine });
    at = p.to;
  }
  if (at < source.length) out.push({ text: source.slice(at) });
  return out;
}
export const textOf = (bits: Bit[]) => bits.map((b) => b.text).join("");

/** A value that is masked, never stored and never written into a report: by its name, or because it looks like one. */
export const isSecret = (key: string, value = "") =>
  /TOKEN|PASS|PWD|SECRET|KEY|CREDENTIAL|PRIVATE/i.test(key) || /:\/\/[^/\s@:]*:[^/\s@]+@|^(gh[pousr]_|github_pat_|sk-|xox[a-z]-|AKIA|eyJ)|\b(password|pwd|secret|token)=/i.test(value);

/** What to look at before a command with this value is used. */
export function oddIn(value: string): string {
  if (!value) return "";
  if (/[^\x20-\x7e]/.test(value)) return "has a character that is not on a usual keyboard";
  if (value.startsWith("-")) return "begins with -, so a command may take it for an option";
  if (/\s/.test(value)) return "has a space, so a command may take it for two values";
  const [odd] = /["'`$\\;&|<>(){}[\]*?!#~]/.exec(value) ?? [];
  return odd ? `has the character ${odd}, which means something to a shell` : "";
}

const DANGERS: [RegExp, string][] = [
  [/\brm\s+(?:-\S+\s+)*-(?:-recursive|-force|[a-z]*[rf])/i, "It deletes files. They can't be brought back."],
  [/\bdrop\s+(?:table|database|schema|index|view|user|role|column|keyspace|collection)\b|\bdropdb\b|\.drop(?:Database)?\(/i, "It deletes a part of the database, with everything in it."],
  [/\btruncate\b/i, "It empties a table or a file."],
  [/\bdelete\s+from\b|\bdelete(?:Many|One)\(/i, "It deletes rows from the database."],
  [/\bflush(?:all|db)\b/i, "It empties the database."],
  [/\bmkfs\b|\bdd\b[^\n]*\bof=|>\s*\/dev\/(?:sd|nvme|disk|xvd)/i, "It writes over a disk."],
  [/terminate/i, "It ends something that is running. Others may still use it."],
  [/\b(?:destroy|purge|prune|wipe|delete|uninstall)\b/i, "It deletes something. Check the name first."],
  [/\b(?:shutdown|reboot|poweroff|halt)\b/i, "It turns a machine off, or starts it again."],
  [/\bgit\s+(?:reset\s+--hard|clean\s+-\w*f)/i, "It throws away changes that are not committed."],
  [/\bgit\s+push\b[^\n]*(?:--force|\s-f\b)/i, "It replaces what others have pushed."],
  [/\bkill(?:all)?\s+(?:-9|-s\s*(?:SIG)?KILL|-(?:SIG)?KILL)\b|\bpkill\b/i, "It ends a program at once, without time to save."],
  [/(?:^|\s)--(?:force|no-preserve-root|yes-i-really-mean-it)\b/i, "It skips a safety check."],
  [/--replicas[= ]0\b/, "It stops every copy."],
];
/** What a command could break, in plain words. It is a mark, not a guarantee: commands without one can be dangerous too. */
export function dangersOf(source: string, language = ""): string[] {
  if (!isCommand(language)) return [];
  // Comments don't do anything. In a shell, what follows ` -- ` does.
  const said = source.replace(/sql$|^postgres/i.test(language) ? /--.*$/gm : /(^|\s)#.*$/gm, "$1");
  const found = DANGERS.filter(([test]) => test.test(said)).map(([, why]) => why);
  // `DROP TABLE` and "delete" would say the same twice.
  const out = found.filter((w) => found.length === 1 || !w.startsWith("It deletes something"));
  // Someone could hide a part of a command from the reader, but not from the terminal.
  if (/[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/.test(source)) out.unshift("It has characters that can't be seen. Don't use it before you know why.");
  return out;
}

/** A block written as in a terminal, with `$ ` before each command: only what someone types is copied. */
export function typedIn(source: string): { command: string; output: string } {
  const lines = source.replace(/\n$/, "").split("\n");
  if (!/^\s*\$ /.test(lines.find((l) => l.trim()) ?? "")) return { command: lines.join("\n"), output: "" };
  const command: string[] = [];
  const output: string[] = [];
  let more = false;
  for (const l of lines) {
    const own = /^\s*\$ (.*)$/.exec(l);
    if (own || more) command.push(own ? own[1] : l);
    else output.push(l);
    more = (!!own || more) && l.endsWith("\\");
  }
  return { command: command.join("\n"), output: output.join("\n").trim() };
}
