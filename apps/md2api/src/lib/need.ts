/** A page for people who look for this one thing. vite.config.ts writes the same words into its file. */
export const NEED: { path: string; title: string; description: string; heading: string; text: string; points: [string, string][]; faq: [string, string][] } = {
  path: "/openapi-to-markdown",
  title: "OpenAPI and Swagger to Markdown, free · md2api",
  description: "Paste an OpenAPI or Swagger file, in YAML or JSON, and get clean Markdown for your README, wiki or AI. Free, without an account, all in your browser.",
  heading: "OpenAPI to Markdown",
  text: "Paste an OpenAPI or Swagger file. You get Markdown with every endpoint, its fields and its answers, to copy or to save.",
  points: [
    ["Swagger and OpenAPI", "Swagger 2.0 and OpenAPI 3.0, 3.1 and 3.2, in YAML or JSON."],
    ["Everything in one text", "First the servers, the login and a list of all endpoints. Then each endpoint with its parameters, body and answers."],
    ["Good for AI", "Plain text with the real fields and limits, which an assistant can read without opening a website."],
    ["Your file stays with you", "It is read in your browser and sent to no server."],
    ["Also as pages", "The same file as a website, with code in nine languages and a way to try each endpoint."],
    ["Also in a terminal", "npx @cybertechmind/md2magic-api show writes the overview or one endpoint as Markdown."],
  ],
  faq: [
    ["Where do I find the file of my API?", "Many frameworks write it for you, at an address such as /openapi.json or /swagger.json. Open it and copy all of the text."],
    ["Does it read references to other files?", "Not from pasted text, because the other files are not there. Open the file from a GitHub repository on the front page, and they are read too."],
    ["Can I turn the Markdown back into OpenAPI?", "No. Keep the OpenAPI file as the source, and make the Markdown again when it changes."],
    ["Is it free?", "Yes. md2api is open source under the MIT licence, and you need no account."],
  ],
};
