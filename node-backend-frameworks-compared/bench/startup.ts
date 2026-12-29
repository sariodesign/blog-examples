// pnpm bench:startup — time from spawn to the first 200 on /health, and RSS once idle.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";

const frameworks = ["express", "fastify", "nest", "hono", "elysia"];
const runs = 5;
let port = 4700;

for (const f of frameworks) {
  const times: number[] = [];
  let rssMb = 0;
  for (let i = 0; i < runs; i++) {
    const url = `http://127.0.0.1:${++port}/health`;
    const t0 = performance.now();
    const child = spawn(process.execPath, ["dist/src/serve.js", f, String(port)], { stdio: "ignore" });
    for (;;) {
      try {
        if ((await fetch(url)).ok) break;
      } catch {}
      await sleep(5);
    }
    times.push(performance.now() - t0);
    // Linux only: resident memory of the server process
    const status = readFileSync(`/proc/${child.pid}/status`, "utf8");
    rssMb = Number(/VmRSS:\s+(\d+)/.exec(status)?.[1] ?? 0) / 1024;
    child.kill();
    await sleep(100);
  }
  times.sort((a, b) => a - b);
  console.log(`${f.padEnd(8)} startup median ${Math.round(times[Math.floor(runs / 2)])} ms  idle RSS ${rssMb.toFixed(0)} MB`);
}
