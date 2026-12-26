import express, { type ErrorRequestHandler } from "express";
import { BookInput, IdParam, ListQuery, createStore, invalid, notFound } from "../shared/books.ts";

export function createApp(store = createStore()) {
  const app = express();
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.get("/api/books", (req, res) => {
    const query = ListQuery.safeParse(req.query);
    if (!query.success) return res.status(400).json(invalid(query.error.issues));
    res.json(store.list(query.data));
  });

  app.get("/api/books/:id", (req, res) => {
    const param = IdParam.safeParse(req.params);
    if (!param.success) return res.status(400).json(invalid(param.error.issues));
    const book = store.get(param.data.id);
    if (!book) return res.status(404).json(notFound);
    res.json(book);
  });

  app.post("/api/books", (req, res) => {
    const body = BookInput.safeParse(req.body);
    if (!body.success) return res.status(400).json(invalid(body.error.issues));
    res.status(201).json(store.add(body.data));
  });

  // Malformed JSON from express.json() lands here.
  const onError: ErrorRequestHandler = (err, _req, res, _next) => {
    const status = err.status ?? 500;
    res.status(status).json({ error: status === 400 ? "Invalid JSON" : "Internal error" });
  };
  app.use(onError);

  return app;
}

export async function start(port: number) {
  const server = createApp().listen(port, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  return () => new Promise<void>((resolve) => server.close(() => resolve()));
}
