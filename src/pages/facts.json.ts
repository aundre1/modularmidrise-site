// The fact register as JSON, for the "Ask the factory" assistant on the server (D17). Public facts only.
import type { APIRoute } from 'astro';
import { allFacts } from '../content/facts';
import { kit, stations, robots, gates, graveyard, partners, contact } from '../content/site';

export const GET: APIRoute = () =>
  new Response(JSON.stringify({ facts: allFacts, kit, stations, robots, gates, graveyard, partners, contact }), {
    headers: { 'content-type': 'application/json' },
  });
