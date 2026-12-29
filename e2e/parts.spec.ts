import type { Page } from "@playwright/test";
import { decodeShare } from "../src/domain/share/codec";
import { expect, openDeck, settled, test } from "./support";

const NOTES = "# Shop notes\n\nPrivate words.\n\n## Checkout\n\n- Cart\n- Pay\n- Receipt\n\n## Prices\n\n| Plan | Price |\n| --- | --- |\n| Free | 0 |\n| Team | 12 |\n\n## Flow\n\n```arch\nUser => Shop: HTTPS\nShop -> PostgreSQL\n```\n\n## Pages\n\n```md2arch\npage\n```\n";
const OTHER = "---\napp: slides\n---\n# First\n\n---\n<!-- layout: center -->\n# Taken along\n\n![Logo](../assets/logo.svg)\n";
const frame = (page: Page) => page.locator("[data-slide-drop] [data-slide-frame]").first();
const dialog = (page: Page) => page.getByRole("dialog");

test("a part of another file is picked, shown, and changed only there", async ({ page, github }) => {
  Object.assign(github.files, { "docs/shop notes.md": NOTES, "docs/shop notes.pages.svg": github.files["assets/photo.svg"], "docs/other.md": OTHER });
  await openDeck(page, "decks/plan.md");
  const source = page.getByLabel("Deck Markdown");
  await page.getByRole("button", { name: "Insert", exact: true }).first().click();
  await page.getByRole("button", { name: "Part of another file…" }).click();
  await dialog(page).getByRole("button", { name: /shop notes\.md/ }).click();
  await expect(dialog(page).getByRole("region", { name: "Diagrams" }).getByRole("button")).toHaveCount(2);
  await settled(page);
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/part-dialog.png` });
  await dialog(page).getByRole("button", { name: "Checkout" }).click();
  await expect(source).toHaveValue(/!\[Checkout\]\(\.\.\/docs\/shop%20notes\.md#checkout\)/);
  await expect(frame(page)).toContainText("Receipt");

  // One thing here: no text to type in, and it can be moved or deleted.
  await frame(page).getByText("Receipt").click();
  const tools = page.getByRole("toolbar", { name: "Edit on the slide" });
  await expect(tools).toContainText("shop notes.md");
  await settled(page);
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/part-chosen.png` });
  await expect(page.locator("[data-typing]")).toHaveCount(0);
  await page.keyboard.press("Delete");
  await expect(source).not.toHaveValue(/shop%20notes/);
  await page.keyboard.press("ControlOrMeta+z");
  await expect(source).toHaveValue(/shop%20notes/);

  // A change in its file is a change here.
  await frame(page).getByText("Receipt").click();
  await tools.getByRole("button", { name: /^Open docs/ }).click();
  await expect(source).toHaveValue(/^# Shop notes/);
  await source.fill(NOTES.replace("- Receipt", "- Invoice"));
  await page.getByRole("button", { name: "Search", exact: false }).first().waitFor();
  await page.keyboard.press("ControlOrMeta+k");
  await page.keyboard.type("plan.md");
  await page.keyboard.press("Enter");
  await expect(source).toHaveValue(/^# Plan/);
  await expect(frame(page)).toContainText("Invoice");
});

test("slides and diagrams come along, and a share link takes only those", async ({ page, github, context }) => {
  Object.assign(github.files, {
    "docs/notes.md": NOTES,
    "docs/notes.pages.svg": github.files["assets/photo.svg"],
    "docs/other.md": OTHER,
    "decks/plan.md": "# Mine\n\n![](../docs/notes.md#prices)\n\n|||\n\n![](../docs/notes.md#pages)\n\n---\n\n![](../docs/other.md#2)\n\n---\n\n# Drawn\n\n![](../docs/notes.md#flow)\n\n---\n\n# Gone\n\n![](../docs/notes.md#nothing)\n",
  });
  await openDeck(page, "decks/plan.md");
  await expect(frame(page)).toContainText("Team");
  await expect(frame(page).locator("img")).toBeVisible();
  await settled(page);
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/part-deck.png` });
  await page.getByRole("button", { name: "Share", exact: true }).click();
  const field = page.getByLabel("Share link");
  await expect(field).toHaveValue(/\/v#/);
  const url = await field.inputValue();
  const shared = await decodeShare(url.split("#")[1]);
  expect(shared.md).toContain("| Team | 12 |");
  expect(JSON.stringify(shared)).not.toContain("Private words");
  expect(Object.keys(shared.assets ?? {}).sort()).toEqual(["../assets/logo.svg", "../docs/notes.pages.svg"]);
  const viewer = await context.newPage();
  await viewer.goto(url);
  await expect(viewer.locator("[data-slide-frame]").first()).toContainText("Team");
  await expect(viewer.locator("[data-slide-frame]").first().locator("img")).toBeVisible();
  await viewer.keyboard.press("ArrowRight");
  await expect(viewer.getByText("Taken along").first()).toBeVisible();
  if (process.env.LOOK) await viewer.screenshot({ path: `${process.env.LOOK}/part-viewer.png` });
});
