import { describe, expect, it } from "vitest";
import { parse } from "@/domain/dsl/parse";
import { layout } from "@/domain/layout";
import { markedIn } from "@/domain/present/marks";

describe("marks of the page around a diagram", () => {
  it("finds boxes by name, by name and small text, and by id", async () => {
    const scene = await layout(parse('group aws "AWS" {\njobs "Orders | SQS"\ndb "Orders | Aurora"\n}\napi "Order  API"\napi -> jobs').diagram);
    const found = (...names: string[]) => markedIn(scene, names).map((m) => [m.id, m.names]);
    expect(found("order api")).toEqual([["api", ["order api"]]]);
    expect(found("Orders|Aurora", "Orders | Aurora", "db")).toEqual([["db", ["Orders|Aurora", "Orders | Aurora", "db"]]]);
    expect(found("Orders").map(([id]) => id).sort()).toEqual(["db", "jobs"]);
    expect(markedIn(scene, ["AWS"])).toMatchObject([{ id: "aws", group: true, label: "AWS" }]);
    expect(markedIn(scene, ["db"])[0].label).toBe("Orders, Aurora");
    expect(found("Somewhere else", "")).toEqual([]);
    expect(found()).toEqual([]);
  });
});
