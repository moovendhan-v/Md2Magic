import { Logger } from "@nestjs/common";
import { createApp } from "./app.js";
import { Config } from "./config.js";

const config = new Config();
const app = await createApp(config);
await app.listen(config.port, config.bind);

const log = new Logger("Md2Magic");
log.log(`Hub     ${config.origin}`);
for (const p of config.products) log.log(`${p.id.padEnd(7)} ${p.origin}  (from ${p.upstream})`);
if (!config.authConfigured) log.warn("GitHub sign-in is off: set GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET and SESSION_SECRET in .env");
