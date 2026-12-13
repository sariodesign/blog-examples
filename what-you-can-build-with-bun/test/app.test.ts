import { afterAll, describe, expect, test } from "bun:test";
import { openStore } from "../src/db";
import { startServer } from "../src/app";

const store = openStore(); // in-memory database, fresh for this file
const server = startServer(store, 0); // port 0: the OS picks a free port
const url = (path: string) => new URL(path, server.url);

afterAll(async () => {
  await server.stop(true);
  store.close();
});

describe("links API", () => {
  test("rejects an invalid URL", async () => {
    const res = await fetch(url("/api/links"), {
      method: "POST",
      body: JSON.stringify({ url: "javascript:alert(1)" }),
    });
    expect(res.status).toBe(400);
  });

  test("creates a link and redirects to it", async () => {
    const res = await fetch(url("/api/links"), {
      method: "POST",
      body: JSON.stringify({ url: "https://bun.com/docs" }),
    });
    expect(res.status).toBe(201);
    const link = await res.json();
    expect(link).toMatchObject({ url: "https://bun.com/docs", hits: 0 });

    const redirect = await fetch(url(`/l/${link.code}`), { redirect: "manual" });
    expect(redirect.status).toBe(302);
    expect(redirect.headers.get("location")).toBe("https://bun.com/docs");
    expect(store.find(link.code)?.hits).toBe(1);
  });

  test("returns 404 for an unknown code", async () => {
    const res = await fetch(url("/l/nope"), { redirect: "manual" });
    expect(res.status).toBe(404);
  });

  test("serves the bundled frontend", async () => {
    const html = await fetch(url("/")).then((r) => r.text());
    expect(html).toContain("<h1>Link shortener</h1>");
  });
});
