import { handleAsNodeRequest } from "cloudflare:node";
import { env } from "cloudflare:workers";
import { startApi } from "./app.js";
import { Config } from "./config.js";
import type { Env } from "./env.js";
import type { HttpTool } from "./find-tool.js";
import { Gateway } from "./gateway.js";
import { SessionsService } from "./sessions.service.js";
import { SharesService } from "./shares.service.js";

export { ShareList, SharedFile } from "./shared-file.js";
export { UserSession } from "./user-session.js";

const API_PORT = 3000;
const bindings = env as unknown as Env;
const config = new Config(bindings);
const sessions = new SessionsService(bindings.SESSIONS);
await startApi(config, sessions, new SharesService(bindings.SHARED, bindings.SHARE_LISTS), {
  format: async () => (await bindings.ASSETS.fetch(new Request(`${config.origin}/llms-full.txt`))).text(),
  manual: async () => ((await (await bindings.ASSETS.fetch(new Request(`${config.origin}/utcp.json`))).json()) as { tools: HttpTool[] }).tools,
  ask: async (request) => {
    // Such as https://md2slides.cybertechmind.com, which is the same Worker.
    const { hostname } = new URL(request.url);
    const product = config.products.find((p) => hostname.startsWith(`md2${p.id}.`));
    if (!product) throw new Error(`No product is at ${hostname}`);
    return product.service.fetch(request);
  },
  limit: bindings.PAGES_LIMIT ?? null,
}, API_PORT);
const gateway = new Gateway(config, sessions, bindings.ASSETS, (request) => handleAsNodeRequest(API_PORT, request));

export default {
  fetch: (request) => gateway.handle(request),
} satisfies ExportedHandler<Env>;
