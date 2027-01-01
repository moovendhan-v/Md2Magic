import assert from "node:assert/strict";
import { test } from "node:test";
import { aboutPage, found, summary } from "../src/found-plugin.ts";

const HTML = `<head><meta name="description" content="Say &quot;hi&quot;" /><title>One &amp; two</title></head><body><div id="root"></div></body>`;
function build(options, html = HTML) {
  const files = {};
  const bundle = { "index.html": { type: "asset", source: html } };
  found({ site: "https://a.example", name: "a", from: ["package.json"], picture: "/og.png", text: "# A", files: "https://github.com/x/y/blob/main/", ...options }).generateBundle.handler.call({ emitFile: (f) => { files[f.fileName] = f.source; }, error: (m) => { throw new Error(m); } }, {}, bundle);
  return { ...files, "index.html": bundle["index.html"].source };
}

test("each page has its own title, description and address", () => {
  const out = build({ pages: [{ path: "/docs/start", title: "Start", text: "# Start\n\nFirst **words**. More." }, { path: "/docs", title: "Start", text: "# Start\n\nFirst.", same: "/docs/start" }] });
  assert.match(out["index.html"], /<title>One &amp; two<\/title>/);
  assert.match(out["index.html"], /og:description" content="Say &quot;hi&quot;"/);
  assert.match(out["index.html"], /canonical" href="https:\/\/a\.example\/"/);
  assert.match(out["docs/start.html"], /name="description" content="First words\. More\."/);
  for (const page of ["docs.html", "docs/start.html"]) assert.match(out[page], /canonical" href="https:\/\/a\.example\/docs\/start"/);
  assert.deepEqual(out["sitemap.xml"].match(/<loc>[^<]*/g), ["<loc>https://a.example/", "<loc>https://a.example/docs/start"]);
  assert.match(out["robots.txt"], /Sitemap: https:\/\/a\.example\/sitemap\.xml/);
});

test("links lead somewhere, and the app still starts from an empty root", () => {
  const text = "[file](docs/guide.md) ![no](a.png) [![no](b.png)](https://b.example) <b>raw</b>";
  const out = build({ text, pages: [{ path: "/docs/start", title: "S", description: "D", text: "[next](slides.md#one) [here](#two) [front](/)" }] });
  assert.match(out["index.html"], /<div id="root"><\/div>\s*<noscript>/);
  assert.match(out["index.html"], /href="https:\/\/github\.com\/x\/y\/blob\/main\/docs\/guide\.md"/);
  assert.doesNotMatch(out["index.html"], /<img|b\.example|<b>/);
  assert.match(out["docs/start.html"], /href="https:\/\/a\.example\/docs\/slides#one"/);
  assert.match(out["docs/start.html"], /href="https:\/\/a\.example\/"/);
});

test("a page without a description, or a changed index.html, stops the build", () => {
  assert.throws(() => build({ pages: [{ path: "/x", title: "X" }] }), /no description/);
  assert.throws(() => build({}, "<head></head>"));
});

test("a summary ends with a whole sentence", () => {
  assert.equal(summary(`[![Badge](b.svg)](x)\n\nOne. ${"Two ".repeat(60)}.`), "One.");
});

test("the front page says what the app is, and its words can't end the script", () => {
  const html = build({ name: "a</script>" })["index.html"];
  const data = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)[1]);
  assert.deepEqual([data["@type"], data.name, data.description, data.offers.price], ["WebApplication", "a</script>", 'Say "hi"', 0]);
});

test("the about page says who makes the app, also without scripts", () => {
  const html = build({ pages: [aboutPage("md2db")] })["about.html"];
  const data = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)[1]);
  assert.deepEqual([data["@type"], data.url, data.mainEntity.name], ["AboutPage", "https://a.example/about", "Moovendhan V"]);
  assert.match(html, /<noscript>[^]*href="https:\/\/profile\.cybertechmind\.com\/about">Moovendhan V<\/a>/);
});
