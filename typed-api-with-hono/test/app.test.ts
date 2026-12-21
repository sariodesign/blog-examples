import assert from "node:assert/strict";
import { before, test } from "node:test";
import { testClient } from "hono/testing";
import { app, type AppType } from "../src/app.ts";

// testClient gives the same typed client as hc, but calls app.fetch
// directly: no server, no port. The cast adds the global 401/500 responses
// declared in AppType, which `typeof app` does not know about.
const client = testClient(app as AppType);
const auth = { headers: { Authorization: "Bearer test-token" } };

before(() => {
  process.env.API_TOKEN = "test-token";
});

test("lists books with a coerced, bounded limit", async () => {
  const res = await client.api.books.$get({ query: { limit: "2" } });
  assert.equal(res.status, 200);
  if (res.status === 200) assert.equal((await res.json()).length, 2);
});

test("rejects an out-of-range query with field errors", async () => {
  const res = await client.api.books.$get({ query: { limit: "500" } });
  assert.equal(res.status, 400);
  if (res.status === 400) assert.ok((await res.json()).issues.limit);
});

test("returns a typed 404 for a missing book", async () => {
  const res = await client.api.books[":id"].$get({ param: { id: "999" } });
  assert.equal(res.status, 404);
  if (res.status === 404) assert.equal((await res.json()).error, "Book not found");
});

test("requires a bearer token to create a book", async () => {
  const res = await client.api.books.$post({ json: { title: "X", author: "Y", year: 2020 } });
  assert.equal(res.status, 401);
  if (res.status === 401) assert.equal(typeof (await res.json()).error, "string");
});

test("validates the JSON body", async () => {
  const res = await client.api.books.$post(
    // @ts-expect-error year must be a number: the client type catches it first
    { json: { title: "", author: "Y", year: "2020" } },
    auth,
  );
  assert.equal(res.status, 400);
  if (res.status === 400) {
    const { issues } = await res.json();
    assert.ok(issues.title && issues.year);
  }
});

test("creates a book and reads it back", async () => {
  const res = await client.api.books.$post(
    { json: { title: "Tidy First?", author: "Kent Beck", year: 2023 } },
    auth,
  );
  assert.equal(res.status, 201);
  if (res.status !== 201) return;
  const book = await res.json();
  const again = await client.api.books[":id"].$get({ param: { id: String(book.id) } });
  assert.deepEqual(await again.json(), book);
});

test("adds a request id header and reports the runtime", async () => {
  const res = await client.index.$get();
  assert.ok(res.headers.get("x-request-id"));
  assert.equal(res.status, 200);
  if (res.status === 200) assert.equal((await res.json()).runtime, "node");
});

test("unknown routes return JSON 404", async () => {
  const res = await app.request("/nope");
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), { error: "Not found" });
});
