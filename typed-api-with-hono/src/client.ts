import { hc } from "hono/client";
import type { AppType } from "./app.ts";

const baseUrl = process.env.API_URL ?? "http://localhost:3000";
const client = hc<AppType>(baseUrl);

// GET /api/books?limit=2 — query values are strings on the client side,
// the server coerces them with Zod.
const list = await client.api.books.$get({ query: { limit: "2" } });
if (list.ok) {
  const books = await list.json(); // Book[]
  console.log("first books:", books.map((b) => b.title));
}

// POST /api/books with the token from the environment.
const created = await client.api.books.$post(
  { json: { title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", year: 2017 } },
  { headers: { Authorization: `Bearer ${process.env.API_TOKEN ?? ""}` } },
);

switch (created.status) {
  case 201: {
    const book = await created.json(); // { id, title, author, year }
    console.log("created:", book.id, book.title);
    break;
  }
  case 400: {
    const { issues } = await created.json(); // field errors from Zod
    console.log("invalid:", issues);
    break;
  }
  case 401: {
    const { error } = await created.json(); // declared with ApplyGlobalResponse
    console.log("unauthorized:", error);
    break;
  }
}

// GET /api/books/:id — params are strings too.
const one = await client.api.books[":id"].$get({ param: { id: "999" } });
if (one.status === 404) {
  const { error } = await one.json();
  console.log("missing:", error);
}
