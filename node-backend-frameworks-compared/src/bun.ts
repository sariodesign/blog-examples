// Bun entry for the two fetch-based frameworks: bun dist/src/bun.js <elysia|hono> [port]
import { createApp as elysia } from "./elysia/app.ts";
import { createApp as hono } from "./hono/app.ts";
import { createStore } from "./shared/books.ts";

const [name = "elysia", port = "3000"] = process.argv.slice(2);
if (name === "elysia") {
  // No adapter: Elysia uses Bun's native server.
  elysia(createStore()).listen({ port: Number(port), hostname: "127.0.0.1" });
} else {
  // @ts-ignore Bun global, not in @types/node
  Bun.serve({ port: Number(port), hostname: "127.0.0.1", fetch: hono().fetch });
}
console.log(`${name} on Bun listening on http://127.0.0.1:${port}`);
