import { expect, test } from "./support";

test("templates are found by what they show, and the model loads with the first search", async ({ page, github, errors }) => {
  void github;
  let loads = 0;
  page.on("request", (r) => void (r.url().endsWith("/search/model.bin") && loads++));
  await page.goto("/app");
  await page.getByRole("complementary", { name: "Navigation" }).getByRole("button", { name: "Templates", exact: true }).click();
  await page.getByRole("button", { name: "Community", exact: true }).click();
  const box = page.getByPlaceholder("What should it show?");
  const first = page.locator("main [role=button]").first();
  await expect(first).toBeVisible();
  expect(loads).toBe(0);
  for (const [asked, name] of [["show why customers leave", "Customer journey"], ["kuberne", "Kubernetes"], ["our mails land in the spam folder", "mail"]] as const) {
    await box.fill(asked);
    await expect(first).toContainText(new RegExp(name, "i"));
  }
  expect(loads).toBe(1);
  await box.fill("zzxxqq");
  await expect(page.getByText("No templates match")).toBeVisible();
  // Custom layouts load Tailwind from its CDN, which these tests don't reach.
  errors.splice(0, errors.length, ...errors.filter((e) => e !== "tailwind is not defined"));
});
