import type { Version } from "./github.ts";

/* The example has earlier versions, so that people can see what the changes look like. They are made from the file. */

const block = (kind: string, name: string) => new RegExp(`^${kind} ${name}\\b[^\\n]*\\{\\n[\\s\\S]*?^\\}\\n\\n?`, "m");
const without = (text: string, ...tables: string[]) => tables.reduce((s, t) => s.replace(block("Table", t), "").replace(new RegExp(`^  ${t}\\n`, "gm"), "").replace(new RegExp(`^Ref: ${t}\\..*\\n`, "gm"), ""), text);
const drop = (text: string, ...lines: RegExp[]) => lines.reduce((s, l) => s.replace(l, ""), text);

const STEPS: { title: string; text?: string; author: string; date: string; before: (s: string) => string }[] = [
  { title: "Make room for longer tracking numbers", text: "A new carrier has numbers with 72 characters, and ours were cut off.", author: "Jonas", date: "2026-12-23T08:05:00Z", before: (s) => s.replace(/^  tracking_number .*$/m, "  tracking_number varchar(60)") },
  { title: "Take back a part of an order", text: "People sent back one shirt of three, and we could only refund the whole order.", author: "Mira", date: "2026-12-21T12:30:00Z", before: (s) => without(s, "returns") },
  { title: "Count the stock of each warehouse", text: "One number for all warehouses sold sofas that were 600 km away.", author: "Jonas", date: "2026-12-17T15:45:00Z", before: (s) => without(s, "warehouses", "stock")
    .replace("The price is here, because an XL can cost more than an S.", "Price and stock are here, because an XL can cost more than an S and be sold out.")
    .replace(/^  price_cents .*added up\.'\]\n/m, (line) => `${line}  stock int [not null, default: 0, check: \`stock >= 0\`, note: 'What is on the shelf now. It goes down when an order is paid, not when something is put into a cart.']\n`) },
  { title: "Add vouchers", text: "For the summer sale, and for support to say sorry.", author: "Aiko", date: "2026-12-14T09:00:00Z", before: (s) => drop(without(s, "vouchers"), /^  voucher_id .*\n/m, /^  discount_cents .*\n/m) },
  { title: "Let people review what they bought", text: "Shoppers asked support whether a shirt runs small. Now they can read it.", author: "Mira", date: "2026-12-11T10:15:00Z", before: (s) => without(s, "reviews") },
  { title: "Write down events and settings", text: "Nobody knew who listens to order.paid.", author: "Jonas", date: "2026-12-09T13:10:00Z", before: (s) => s.replace(/\n```events\n[\s\S]*$/, "") },
  { title: "Write down why each table is there", text: "New people asked the same questions every time.", author: "Mira", date: "2026-11-18T09:20:00Z", before: (s) => s.replace(/^  Note: 'One parcel\..*\n/m, "").replace(/^  Note: 'Each try to pay\..*\n/m, "").replace(/, note: 'In cents, because[^']*'/, "") },
  { title: "Send large orders in several parcels", text: "Sofas and lamps come from different warehouses.", author: "Jonas", date: "2026-09-02T14:05:00Z", before: (s) => without(s, "shipments") },
  { title: "Let people buy without an account", text: "One in three people left at the login.", author: "Mira", date: "2026-07-21T11:40:00Z", before: (s) => drop(s, /^  email varchar\(255\) \[not null, note: 'Where the receipt.*\n/m).replace("  user_id bigint [note: 'Empty when they bought without an account.']", "  user_id bigint [not null]") },
  { title: "Add tags to products", author: "Aiko", date: "2026-05-06T08:15:00Z", before: (s) => without(s, "tags", "product_tags") },
  { title: "Keep the cart in the database", text: "So that a cart from the phone is there on the laptop.", author: "Jonas", date: "2026-03-12T16:30:00Z", before: (s) => without(s, "carts", "cart_items") },
  { title: "First version", author: "Mira", date: "2026-01-15T10:00:00Z", before: (s) => s },
];

export const EXAMPLE_VERSIONS: Version[] = STEPS.map((s, i) => ({ id: `v${STEPS.length - i}`, number: STEPS.length - i, title: s.title, text: s.text, author: s.author, date: s.date }));
/** The file as it was after this version: without what came later. */
export function exampleAt(text: string, id: string): string {
  const i = EXAMPLE_VERSIONS.findIndex((v) => v.id === id);
  return STEPS.slice(0, Math.max(i, 0)).reduce((s, step) => step.before(s), text);
}
