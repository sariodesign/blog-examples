// One registry so tests, benchmarks and `pnpm start` treat every framework the same way.
// Lazy imports: a server process loads only its own framework.
export type Stop = () => Promise<unknown> | unknown;
type Start = (port: number) => Promise<Stop>;

export const servers: Record<string, () => Promise<{ start: Start }>> = {
  express: () => import("./express/app.ts"),
  fastify: () => import("./fastify/app.ts"),
  nest: () => import("./nest/app.ts"),
  hono: () => import("./hono/app.ts"),
  elysia: () => import("./elysia/app.ts"),
};
