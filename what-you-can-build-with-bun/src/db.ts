import { Database } from "bun:sqlite";

export type Link = { code: string; url: string; hits: number; created_at: string };

export function openStore(path = ":memory:") {
  const db = new Database(path, { strict: true });
  db.run("PRAGMA journal_mode = WAL;");
  db.run(`CREATE TABLE IF NOT EXISTS links (
    code TEXT PRIMARY KEY,
    url TEXT NOT NULL,
    hits INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`);

  const insert = db.query("INSERT INTO links (code, url) VALUES ($code, $url) RETURNING *");
  const byCode = db.query("SELECT * FROM links WHERE code = $code");
  const hit = db.query("UPDATE links SET hits = hits + 1 WHERE code = $code RETURNING url");
  const latest = db.query("SELECT * FROM links ORDER BY rowid DESC LIMIT 20");

  return {
    create: (code: string, url: string) => insert.get({ code, url }) as Link,
    find: (code: string) => byCode.get({ code }) as Link | null,
    hit: (code: string) => (hit.get({ code }) as { url: string } | null)?.url ?? null,
    list: () => latest.all() as Link[],
    close: () => db.close(),
  };
}

export type Store = ReturnType<typeof openStore>;
