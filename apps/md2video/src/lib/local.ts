/** When `npx @cybertechmind/md2magic-video` opened this page, the film is a file on the computer, and this talks to that command. */
const meta = document.querySelector<HTMLMetaElement>('meta[name="md2video-token"]');
const headers = { "x-md2video": meta?.content ?? "" };
const at = (what: string) => `/_film/${what}`;

export const local = meta && {
  /** Make the video at once, and give it to the command. */
  makes: meta.dataset.make === "true",
  /** Also the subtitles as a file, and none in the picture. */
  srt: meta.dataset.srt === "true",
  plain: meta.dataset.plain === "true",
  file: meta.dataset.file ?? "film.md",
  read: () => fetch(at("text"), { headers }).then((r) => r.text()),
  write: (md: string) => fetch(at("text"), { method: "PUT", headers, body: md }).then((r) => { if (!r.ok) throw new Error("The file could not be written."); }),
  /** Puts a file beside the film. False if another one has this name. */
  keep: (name: string, file: Blob) => fetch(at(`own?name=${encodeURIComponent(name)}`), { method: "PUT", headers, body: file }).then((r) => { if (!r.ok && r.status !== 409) throw new Error("The file could not be put beside the film."); return r.ok; }),
  /** A file beside the film, if the film names it. */
  beside: (name: string) => fetch(at(`own?name=${encodeURIComponent(name)}`), { headers }).then((r) => (r.ok ? r.blob() : null)),
  /** Calls `then` when someone else, such as an AI, changed the file. */
  watch(then: () => void) {
    const events = new EventSource(at(`events?token=${encodeURIComponent(meta.content)}`));
    events.onmessage = then;
    return () => events.close();
  },
  /** The commits in Git that changed the file. */
  versions: () => fetch(at("versions"), { headers }).then((r) => r.json() as Promise<{ id: string; about: string; title: string }[]>),
  version: (id: string) => fetch(at(`version?id=${encodeURIComponent(id)}`), { headers }).then((r) => (r.ok ? r.text() : Promise.reject(new Error("Git can't show this version.")))),
  tell: (news: object) => fetch(at("news"), { method: "POST", headers, body: JSON.stringify(news) }).catch(() => {}),
  give: (video: Blob) => fetch(at("video"), { method: "PUT", headers, body: video }),
};
