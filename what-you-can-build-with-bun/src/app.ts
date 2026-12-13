import type { Store } from "./db";
import homepage from "../public/index.html";

const randomCode = () => crypto.randomUUID().slice(0, 6);

function parseUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

export function startServer(store: Store, port: number | string = 3000) {
  return Bun.serve({
    port,
    development: process.env.NODE_ENV !== "production",
    routes: {
      "/": homepage,
      "/api/health": new Response("ok"),
      "/api/links": {
        GET: () => Response.json(store.list()),
        POST: async (req) => {
          const body = await req.json().catch(() => null);
          const url = parseUrl(body?.url);
          if (!url) return Response.json({ error: "A valid http(s) URL is required" }, { status: 400 });
          return Response.json(store.create(randomCode(), url), { status: 201 });
        },
      },
      "/api/links/:code": (req) => {
        const link = store.find(req.params.code);
        return link ? Response.json(link) : Response.json({ error: "Not found" }, { status: 404 });
      },
      "/l/:code": (req) => {
        const url = store.hit(req.params.code);
        return url ? Response.redirect(url, 302) : new Response("Not found", { status: 404 });
      },
    },
    fetch() {
      return new Response("Not found", { status: 404 });
    },
  });
}
