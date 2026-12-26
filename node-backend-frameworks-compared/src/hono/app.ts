import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { serve } from "@hono/node-server";
import { zValidator } from "@hono/zod-validator";
import { BookInput, IdParam, ListQuery, createStore, invalid, notFound } from "../shared/books.ts";

export function createApp(store = createStore()) {
  const app = new Hono();
  // zValidator throws HTTPException(400) on malformed JSON; answer with JSON, not text.
  app.onError((err, c) => {
    if (err instanceof HTTPException && err.status === 400) return c.json({ error: "Invalid JSON" }, 400);
    return c.json({ error: "Internal error" }, 500);
  });

  return app
    .get("/health", (c) => c.json({ ok: true }, 200))
    .get(
      "/api/books",
      zValidator("query", ListQuery, (r, c) => {
        if (!r.success) return c.json(invalid(r.error.issues), 400);
      }),
      (c) => c.json(store.list(c.req.valid("query")), 200),
    )
    .get(
      "/api/books/:id",
      zValidator("param", IdParam, (r, c) => {
        if (!r.success) return c.json(invalid(r.error.issues), 400);
      }),
      (c) => {
        const book = store.get(c.req.valid("param").id);
        if (!book) return c.json(notFound, 404);
        return c.json(book, 200);
      },
    )
    .post(
      "/api/books",
      zValidator("json", BookInput, (r, c) => {
        if (!r.success) return c.json(invalid(r.error.issues), 400);
      }),
      (c) => c.json(store.add(c.req.valid("json")), 201),
    );
}

export async function start(port: number) {
  const app = createApp();
  const server = await new Promise<ReturnType<typeof serve>>((resolve) => {
    const s = serve({ fetch: app.fetch, port, hostname: "127.0.0.1" }, () => resolve(s));
  });
  return () => new Promise<void>((resolve) => server.close(() => resolve()));
}
