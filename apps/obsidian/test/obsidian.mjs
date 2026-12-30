/** Starts the real Obsidian with a vault, and gives the page of its window. OBSIDIAN: the program. */
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";
export async function start({ vault, home, port = 9333 }) {
  await mkdir(`${home}/obsidian`, { recursive: true });
  await writeFile(`${home}/obsidian/obsidian.json`, JSON.stringify({ vaults: { a1b2c3d4e5f60718: { path: vault, ts: Date.now(), open: true } }, updateDisabled: true }));
  const child = spawn(process.env.OBSIDIAN, ["--no-sandbox", "--disable-gpu", `--remote-debugging-port=${port}`, "--force-device-scale-factor=1"], { env: { ...process.env, XDG_CONFIG_HOME: home }, stdio: "ignore", detached: true });
  let browser;
  for (let i = 0; !browser && i < 60; i++) { await new Promise((r) => setTimeout(r, 500)); browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`).catch(() => undefined); }
  const context = browser.contexts()[0];
  const page = context.pages().find((p) => p.url().startsWith("app://")) ?? await context.waitForEvent("page");
  await page.waitForFunction(() => window.app?.workspace?.layoutReady, null, { timeout: 30000 });
  const trust = page.getByRole("button", { name: /Trust author/ });
  if (await trust.waitFor({ timeout: 4000 }).then(() => true, () => false)) { await trust.click(); await page.waitForTimeout(1000); await page.keyboard.press("Escape"); }
  return { page, browser, stop: () => process.kill(-child.pid) };
}
