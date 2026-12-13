import { openStore } from "./db";
import { startServer } from "./app";

const store = openStore(process.env.DB_PATH ?? "links.sqlite");
const server = startServer(store, process.env.PORT ?? 3000);

console.log(`Listening on ${server.url}`);
