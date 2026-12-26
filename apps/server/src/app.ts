import "reflect-metadata";
import { Module, type DynamicModule } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AuthController } from "./auth.controller.js";
import { Config } from "./config.js";
import { GitHubService } from "./github.service.js";
import { HubController } from "./hub.controller.js";
import { PagesController, Tools } from "./pages.controller.js";
import { SessionsService } from "./sessions.service.js";
import { SharesController } from "./shares.controller.js";
import { SharesService } from "./shares.service.js";

@Module({})
export class AppModule {
  static with(config: Config, sessions: SessionsService, shares: SharesService, tools: Tools): DynamicModule {
    return {
      module: AppModule,
      controllers: [AuthController, HubController, SharesController, PagesController],
      providers: [{ provide: Config, useValue: config }, { provide: SessionsService, useValue: sessions }, { provide: SharesService, useValue: shares }, { provide: Tools, useValue: tools }, GitHubService],
    };
  }
}

/** The hub's API. The port is only a name here: Cloudflare hands requests over by it. */
export async function startApi(config: Config, sessions: SessionsService, shares: SharesService, tools: Tools, port: number) {
  const app = await NestFactory.create<NestExpressApplication>(AppModule.with(config, sessions, shares, tools), { bodyParser: false, logger: ["error", "warn"] });
  app.disable("x-powered-by");
  await app.listen(port);
}
