/** Pages for people who look for one thing. */
export interface Need { path: string; title: string; description: string; heading: string; text: string; points: [string, string][]; faq: [string, string][] }

const FREE: [string, string] = ["Is it free?", "Yes. md2docs is open source under the MIT licence. You need no account, and nothing is added to your document."];
const PRIVATE: [string, string] = ["Is my text uploaded?", "No. The file is made in your browser. Your text is only sent somewhere if you choose to, such as when you commit it to GitHub."];

export const WORD: Need = {
  path: "/markdown-to-word",
  title: "Markdown to Word converter, free · md2docs",
  description: "Convert Markdown to a real Word file (.docx) with headings, tables, lists and footnotes you can edit. Free, no account, and made in your browser.",
  heading: "Markdown to Word",
  text: "Paste your Markdown and save a real .docx. Headings stay headings and tables stay tables, so others can go on in Word.",
  points: [
    ["Headings", "They are real Word headings, so the navigation and a table of contents work."],
    ["Tables and lists", "You can edit them in Word like any other table or list, with the alignment you wrote."],
    ["Footnotes and links", "Footnotes stand at the end of the document. Each number leads to its note, and links can be clicked."],
    ["Code and callouts", "Code stays in its own letters, and notes and warnings stand out."],
    ["Diagrams", "Architecture and Mermaid diagrams are placed in the file as pictures."],
    ["Your own design", "34 templates, or take over the fonts, colours and margins of a Word file you have."],
  ],
  faq: [
    ["Can I convert text from ChatGPT or Claude?", "Yes. Use the copy button below the answer, so that you get the Markdown, and paste it here."],
    ["Does it open in Google Docs and LibreOffice?", "It is a normal .docx, which both can open. They may draw some details differently than Word does."],
    ["Can I convert many files at once?", "Use the command in a terminal, npx -y @cybertechmind/md2magic-docs input.md -o output.docx, or the GitHub Action."],
    PRIVATE,
    FREE,
  ],
};
export const PDF: Need = {
  path: "/markdown-to-pdf",
  title: "Markdown to PDF converter, free · md2docs",
  description: "Convert Markdown to a designed PDF with 34 templates, diagrams, formulas and page numbers. Free, no account, and made in your browser.",
  heading: "Markdown to PDF",
  text: "Paste your Markdown, choose a design, and save a PDF that looks like the page you see. Its text can be searched and copied.",
  points: [
    ["What you see is what you save", "The pages in the app are the pages of the PDF, with the same breaks."],
    ["34 designs", "From a plain report to a proposal for a client. Click any part of the page to change it."],
    ["Headers and footers", "Title, date, version and page number, each on the side you want."],
    ["Diagrams and formulas", "Architecture diagrams, Mermaid and LaTeX are drawn in the page."],
    ["Fewer pages", "One switch makes margins, spacing and letters smaller, so that a document takes less paper."],
    ["Landscape too", "One line at the top of the file turns the pages."],
  ],
  faq: [
    ["How do I start a new page?", "Write <!-- pagebreak --> on a line of its own."],
    ["How do I add a table of contents?", "Write [TOC] on a line of its own."],
    ["Can I get a Word file from the same text?", "Yes. The same document can be saved as Word, PDF or HTML."],
    PRIVATE,
    FREE,
  ],
};
