import { app } from "./app.ts";

// Bun serves the default export: an object with `fetch` (and optionally `port`).
export default {
  port: Number(process.env.PORT ?? 3000),
  fetch: app.fetch,
};
