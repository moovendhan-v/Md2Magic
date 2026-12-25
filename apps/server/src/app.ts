import "reflect-metadata";
import { Module, type DynamicModule } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AuthController } from "./auth.controller.js";
import { Config } from "./config.js";
import { Gateway } from "./gateway.js";
import { GitHubService } from "./github.service.js";
import { HubController } from "./hub.controller.js";
import { SessionsService } from "./sessions.service.js";

@Module({})
export class AppModule {
  static with(config: Config): DynamicModule {
    return {
      module: AppModule,
      controllers: [AuthController, HubController],
      providers: [{ provide: Config, useValue: config }, GitHubService, SessionsService, Gateway],
    };
  }
}

export async function createApp(config: Config, options: { logger?: false } = {}) {
  // No body parser: request bodies have to reach the products untouched.
  const app = await NestFactory.create<NestExpressApplication>(AppModule.with(config), { bodyParser: false, ...options });
  app.disable("x-powered-by");
  const gateway = app.get(Gateway);
  app.use(gateway.handle);
  gateway.listen(app.getHttpServer());
  app.enableShutdownHooks();
  return app;
}
