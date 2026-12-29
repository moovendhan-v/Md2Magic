/**
 * The machine that someone sets up. A runbook can say something for one of them only, and then shows the others nothing of it.
 * Only names of machines count, so that `On the server:` stays the sentence it is.
 */
export type Machine = "mac-arm" | "mac-intel" | "windows" | "linux";
export const MACHINES: Machine[] = ["mac-arm", "mac-intel", "windows", "linux"];
export const MACHINE_NAMES: Record<Machine, { name: string; note: string }> = {
  "mac-arm": { name: "Mac, Apple Silicon", note: "M1 or later" },
  "mac-intel": { name: "Mac, Intel", note: "Most Macs before 2021" },
  windows: { name: "Windows", note: "10 or 11" },
  linux: { name: "Linux", note: "Any distribution" },
};
export const isMachine = (m: unknown): m is Machine => MACHINES.includes(m as Machine);

const FILLER = new Set("a an the on for only with and chip chips processor processors computer computers laptop laptops pc machine machines apple 10 11 x64 x86 x86_64 arm64".split(" "));
const word = (test: RegExp) => (words: string[]) => words.some((w) => test.test(w));
const isMac = word(/^(macs?|macbooks?|macos|osx|imacs?)$/);
const isArm = word(/^(silicon|m[1-9])$/);
const isIntel = word(/^intel$/);
const isWindows = word(/^windows$/);
const isLinux = word(/^linux$/);

/** "Mac with Apple Silicon", "macOS and Linux", "Windows 11", "any machine". Null for everything else. */
export function machinesIn(text: string): Machine[] | null {
  const said = text.toLowerCase().replace(/os x/g, "osx").replace(/[*_]{2}|[()[\].`]/g, " ").trim();
  if (!said || said.length > 80) return null;
  if (/^(?:on |for )?(?:any|all|every)(?: machines?| systems?| computers?)$|^everywhere$/.test(said)) return MACHINES;
  const found = new Set<Machine>();
  for (const part of said.split(/\s*(?:[,/&+]|\band\b|\bor\b)\s*/)) {
    const words = part.split(/[\s-]+/).filter(Boolean);
    if (!words.length) continue;
    const key = (w: string) => isMac([w]) || isArm([w]) || isIntel([w]) || isWindows([w]) || isLinux([w]);
    if (!words.some(key) || !words.every((w) => key(w) || FILLER.has(w))) return null;
    if (isWindows(words)) found.add("windows");
    else if (isLinux(words)) found.add("linux");
    else if (isArm(words)) found.add("mac-arm");
    else if (isIntel(words)) found.add("mac-intel");
    else found.add("mac-arm").add("mac-intel");
  }
  return found.size ? MACHINES.filter((m) => found.has(m)) : null;
}

/** Whether the two kinds of Mac have to be told apart. */
export const splitsMac = (sets: Machine[][]) => sets.some((s) => s.includes("mac-arm") !== s.includes("mac-intel"));

/** The machines to choose from. */
export const machinesFor = (sets: Machine[][]) => (splitsMac(sets) ? MACHINES : MACHINES.filter((m) => m !== "mac-intel"));
export const nameOfMachine = (m: Machine, sets: Machine[][]) => (m.startsWith("mac") && !splitsMac(sets) ? "Mac" : MACHINE_NAMES[m].name);

/** What this browser says about the machine it runs on. A Mac does not always say which kind it is. */
export async function thisMachine(): Promise<{ machine?: Machine; mac?: true }> {
  const nav = navigator as Navigator & { userAgentData?: { platform: string; getHighEntropyValues(of: string[]): Promise<{ architecture?: string }> } };
  const platform = nav.userAgentData?.platform || nav.platform || "";
  if (/win/i.test(platform)) return { machine: "windows" };
  if (/iphone|ipad|android/i.test(`${platform} ${nav.userAgent}`) || (/mac/i.test(platform) && nav.maxTouchPoints > 1)) return {};
  if (/linux/i.test(platform)) return { machine: "linux" };
  if (!/mac/i.test(platform)) return {};
  try {
    const { architecture } = (await nav.userAgentData?.getHighEntropyValues(["architecture"])) ?? {};
    if (architecture) return { mac: true, machine: architecture === "arm" ? "mac-arm" : "mac-intel" };
    const gl = document.createElement("canvas").getContext("webgl");
    const info = gl?.getExtension("WEBGL_debug_renderer_info");
    const card = String((info && gl?.getParameter(info.UNMASKED_RENDERER_WEBGL)) ?? "");
    // Safari says "Apple GPU" on every Mac.
    if (/Apple M\d/.test(card)) return { mac: true, machine: "mac-arm" };
    if (/Intel|AMD|Radeon/.test(card)) return { mac: true, machine: "mac-intel" };
  } catch { /* It is asked. */ }
  return { mac: true };
}
