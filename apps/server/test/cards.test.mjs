import assert from "node:assert/strict";
import { test } from "node:test";
import { cardLabels, cardsIn, sayCard } from "../../web/src/lib/cards.ts";

const text = (value) => ({ type: "text", value });
const links = (cards, ...children) => {
  const tree = { type: "root", children };
  cardLabels(cardsIn(cards))()(tree);
  return tree.children;
};

test("cards: only what is known is taken from another website", () => {
  assert.equal(cardsIn(undefined).size, 0);
  assert.equal(cardsIn([{ title: "a" }]).size, 0);
  const cards = cardsIn({ a: { title: " Fix it ", label: "#7", status: { name: "Open", color: "url(https://x)" }, onclick: "x", done: "yes" }, b: { label: "#8" }, c: null, d: { title: "All", total: 9, items: [{ title: "x", status: { name: "Done", color: "#16a34a" } }, { label: "no title" }, 5] } });
  assert.deepEqual([...cards.keys()], ["a", "d"]);
  assert.deepEqual(JSON.parse(JSON.stringify(cards.get("a"))), { title: "Fix it", label: "#7", status: { name: "Open" } });
  assert.deepEqual(JSON.parse(JSON.stringify(cards.get("d"))), { title: "All", total: 9, items: [{ title: "x", status: { name: "Done", color: "#16a34a" } }] });
  // As many as there are is not more.
  assert.equal(cardsIn({ d: { title: "All", total: 1, items: [{ title: "x" }] } }).get("d").total, undefined);
});

test("cards: a label in a sentence becomes a link to its card, and nothing else does", () => {
  const cards = { one: { title: "One", label: "#1" }, twelve: { title: "Twelve", label: "#12" }, gone: { title: "Not for you", label: "#3", off: true }, list: { title: "List", label: "#4", items: [] } };
  const to = (url, value) => ({ type: "link", url: `#card-${url}`, children: [text(value)] });
  assert.deepEqual(links(cards, text("See #12 and (#1), not #123, a#1, #1a, #1#2, #3 or #4.")), [text("See "), to("twelve", "#12"), text(" and ("), to("one", "#1"), text("), not #123, a#1, #1a, #1#2, #3 or #4.")]);
  const code = { type: "inlineCode", value: "#1" };
  const link = { type: "link", url: "https://x", children: [text("#1")] };
  assert.deepEqual(links(cards, code, link), [code, link]);
  assert.deepEqual(links({}, text("#1")), [text("#1")]);
});

test("cards: a voice says what is on them", () => {
  const say = (card) => sayCard(cardsIn({ a: card }).get("a"));
  assert.equal(say({ title: "Fix it", label: "#7", status: { name: "Open" } }), "Fix it, Open.");
  assert.equal(say({ title: "Not available.", off: true }), "Not available.");
  assert.equal(say({ title: "Overdue", items: [{ title: "a" }, { title: "b" }] }), "Overdue: a; b.");
  assert.equal(say({ title: "Overdue", items: [] }), "Overdue: none.");
});
