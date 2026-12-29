import GUIDE from "../../docs/guide.md?raw";

/** All that an AI needs to write a film. */
export const promptFor = (topic: string) => `Write a film about this for md2video:

${topic.trim() || "(your topic)"}

md2video makes an animated video with a voice from one Markdown file. Below is how that file works. Answer only with the Markdown of the film, in one code block with four backticks, so that I can paste it. Begin with a hook, use different kinds of scenes, and use an md2arch block for anything that is a system or a process. Do not invent numbers or facts: if you need one that I did not give you, leave it out.

---

${GUIDE}`;

/** The film in an answer of an AI, which often has a sentence and a fence around it. */
export function filmIn(answer: string): string {
  const text = answer.replace(/\r\n?/g, "\n").trim();
  if (/^(?:---\n|# )/.test(text)) return text;
  const m = /^(`{3,})(?:markdown|md|md2video)?[ \t]*\n([\s\S]*?)\n\1[ \t]*$/m.exec(text);
  return m && /^(?:---\n|#{1,2} )/m.test(m[2]) ? m[2] : text;
}
