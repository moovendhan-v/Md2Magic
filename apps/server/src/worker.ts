import { handleAsNodeRequest } from "cloudflare:node";
import { env } from "cloudflare:workers";
import { startApi } from "./app.js";
import { Config } from "./config.js";
import type { Env } from "./env.js";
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
  limit: bindings.PAGES_LIMIT ?? null,
}, API_PORT);
const gateway = new Gateway(config, sessions, bindings.ASSETS, (request) => handleAsNodeRequest(API_PORT, request));

export default {
  fetch: (request) => gateway.handle(request),
} satisfies ExportedHandler<Env>;
