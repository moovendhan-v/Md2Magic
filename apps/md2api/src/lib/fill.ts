import { isObj, type Obj, type Schema } from "./api.ts";
import { shapeOf } from "./shape.ts";

/* Between what somebody types into a field and the value that is sent. */

export type Filling = { value: unknown } | { error: string } | undefined;
const kindsOf = (root: Obj, schema: Schema) => {
  const s = shapeOf(root, schema);
  const raw = s.type;
  return { s, list: s.kind === "list", object: s.kind === "object", text: /^text/.test(raw), number: /number/.test(raw), bool: /true or false/.test(raw) };
};
/** The words that can be chosen, when there are only some. */
export function choicesOf(root: Obj, schema: Schema): string[] | undefined {
  const { s, bool, text, number } = kindsOf(root, schema);
  if (s.fixed) return [String(s.fixed.value)];
  if (s.values?.length && s.values.every((v) => typeof v.value !== "object" || v.value === null)) return s.values.filter((v) => v.value !== null).map((v) => String(v.value));
  return bool && !text && !number ? ["true", "false"] : undefined;
}
export function asInput(value: unknown): string {
  if (value === undefined || value === null) return "";
  if (Array.isArray(value) && value.length && value.every((v) => typeof v !== "object" && !String(v).includes(",") && String(v).trim() === String(v))) return value.join(", ");
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}
/** Nothing typed is nothing sent. */
export function fromInput(root: Obj, schema: Schema, text: string): Filling {
  if (text === "") return undefined;
  const { s, list, object, text: words, number, bool } = kindsOf(root, schema);
  const same = s.values?.find((v) => String(v.value) === text);
  if (same) return { value: same.value };
  if (list) {
    if (/^\s*\[/.test(text)) try { const v: unknown = JSON.parse(text); if (Array.isArray(v)) return { value: v }; } catch { return { error: "This list is not complete JSON." }; }
    const out: unknown[] = [];
    for (const [i, part] of text.split(",").map((p) => p.trim()).entries()) {
      if (!part) continue;
      const one = fromInput(root, s.places?.[i] ?? s.items ?? true, part);
      if (one && "error" in one) return { error: `Number ${i + 1} in the list: ${one.error}` };
      if (one) out.push(one.value);
    }
    return { value: out };
  }
  if (object) { try { const v: unknown = JSON.parse(text); if (isObj(v)) return { value: v }; } catch { /* Told below. */ } return { error: "Write it as JSON, such as {\"name\": \"value\"}." }; }
  if (words) return { value: text };
  if (bool && /^(true|false)$/.test(text)) return { value: text === "true" };
  if (number) {
    const n = Number(text);
    if (text.trim() && Number.isFinite(n)) return Number.isSafeInteger(n) || !Number.isInteger(n) ? { value: n } : { value: text.trim() };
    return { error: "This has to be a number." };
  }
  return { value: text };
}
