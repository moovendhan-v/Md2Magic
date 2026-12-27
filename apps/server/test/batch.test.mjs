import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { goesOn, keep, minutes, nameIn, videoName } from "../../web/src/lib/batch.ts";
import { NoSound, shareTab } from "../../web/src/lib/record.ts";

const film = new Blob(["film"], { type: "video/mp4" });

test("the files are numbered in the order of the topics", () => {
  assert.equal(nameIn(0, "The big picture", "tall", "video/mp4"), "01-the-big-picture-tall.mp4");
  assert.equal(nameIn(11, "In short", "wide", "video/webm"), "12-in-short.webm");
  // One video alone has the name it always had.
  assert.equal(videoName("How HTTPS works", "square", "video/mp4"), "how-https-works-square.mp4");
});
test("what is kept of a recording depends on how it ended", () => {
  const kept = (how, file) => keep(how, 1, "In short", "tall", 9, file);
  assert.deepEqual(kept("over", film), { title: "In short", name: "02-in-short-tall.mp4", seconds: 9, file: film, note: "" });
  assert.equal(kept("stop", film).note, "Ends early");
  assert.equal(kept("broken", film).file, film, "what there was before it broke off");
  assert.equal(kept("broken", null).note, "Could not be recorded");
  assert.equal(kept("skip", film).file, null);
  assert.equal(kept("cancel", film), null);
  assert.equal(kept("stop", null), null);
});
test("the next topic follows unless all of it was ended", () => {
  assert.ok(["over", "skip", "broken"].every((how) => goesOn(how, 0, 2, true)));
  assert.ok(!["stop", "cancel"].some((how) => goesOn(how, 0, 2, true)));
  assert.ok(!goesOn("over", 1, 2, true), "it was the last");
  assert.ok(!goesOn("over", 0, 2, false), "the tab is not shared any more");
  assert.equal(minutes(-5), "about 1 min");
});

// A browser in small: one shared tab, and what records it.
let page;
const track = (kind) => ({ kind, readyState: "live", stop() { this.readyState = "ended"; }, getSettings: () => ({ displaySurface: "browser" }), getCaptureHandle: () => ({ handle: page.handle }), cropTo: async () => {} });
class Recorder {
  static isTypeSupported = () => true;
  state = "inactive";
  mimeType = "video/mp4;codecs=x";
  constructor(stream) {
    this.stream = stream;
    page.recorders.push(this);
  }
  start() {
    if (this.stream.getTracks().some((t) => t.readyState === "ended")) throw new Error("ended");
    this.state = "recording";
  }
  stop() {
    this.state = "inactive";
    queueMicrotask(() => {
      this.ondataavailable({ data: new Blob([`part ${page.recorders.indexOf(this)}`]) });
      this.onstop();
    });
  }
}
beforeEach(() => {
  const [video, audio] = [track("video"), track("audio")];
  page = { asked: 0, recorders: [], video, audio, sounds: [audio] };
  const stream = { getTracks: () => [video, ...page.sounds], getVideoTracks: () => [video], getAudioTracks: () => page.sounds };
  globalThis.location = { origin: "https://example.com" };
  globalThis.CropTarget = { fromElement: async () => ({}) };
  globalThis.MediaRecorder = Recorder;
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { setCaptureHandleConfig: ({ handle }) => (page.handle = handle), getDisplayMedia: async () => (page.asked++, stream) } });
});
afterEach(() => {
  for (const name of ["location", "CropTarget", "MediaRecorder"]) delete globalThis[name];
  delete navigator.mediaDevices;
});

test("one shared tab makes several videos, and is given back at the end", async () => {
  const tab = await shareTab({}, () => assert.fail("nobody ended it"));
  for (const n of [0, 1]) {
    const one = tab.record(() => {});
    one.begin();
    assert.equal(await (await one.end()).text(), `part ${n}`);
    assert.equal(tab.over, false);
  }
  assert.equal(await tab.record(() => {}).end(), null, "it had not begun");
  assert.equal(page.asked, 1);
  tab.release();
  assert.deepEqual([tab.over, page.video.readyState, page.audio.readyState], [true, "ended", "ended"]);
});
test("when the browser ends the sharing, it is told once and what was recorded stays", async () => {
  let told = 0;
  const tab = await shareTab({}, () => told++);
  const one = tab.record(() => {});
  one.begin();
  page.video.readyState = "ended";
  page.video.onended();
  page.video.onended();
  assert.equal(told, 1);
  assert.ok(tab.over);
  assert.ok(await one.end());
  const late = tab.record(() => {});
  assert.throws(() => late.begin());
  assert.equal(await late.end(), null, "it does not wait for what never began");
});
test("a tab without sound, or a picture that can't be made, is given back", async () => {
  await assert.rejects(shareTab({}, () => {}, async () => { throw new Error("no canvas"); }), /no canvas/);
  assert.deepEqual([page.video.readyState, page.audio.readyState], ["ended", "ended"]);
  page.video.readyState = "live";
  page.sounds = [];
  await assert.rejects(shareTab({}, () => {}), NoSound);
  assert.equal(page.video.readyState, "ended");
});
