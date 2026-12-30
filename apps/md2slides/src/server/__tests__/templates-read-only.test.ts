import { expect, test } from "vitest";
import * as all from "@/app/api/templates/route";
import * as one from "@/app/api/templates/[id]/route";

// These addresses need no sign-in, so nobody may change anything through them.
test("the templates on the server can only be read", () => {
  for (const route of [all, one]) {
    expect(Object.keys(route).filter((name) => /^[A-Z]+$/.test(name))).toEqual(["GET"]);
  }
});
