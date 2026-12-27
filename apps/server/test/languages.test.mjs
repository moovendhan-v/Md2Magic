import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { canvasOf, remarks } from "../../web/src/lib/canvas.ts";
import { bestVoice, silence } from "../../web/src/lib/device-voice.ts";
import { codeOf, inLanguage, isEnglish, languagesIn, lettersIn, mainOf, ownName, suggested, translationOf } from "../../web/src/lib/languages.ts";
import { fromAddress, viewUrl } from "../../web/src/lib/on-github.ts";
import { briefly, pieces, spoken } from "../../web/src/lib/tour.ts";

const front = (lines) => `---\napp: md2docs\n${lines}\n---\n# A page\n`;

test("a file says which languages it has", () => {
  assert.deepEqual(languagesIn(front("language: en\nlanguages: ta, hi, de")), { own: "en", others: ["ta", "hi", "de"] });
  assert.deepEqual(languagesIn(front('languages: [ta, "pt-BR"] # from our team')).others, ["ta", "pt-BR"]);
  assert.deepEqual(languagesIn(front("languages:\n  - ta\n  - 'zh-Hant' # Taiwan\nauthor: Ada")).others, ["ta", "zh-Hant"]);
  assert.deepEqual(languagesIn(front("languages: ta, en, TA, ../x, english, d, de/x, de")).others, ["ta", "de"], "no doubles, not its own, and only codes");
  assert.deepEqual(languagesIn(front("language: ta\nlanguages: en")), { own: "ta", others: ["en"] });
  assert.deepEqual(languagesIn("# A page\n\nlanguages: ta"), { own: undefined, others: [] }, "only at the top");
  assert.equal(languagesIn(front(`languages: ${Array.from({ length: 60 }, (_, i) => `a${String.fromCharCode(97 + (i % 26))}${i > 25 ? "x" : ""}`).join(",")}`)).others.length, 30);
});
test("a translation is beside its main file", () => {
  assert.equal(translationOf("docs/page.md", "ta"), "docs/page.ta.md");
  assert.equal(translationOf("a.b.markdown", "pt-BR"), "a.b.pt-BR.markdown");
  assert.equal(translationOf("shop.arch", "ta"), undefined);
  assert.equal(mainOf("docs/page.ta.md", "ta"), "docs/page.md");
  assert.equal(mainOf("docs/page.pt-BR.md", "pt-br"), "docs/page.md");
  assert.equal(mainOf("docs/tour.ts.md", undefined), undefined, "the name alone says nothing");
  assert.equal(mainOf("docs/page.md", "ta"), undefined);
  assert.equal(mainOf("docs/.ta.md", "ta"), undefined);
});
test("languages have their own names and directions", () => {
  assert.equal(ownName("de"), "Deutsch");
  assert.equal(ownName("es"), "Español");
  assert.equal(ownName("ta"), "தமிழ்");
  assert.deepEqual(inLanguage("ar"), { lang: "ar", dir: "rtl" });
  assert.deepEqual(inLanguage("ur-PK"), { lang: "ur-PK", dir: "rtl" });
  assert.deepEqual(inLanguage("ta"), { lang: "ta", dir: "ltr" });
  assert.deepEqual(inLanguage(undefined), {});
  assert.ok(isEnglish("en-GB") && !isEnglish("de"));
});
test("another language is only suggested to who may not read this one", () => {
  assert.equal(suggested(["ta-IN", "en"], "en", ["en", "ta"]), "ta");
  assert.equal(suggested(["en-US", "ta"], "en", ["en", "ta"]), undefined);
  assert.equal(suggested(["fr", "de"], "en", ["en", "ta"]), undefined);
  assert.equal(suggested(["pt-PT"], "en", ["en", "pt-BR", "pt-PT"]), "pt-PT");
});
test("the language is in the address", () => {
  const at = { repo: "ada/notes", file: "docs/a.md", ref: "HEAD", lang: "pt-BR" };
  assert.match(viewUrl(at), /&lang=pt-BR$/);
  assert.deepEqual({ ...fromAddress(new URL(viewUrl(at)).search) }, { ...at, base: undefined });
  assert.equal(fromAddress("?repo=ada/notes&lang=../x").lang, undefined);
  assert.equal(codeOf(12), undefined);
});

test("what stands before the first heading has no English name in another language", () => {
  const first = (text) => canvasOf({ text, app: "docs", path: "a.md" }).topics[0];
  assert.equal(first("---\nlanguage: de\n---\n# Seite\n\nText").title, "Seite");
  assert.equal(first("---\nlanguage: de\n---\n# Seite\n\nText").id, "overview");
  assert.equal(first("# Page\n\nText").title, "Overview");
});
test("text in other languages is cut at its own full stops, and nothing is lost", () => {
  assert.equal(briefly("இது முதல் வாக்கியம், இது போதுமான அளவு நீளமாக உள்ளது. இது இரண்டாவது. இது மூன்றாவது.", 1), "இது முதல் வாக்கியம், இது போதுமான அளவு நீளமாக உள்ளது.");
  assert.equal(briefly("यह पहला वाक्य है जो काफी लंबा है और पूरा अर्थ देता है। यह दूसरा है।", 1), "यह पहला वाक्य है जो काफी लंबा है और पूरा अर्थ देता है।");
  assert.equal(briefly("これは最初の文です、十分に長いのでこれだけで足ります。二番目の文です。三番目です。", 1), "これは最初の文です、十分に長いのでこれだけで足ります。");
  assert.equal(briefly("「はい。」と言った。次。", 9), "「はい。」と言った。次。");
  const chinese = "浏览器和服务器在一次往返中就能商定一个秘密，之后所有内容都会加密。".repeat(6);
  const cut = pieces(chinese);
  assert.equal(cut.join(""), chinese);
  assert.ok(cut.length > 3 && cut.every((p) => lettersIn(p) <= 130));
  const thai = "เบราว์เซอร์และเซิร์ฟเวอร์ตกลงความลับร่วมกัน".repeat(8);
  assert.equal(pieces(thai).join(""), thai);
  assert.ok(pieces(thai).every((p) => p.length <= 130));
});
test("no English word comes into another language", () => {
  assert.equal(spoken("Browser → Server, 40/s × 2", "de"), "Browser, Server, 40/s × 2");
  const md = "@summary: Kurz gesagt.\n\n@note 2: Der Server antwortet.";
  assert.doesNotMatch(remarks(md, true), /Note|Summary|step/);
  assert.match(remarks(md, true), /\*\*2\.\*\* Der Server/);
  assert.equal(spoken("\u2063Kurz gesagt.", "de"), "Kurz gesagt.");
});
test("only a voice of the same language reads it", () => {
  const voice = (name, lang) => ({ name, lang, default: false });
  const all = [voice("Google US English", "en-US"), voice("eSpeak Tamil", "ta"), voice("Microsoft Valluvar Online (Natural)", "ta-IN"), voice("Anna", "de_DE")];
  assert.equal(bestVoice(all, "ta").name, "Microsoft Valluvar Online (Natural)");
  assert.equal(bestVoice(all, "de").name, "Anna");
  assert.equal(bestVoice(all, "hi"), null);
  assert.equal(bestVoice([voice("Carmit", "iw_IL")], "he").name, "Carmit");
});
test("a silence is a sound file as long as it was asked for", async () => {
  const bytes = Buffer.from(await silence(1000).arrayBuffer());
  assert.equal(bytes.toString("latin1", 0, 4) + bytes.toString("latin1", 8, 16), "RIFFWAVEfmt ");
  assert.equal(bytes.readUInt32LE(40), 8000);
  assert.equal(bytes.length, 8044);
});

test("the translated example has the same structure as the main one", () => {
  const read = (file) => readFileSync(new URL(`../../../examples/${file}`, import.meta.url), "utf8");
  const [main, german] = [read("https.md"), read("https.de.md")];
  assert.ok(languagesIn(main).others.includes("de"));
  assert.equal(languagesIn(german).own, "de");
  const shape = (text) => canvasOf({ text, app: "docs", path: "https.md" }).topics.map((t) => t.parts.flatMap((p) => (p.kind === "slides" ? [p.titles.length] : p.kind === "diagram" ? [p.kind] : p.kind === "quiz" ? [p.questions.map((q) => q.answers.map((a) => a.right))] : [])));
  assert.equal(shape(german).length, shape(main).length);
  assert.deepEqual(shape(german), shape(main));
  const lines = (text) => /```md2arch\n([\s\S]*?)```/.exec(text)[1].split("\n");
  // Ids, icons and connections stay as they are.
  const bones = (l) => l.replace(/"[^"]*"/g, '""').replace(/ : .*/, "");
  assert.deepEqual(lines(german).map(bones), lines(main).map(bones));
});
