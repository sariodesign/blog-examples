import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { GREETING, API_TOKEN } from 'astro:env/server';

export const prerender = false;

export const GET: APIRoute = async ({ locals }) => {
  const visits = Number((await env.VISITS.get('count')) ?? '0');

  // Work that can finish after the response is sent.
  locals.cfContext.waitUntil(Promise.resolve(console.log('info requested')));

  return Response.json({
    greeting: GREETING,
    // Never return a secret: only show that it is configured.
    hasToken: API_TOKEN.length > 0,
    visits,
  });
};
