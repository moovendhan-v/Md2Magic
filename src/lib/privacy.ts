import type { Column, Schema, Table } from "./schema.ts";

/* Which columns hold data about people, or secrets. Somebody can say it (`classification: 'personal'`), and else the name tells. */

export type Care = "secret" | "personal" | "other";
export interface Private { care: Care; label: string; /** Written in the file, and not guessed from the name. */ said: boolean }

const KEYS = ["classification", "sensitivity", "privacy", "pii", "gdpr"];
const NONE = /^(no|none|false|public|internal|not.?(pii|personal))$/i;
const SECRET = /(^|_)(password|passwd|pwd|secret|private_key|api_key|access_token|refresh_token|id_token|token_hash|otp|totp|pin_hash|recovery_codes?|backup_codes?|salt)(_|$)/;
const PERSON = /(^|_)(e_?mail|phone|mobile_number|first_name|last_name|full_name|surname|birth_?(date|day)?|date_of_birth|dob|gender|street|address_line_?\d?|line_?[12]|postcode|zip_?code|ip|ip_address|user_agent|latitude|longitude|passport|national_id|ssn|tax_id|iban|card_number|salary|avatar_url)(_|$)/;
const snake = (s: string) => s.replace(/([a-z\d])([A-Z])/g, "$1_$2").toLowerCase();

export const isSecretName = (name: string) => SECRET.test(snake(name)) || /_(key|token|dsn|credentials?)$|^database_url$/.test(snake(name));
export function privateOf(c: Column): Private | undefined {
  const key = Object.keys(c.meta).find((k) => KEYS.includes(k.toLowerCase()));
  if (key) {
    const label = c.meta[key];
    if (NONE.test(label)) return undefined;
    const care = /secret|credential|password/i.test(label) ? "secret" : /personal|pii|person|true|yes|gdpr|confidential|sensitive|restricted/i.test(label) ? "personal" : "other";
    return { care, label: /^(true|yes)$/i.test(label) ? "personal" : label, said: true };
  }
  // Whether something is there (a boolean) and when (a time) tells little.
  if (/^(bool|timestamp|date$|time)/i.test(c.type)) return undefined;
  const name = snake(c.name);
  return SECRET.test(name) ? { care: "secret", label: "secret", said: false } : PERSON.test(name) ? { care: "personal", label: "personal", said: false } : undefined;
}
export interface Found { table: Table; column: Column; is: Private }
export const privateIn = (s: Schema): Found[] => s.tables.flatMap((table) => table.columns.flatMap((column) => { const is = privateOf(column); return is ? [{ table, column, is }] : []; }));
