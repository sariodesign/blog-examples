import { Hono } from "hono";
import { env, getRuntimeKey } from "hono/adapter";
import { bearerAuth } from "hono/bearer-auth";
import type { ApplyGlobalResponse } from "hono/client";
import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";
import { logger } from "hono/logger";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { createStore } from "./store.ts";

// --- Schemas ---------------------------------------------------------------

const BookInput = z.object({
  title: z.string().trim().min(1).max(200),
  author: z.string().trim().min(1).max(100),
  year: z.int().min(1450).max(2100),
});

const ListQuery = z.object({
  author: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

const IdParam = z.object({
  id: z.coerce.number().int().positive(),
});

// --- Middleware ------------------------------------------------------------

type AppEnv = {
  Variables: { requestId: string };
};

// A typed custom middleware: handlers can read c.var.requestId.
const requestId = createMiddleware<AppEnv>(async (c, next) => {
  const id = c.req.header("x-request-id") ?? crypto.randomUUID();
  c.set("requestId", id);
  await next();
  c.header("x-request-id", id);
});

// env() reads process.env on Node and Bun, and the Worker bindings on
// Cloudflare: one line instead of three runtime-specific ones.
const requireToken = bearerAuth({
  verifyToken: (token, c) => {
    const { API_TOKEN } = env<{ API_TOKEN?: string }>(c);
    return Boolean(API_TOKEN) && token === API_TOKEN;
  },
});

// Same 400 shape for every validation error, whatever the target.
const invalid = <T>(error: z.core.$ZodError<T>) => ({
  error: "Invalid request",
  issues: z.flattenError(error).fieldErrors,
});

// --- Routes ----------------------------------------------------------------

const store = createStore([
  { title: "Refactoring", author: "Martin Fowler", year: 2018 },
  { title: "A Philosophy of Software Design", author: "John Ousterhout", year: 2018 },
  { title: "The Pragmatic Programmer", author: "David Thomas, Andrew Hunt", year: 2019 },
]);

const books = new Hono<AppEnv>()
  .get(
    "/",
    zValidator("query", ListQuery, (r, c) => {
      if (!r.success) return c.json(invalid(r.error), 400);
    }),
    (c) => {
      const query = c.req.valid("query");
      return c.json(store.list(query), 200);
    },
  )
  .get(
    "/:id",
    zValidator("param", IdParam, (r, c) => {
      if (!r.success) return c.json(invalid(r.error), 400);
    }),
    (c) => {
      const book = store.get(c.req.valid("param").id);
      if (!book) return c.json({ error: "Book not found" }, 404);
      return c.json(book, 200);
    },
  )
  .post(
    "/",
    requireToken,
    zValidator("json", BookInput, (r, c) => {
      if (!r.success) return c.json(invalid(r.error), 400);
    }),
    (c) => {
      const book = store.add(c.req.valid("json"));
      return c.json(book, 201);
    },
  );

export const app = new Hono<AppEnv>()
  .use(logger())
  .use(requestId)
  .get("/", (c) => c.json({ runtime: getRuntimeKey(), requestId: c.var.requestId }, 200))
  .route("/api/books", books);

// Errors thrown anywhere (bearerAuth throws a 401 HTTPException) end up here.
app.onError((err, c) => {
  if (err instanceof HTTPException) {
    return c.json({ error: err.message || "Unauthorized" }, err.status);
  }
  console.error(err);
  return c.json({ error: "Internal Server Error" }, 500);
});

app.notFound((c) => c.json({ error: "Not found" }, 404));

// onError responses are not inferred from the code, so declare them for the client.
export type AppType = ApplyGlobalResponse<
  typeof app,
  {
    401: { json: { error: string } };
    500: { json: { error: string } };
  }
>;
