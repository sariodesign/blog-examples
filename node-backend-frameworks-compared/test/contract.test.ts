// The same HTTP assertions, run against each framework on a real port.
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { servers, type Stop } from "../src/servers.ts";

let nextPort = 4100;

for (const [name, load] of Object.entries(servers)) {
  describe(name, () => {
    const port = ++nextPort;
    const base = `http://127.0.0.1:${port}`;
    let stop: Stop;
    before(async () => {
      const { start } = await load();
      stop = await start(port);
    });
    after(() => stop());

    const post = (body: string) =>
      fetch(`${base}/api/books`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
      });

    test("GET /health", async () => {
      const res = await fetch(`${base}/health`);
      assert.equal(res.status, 200);
      assert.deepEqual(await res.json(), { ok: true });
    });

    test("GET /api/books coerces and applies limit", async () => {
      const res = await fetch(`${base}/api/books?limit=1`);
      assert.equal(res.status, 200);
      const books = await res.json();
      assert.equal(books.length, 1);
      assert.equal(books[0].title, "Refactoring");
    });

    test("GET /api/books rejects a bad limit", async () => {
      const res = await fetch(`${base}/api/books?limit=500`);
      assert.equal(res.status, 400);
      const body = await res.json();
      assert.equal(body.error, "Invalid request");
      assert.ok(body.issues.limit);
    });

    test("GET /api/books/:id", async () => {
      const res = await fetch(`${base}/api/books/2`);
      assert.equal(res.status, 200);
      assert.equal((await res.json()).id, 2);
    });

    test("GET /api/books/:id returns 404", async () => {
      const res = await fetch(`${base}/api/books/999`);
      assert.equal(res.status, 404);
      assert.deepEqual(await res.json(), { error: "Book not found" });
    });

    test("GET /api/books/:id rejects a non-numeric id", async () => {
      const res = await fetch(`${base}/api/books/abc`);
      assert.equal(res.status, 400);
      assert.ok((await res.json()).issues.id);
    });

    test("POST /api/books creates a book", async () => {
      const res = await post(JSON.stringify({ title: " Clean Code ", author: "Robert Martin", year: 2008 }));
      assert.equal(res.status, 201);
      const book = await res.json();
      assert.equal(book.id, 3);
      assert.equal(book.title, "Clean Code"); // trimmed by the schema
    });

    test("POST /api/books validates the body", async () => {
      const res = await post(JSON.stringify({ title: "", author: "X", year: "2020" }));
      assert.equal(res.status, 400);
      const body = await res.json();
      assert.equal(body.error, "Invalid request");
      assert.deepEqual(Object.keys(body.issues).sort(), ["title", "year"]);
    });

    test("POST /api/books rejects malformed JSON", async () => {
      const res = await post("{ nope");
      assert.equal(res.status, 400);
    });
  });
}
