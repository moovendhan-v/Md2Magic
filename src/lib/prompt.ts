import GUIDE from "../../docs/guide.md?raw";

/** All that an AI needs to write the file. */
export const promptFor = (topic: string) => `Write images about this for md2image:

${topic.trim() || "(your topic)"}

md2image draws images for posts, carousels, stories and thumbnails from one Markdown file. Below is how that file works. Answer only with the Markdown of the file, in one code block with four backticks, so that I can paste it. Choose the sizes that fit where I want to post it. Begin with a hook of a few words, keep every image to one idea, use different layouts, and put the text of the post into the block marked \`caption\`. Do not invent numbers or facts: if you need one that I did not give you, leave it out.

---

${GUIDE}`;

/** The same for an article: a better text than what can be cut out of it without an AI. */
export const promptForPost = (post: string, aim: "infographic" | "carousel") => promptFor(`Turn this article into ${aim === "infographic" ? "one long infographic, with `sizes: infographic`" : "a carousel, with `sizes: carousel, instagram`"}. Many people will never read the article, so they have to understand it from the picture alone. Take six to ten parts. Draw how things work as a diagram, show numbers as charts, and keep the text very short. Use only facts and numbers that are in the article.

<article>
${post.trim() || "(paste your article here, or its address if your AI can open websites)"}
</article>`);

/** The file in an answer of an AI, which often has a sentence and a fence around it. */
export function docIn(answer: string): string {
  const text = answer.replace(/\r\n?/g, "\n").trim();
  if (/^(?:---\n|# )/.test(text)) return text;
  const m = /^(`{3,})(?:markdown|md|md2image)?[ \t]*\n([\s\S]*?)\n\1[ \t]*$/m.exec(text);
  return m && /^(?:---\n|#{1,2} )/m.test(m[2]) ? m[2] : text;
}
