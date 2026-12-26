// pnpm start -- <framework> [port]
import { servers } from "./servers.ts";

const [name = "hono", port = "3000"] = process.argv.slice(2);
const load = servers[name];
if (!load) {
  console.error(`Unknown framework "${name}". Pick one of: ${Object.keys(servers).join(", ")}`);
  process.exit(1);
}
const { start } = await load();
await start(Number(port));
console.log(`${name} listening on http://127.0.0.1:${port}`);
