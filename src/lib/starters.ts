/* Documents to start from. Text and picture are in public/examples. */
export const STARTERS = [
  { id: "solution-design", name: "Client proposal", about: "Diagram, steps and cost", words: "offer quote architecture solution design aws" },
  { id: "runbook", name: "Runbook", about: "What to do, and who does it", words: "incident operations on-call steps" },
  { id: "report", name: "Report", about: "Results and next steps", words: "quarterly review status numbers" },
  { id: "api-guide", name: "API guide", about: "Requests and answers", words: "rest http reference developer" },
  { id: "meeting-notes", name: "Meeting notes", about: "Decisions and next steps", words: "minutes agenda" },
] as const;

export async function starterText(id: string) {
  const res = await fetch(`/examples/${id}.md`);
  if (!res.ok) throw new Error("That example could not be loaded. Are you online?");
  return res.text();
}

export const FIRST_LINES = `# Document title

Start writing here. The page on the right shows what you will send.

## First section

- A point to make
- Another one

| Item | Owner | Date |
|---|---|---|
| First step | Sam | Monday |
`;
