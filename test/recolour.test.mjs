import test from "node:test";
import assert from "node:assert/strict";
import { recolour, contrast } from "../src/lib/recolour.ts";
import { TEMPLATES } from "../src/lib/templates.ts";

test("any colour stays readable in every template", () => {
  for (const [key, { styles }] of Object.entries(TEMPLATES)) {
    for (const colour of ["#0b2265", "#0f766e", "#fde047", "#18181b", "#ffffff"]) {
      const st = recolour(styles, colour);
      const paper = /^#/.test(st.page.bg || "") ? st.page.bg : "#ffffff";
      const head = /^#/.test(st.table.headerBg) ? st.table.headerBg : paper;
      assert.ok(contrast(st.title.color, paper) >= 4.4, `${key} title ${colour}`);
      assert.ok(contrast(st.heading.color, paper) >= 4.4, `${key} heading ${colour}`);
      assert.ok(contrast(st.table.headerColor, head) >= 4.4, `${key} table ${colour}`);
    }
    assert.equal(styles, TEMPLATES[key].styles);
  }
});
