import { describe, expect, it } from "vitest";
import type { Slide } from "@/engine/types";
import { deckOptions } from "@/domain/deck/look";
import { pieces, scriptOf, shortOf, spoken } from "@/domain/deck/speech";
import { bestVoice, lettersIn } from "@/domain/voice";
import { foreign, hearHost, useHost } from "@/features/present/voice/host";

const slide = (title: string, rows: string[]): Slide => ({ startLine: 0, title, titleLine: 0, kicker: "", body: "", groups: [[{ type: "list", line: 2, rows }]], notes: "@audio 2: Shop → Lager", layout: "", dir: {} });

describe("a deck in another language", () => {
  it("has no English word in what is said", () => {
    const deck = [slide("Bestellung → Versand", ["- Kunde → Shop", "- Zwei"])];
    const say = (lang?: string) => scriptOf(deck, deckOptions({}), false, false, lang).flat().map((l) => l.text);
    expect(say("de")).toEqual(["Bestellung, Versand", "Kunde, Shop", "Shop, Lager"]);
    expect(say()).toEqual(["Bestellung to Versand", "Kunde to Shop", "Shop to Lager"]);
    expect(spoken("**A** -> B", "ta")).toBe("A, B");
  });
  it("is cut at its own full stops, and nothing is lost", () => {
    const thai = "เบราว์เซอร์และเซิร์ฟเวอร์ตกลงความลับร่วมกัน".repeat(12);
    expect(pieces(thai).join("")).toBe(thai);
    expect(pieces(thai).every((p) => p.length <= 280)).toBe(true);
    expect(pieces("一。二。", 3)).toEqual(["一。", "二。"]);
    expect(shortOf(["为什么要用队列", "即使短信服务很慢，订单也能立即完成"].map((text) => ({ text, at: null, clicks: 0 })))[0].text).toBe("为什么要用队列。即使短信服务很慢，订单也能立即完成");
    expect(lettersIn("abc")).toBe(3);
    expect(lettersIn("中文")).toBe(6);
  });
  it("is read by a voice of that language, or by none", () => {
    const v = (name: string, lang: string) => ({ name, lang, default: false });
    const voices = [v("Google US English", "en-US"), v("Valluvar", "ta_IN"), v("Carmit", "iw-IL")];
    expect(bestVoice(voices, "ta")?.name).toBe("Valluvar");
    expect(bestVoice(voices, "he")?.name).toBe("Carmit");
    expect(bestVoice(voices, "hi")).toBeNull();
  });
  it("is told by the page around the frame, which may not know this yet", () => {
    hearHost({ type: "md2magic:voice", voice: "silent", play: true, lang: "ta" });
    expect(useHost.getState()).toMatchObject({ on: true, lang: "ta" });
    hearHost({ type: "md2magic:voice", voice: "af_heart", play: true });
    expect(useHost.getState()).toMatchObject({ voice: "af_heart", lang: undefined });
    for (const none of ["en", "en-GB", "", "<b>", 3, null]) expect(foreign(none)).toBeUndefined();
  });
});
