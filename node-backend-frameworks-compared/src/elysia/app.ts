import { Elysia } from "elysia";
import { node } from "@elysia/node";
import { BookInput, IdParam, ListQuery, createStore, invalid, notFound } from "../shared/books.ts";

type Adapter = NonNullable<ConstructorParameters<typeof Elysia>[0]>["adapter"];

// On Bun, leave the adapter out: Elysia uses Bun.serve directly.
export function createApp(store = createStore(), adapter?: Adapter) {
  return new Elysia({ adapter })
    .onError(({ code, error, status }) => {
      if (code === "VALIDATION") {
        // error.all paths look like "/title"
        const issues = error.all.map((e) => ({
          path: String(e.path).split("/").filter(Boolean),
          message: e.message,
        }));
        return status(400, invalid(issues));
      }
      if (code === "PARSE") return status(400, { error: "Invalid JSON" });
    })
    .get("/health", () => ({ ok: true }))
    .get("/api/books", ({ query }) => store.list(query), { query: ListQuery })
    .get(
      "/api/books/:id",
      ({ params, status }) => store.get(params.id) ?? status(404, notFound),
      { params: IdParam },
    )
    .post("/api/books", ({ body, status }) => status(201, store.add(body)), { body: BookInput });
}

export async function start(port: number) {
  const app = createApp(createStore(), node());
  await new Promise<void>((resolve) => app.listen({ port, hostname: "127.0.0.1" }, () => resolve()));
  return () => app.stop();
}
