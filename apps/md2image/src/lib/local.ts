/** When the command `md2image` opened this page, the text is a file on the computer, and this talks to that command. */
const meta = typeof document === "undefined" ? null : document.querySelector<HTMLMetaElement>('meta[name="md2image-token"]');
const headers = { "x-md2image": meta?.content ?? "" };
const at = (what: string) => `/_doc/${what}`;

export const local = meta && {
  /** Make the images at once, and give them to the command. */
  makes: meta.dataset.make === "true",
  file: meta.dataset.file ?? "post.md",
  read: () => fetch(at("text"), { headers }).then((r) => r.text()),
  write: (md: string) => fetch(at("text"), { method: "PUT", headers, body: md }).then((r) => { if (!r.ok) throw new Error("The file could not be written."); }),
  /** Puts a picture beside the file. False if another one has this name. */
  keep: (name: string, file: Blob) => fetch(at(`own?name=${encodeURIComponent(name)}`), { method: "PUT", headers, body: file }).then((r) => { if (!r.ok && r.status !== 409) throw new Error("The picture could not be put beside the file."); return r.ok; }),
  /** A picture beside the file, if the file names it. */
  beside: (name: string) => fetch(at(`own?name=${encodeURIComponent(name)}`), { headers }).then((r) => (r.ok ? r.blob() : null)),
  /** Calls `then` when someone else, such as an AI, changed the file. */
  watch(then: () => void) {
    const events = new EventSource(at(`events?token=${encodeURIComponent(meta.content)}`));
    events.onmessage = then;
    return () => events.close();
  },
  tell: (news: object) => fetch(at("news"), { method: "POST", headers, body: JSON.stringify(news) }).catch(() => {}),
  give: (name: string, image: Blob) => fetch(at(`image?name=${encodeURIComponent(name)}`), { method: "PUT", headers, body: image }).then((r) => { if (!r.ok) throw new Error("An image could not be written."); }),
};
