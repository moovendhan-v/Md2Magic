/* An AI reads the list of all tools before every answer. So it gets two: one that finds a tool, and one that uses it. */

export interface Tool {
  name: string;
  description: string;
  /** JSON Schema of its arguments. */
  inputs: { properties?: Record<string, unknown>; required?: string[] } & Record<string, unknown>;
  tags?: string[];
}

export const FIND = {
  name: "find_tool",
  title: "Find a tool",
  inputSchema: { type: "object", properties: { query: { type: "string", description: "What you want to do, in a few words, such as: check slides. Leave it out for the names of all tools" } }, additionalProperties: false },
  annotations: { readOnlyHint: true, openWorldHint: false },
};
export const USE = {
  name: "use_tool",
  title: "Use a tool",
  inputSchema: { type: "object", properties: { name: { type: "string", description: "The name that find_tool gave" }, arguments: { type: "object", description: "What its inputs ask for" } }, required: ["name"], additionalProperties: false },
};

const FEW = 4;
const LITTLE = new Set("a an and are as at be by can do for from get how i in is it make me my of on or some that the this to use want what with you".split(" "));
const wordsOf = (s: string) => (s.toLowerCase().match(/[a-z0-9]+/g) ?? []).map((w) => w.replace(/(?<=\w{3})(es|s)$/, ""));

/** The best few with their inputs. All tools by name when there is no query, or when nothing fits. */
export function findTools(tools: Tool[], query: unknown): string {
  const words = typeof query === "string" ? [...new Set(wordsOf(query.slice(0, 500)))].filter((w) => !LITTLE.has(w)) : [];
  const scored = tools.map((t) => {
    const [name, about, tags] = [wordsOf(t.name), wordsOf(t.description), wordsOf((t.tags ?? []).join(" "))];
    return { t, score: words.reduce((sum, w) => sum + (name.includes(w) ? 5 : 0) + (tags.includes(w) ? 2 : 0) + (about.includes(w) ? 2 : 0), 0) };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, FEW);
  if (!scored.length) {
    const all = tools.map((t) => `- ${t.name}: ${t.description.split(/(?<=[.:])\s/)[0]}`).join("\n");
    return `${words.length ? "Nothing fits that. " : ""}These are all the tools. Call find_tool with a query to get the inputs of one.\n\n${all}`;
  }
  return JSON.stringify(scored.map(({ t }) => ({ name: t.name, description: t.description, inputs: t.inputs })));
}

/** Said when a tool is asked for by a name that nothing has. */
export const noTool = (tools: Tool[], name: unknown) => `There is no tool ${JSON.stringify(String(name).slice(0, 100))}. There are: ${tools.map((t) => t.name).join(", ")}`;

export interface HttpTool extends Tool {
  tool_call_template: { http_method: string; url: string; body_field?: string };
}
/** The request of a tool in a UTCP manual. Only what its inputs name is sent, and only to the address in the manual. */
export function requestOf(tool: HttpTool, args: Record<string, unknown>): Request {
  const { http_method: method, url: address, body_field } = tool.tool_call_template;
  const url = new URL(address);
  if (body_field) return new Request(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(args[body_field] ?? args) });
  for (const key of Object.keys(tool.inputs.properties ?? {})) if (args[key] !== undefined) url.searchParams.set(key, String(args[key]));
  return new Request(url, { method });
}
