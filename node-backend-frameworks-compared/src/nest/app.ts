import { NestFactory } from "@nestjs/core";
import { BadRequestException, StandardSchemaValidationPipe } from "@nestjs/common";
import { AppModule } from "./books.ts";
import { invalid } from "../shared/books.ts";

export async function createApp() {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.useGlobalPipes(
    new StandardSchemaValidationPipe({
      // Same 400 body as the other four apps.
      exceptionFactory: (issues) => new BadRequestException(invalid(issues)),
    }),
  );
  return app;
}

export async function start(port: number) {
  const app = await createApp();
  await app.listen(port, "127.0.0.1");
  return () => app.close();
}
