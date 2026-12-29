// pnpm bench [seconds]
// Each server runs in its own child process; autocannon runs here.
// Numbers depend heavily on the machine: compare them with each other, not with other posts.
import { spawn, type ChildProcess } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import autocannon from "autocannon";

const seconds = Number(process.argv[2] ?? 10);
const targets: { name: string; cmd: string; args: string[] }[] = [
  ...["express", "fastify", "nest", "hono", "elysia"].map((f) => ({
    name: `${f} (node)`,
    cmd: process.execPath,
    args: ["dist/src/serve.js", f],
  })),
  { name: "hono (bun)", cmd: "bun", args: ["dist/src/bun.js", "hono"] },
  { name: "elysia (bun)", cmd: "bun", args: ["dist/src/bun.js", "elysia"] },
];

const scenarios = [
  { label: "GET /api/books/1", path: "/api/books/1" },
  {
    label: "POST /api/books",
    path: "/api/books",
    method: "POST" as const,
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "Bench", author: "Autocannon", year: 2026 }),
  },
];

async function waitFor(url: string) {
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {}
    await sleep(100);
  }
  throw new Error(`Server at ${url} did not start`);
}

const rows: string[] = [];
let port = 4500;
for (const t of targets) {
  const url = `http://127.0.0.1:${++port}`;
  let child: ChildProcess;
  try {
    child = spawn(t.cmd, [...t.args, String(port)], { stdio: "ignore" });
    await waitFor(`${url}/health`);
  } catch (err) {
    console.log(`skip ${t.name}: ${(err as Error).message}`);
    continue;
  }
  for (const s of scenarios) {
    // short warm-up so the JIT has seen the route
    await autocannon({ url: url + s.path, ...s, duration: 2, connections: 50 });
    const r = await autocannon({ url: url + s.path, ...s, duration: seconds, connections: 50 });
    const row = `${t.name.padEnd(14)} ${s.label.padEnd(18)} ${String(Math.round(r.requests.average)).padStart(7)} req/s  p99 ${r.latency.p99} ms  errors ${r.errors + r.non2xx}`;
    console.log(row);
    rows.push(row);
  }
  child.kill();
  await sleep(300);
}
