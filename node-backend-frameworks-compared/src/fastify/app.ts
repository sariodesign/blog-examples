import Fastify, { type FastifyError } from "fastify";
import {
  hasZodFastifySchemaValidationErrors,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "@fastify/type-provider-zod";
import { BookInput, IdParam, ListQuery, createStore, invalid, notFound } from "../shared/books.ts";

export function createApp(store = createStore()) {
  const app = Fastify().withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.setErrorHandler((err: FastifyError, _req, reply) => {
    if (hasZodFastifySchemaValidationErrors(err)) {
      // "/title" -> ["title"]
      const issues = err.validation.map((v) => ({
        path: v.instancePath.split("/").filter(Boolean),
        message: v.message ?? "Invalid value",
      }));
      return reply.code(400).send(invalid(issues));
    }
    const status = err.statusCode ?? 500;
    return reply.code(status).send({ error: status === 400 ? "Invalid JSON" : "Internal error" });
  });

  app.get("/health", async () => ({ ok: true }));

  app.get("/api/books", { schema: { querystring: ListQuery } }, async (req) => {
    return store.list(req.query);
  });

  app.get("/api/books/:id", { schema: { params: IdParam } }, async (req, reply) => {
    const book = store.get(req.params.id);
    if (!book) return reply.code(404).send(notFound);
    return book;
  });

  app.post("/api/books", { schema: { body: BookInput } }, async (req, reply) => {
    return reply.code(201).send(store.add(req.body));
  });

  return app;
}

export async function start(port: number) {
  const app = createApp();
  await app.listen({ port, host: "127.0.0.1" });
  return () => app.close();
}
