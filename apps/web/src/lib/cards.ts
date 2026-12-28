/**
 * What the app around a page knows and the page only names, such as the tasks of a project: handed over beside the
 * text, and again when something changes, so that the page itself stays as it is.
 *   [Task #7](#card-task-7)   on a line of its own: the card
 *   #7                        in a sentence: its title, where a card has this label
 */
export interface CardItem { id?: string; title: string; label?: string; status?: { name: string; color?: string }; note?: string; done?: boolean }
export interface Card extends CardItem {
  /** The reader may not see it, or it is gone. The title says so. */
  off?: boolean;
  /** It is a list. */
  items?: CardItem[];
  /** How many there are, when not all of them are in the list. */
  total?: number;
}
export type Cards = ReadonlyMap<string, Card>;

export const CARD = "#card-";
const MOST = 500;

type Raw = Record<string, unknown>;
const isRaw = (v: unknown): v is Raw => typeof v === "object" && v !== null && !Array.isArray(v);
const words = (v: unknown, most = 300) => (typeof v === "string" && v.trim() ? v.trim().slice(0, most) : undefined);

function itemOf(v: unknown): CardItem | null {
  if (!isRaw(v)) return null;
  const title = words(v.title);
  if (!title) return null;
  const status = isRaw(v.status) ? words(v.status.name, 60) : undefined;
  const color = isRaw(v.status) && typeof v.status.color === "string" && /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(v.status.color) ? v.status.color : undefined;
  return { title, id: words(v.id, 100), label: words(v.label, 40), note: words(v.note, 80), ...(status && { status: { name: status, color } }), ...(v.done === true && { done: true }) };
}

/** The cards in a message. It comes from another website, so only what is known is taken from it. */
export function cardsIn(v: unknown): Cards {
  const out = new Map<string, Card>();
  if (!isRaw(v)) return out;
  for (const [id, raw] of Object.entries(v).slice(0, MOST)) {
    const own = itemOf(raw);
    if (!own || !isRaw(raw)) continue;
    const items = Array.isArray(raw.items) ? raw.items.slice(0, 100).flatMap((i) => itemOf(i) ?? []) : undefined;
    out.set(id, { ...own, ...(raw.off === true && { off: true }), ...(items && { items }), ...(items && typeof raw.total === "number" && raw.total > items.length && { total: Math.floor(raw.total) }) });
  }
  return out;
}

/** What a voice says for a card. */
export const sayCard = (c: Card) => (c.items ? `${c.title}: ${c.items.length ? c.items.map((i) => i.title).join("; ") : "none"}.` : `${c.title}${c.status ? `, ${c.status.name}` : ""}`.replace(/[^.!?]$/, "$&."));

interface Node { type: string; value?: string; url?: string; children?: Node[] }
const SKIP = new Set(["link", "linkReference", "inlineCode", "code", "definition", "html"]);
const escaped = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** For react-markdown: the label of a card in a sentence becomes a link to that card. */
export function cardLabels(cards: Cards) {
  const byLabel = new Map([...cards].flatMap(([id, c]) => (c.label && !c.off && !c.items ? [[c.label, id] as const] : [])));
  // The longest first: `#12` is not `#1`.
  const found = byLabel.size ? new RegExp(`(?<![^\\s(])(?:${[...byLabel.keys()].sort((a, b) => b.length - a.length).map(escaped).join("|")})(?![\\p{L}\\p{N}_#])`, "gu") : null;
  const change = (node: Node) => {
    if (!node.children || SKIP.has(node.type)) return;
    node.children = node.children.flatMap((child): Node[] => {
      if (child.type !== "text" || !child.value) {
        change(child);
        return [child];
      }
      const out: Node[] = [];
      let last = 0;
      for (const m of child.value.matchAll(found!)) {
        if (m.index > last) out.push({ type: "text", value: child.value.slice(last, m.index) });
        out.push({ type: "link", url: CARD + byLabel.get(m[0])!, children: [{ type: "text", value: m[0] }] });
        last = m.index + m[0].length;
      }
      if (!last) return [child];
      if (last < child.value.length) out.push({ type: "text", value: child.value.slice(last) });
      return out;
    });
  };
  return () => (tree: Node) => { if (found) change(tree); };
}
