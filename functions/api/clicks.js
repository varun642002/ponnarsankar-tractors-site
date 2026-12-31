/* The totals behind /clicks. Needs the key: this is the shop's business, not
 * the public's. */
import { branches, business, products } from '../../src/data.mjs';
import { indiaDay } from './click.js';

const sha = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
/** Compared as digests, so the time taken says nothing about the key. */
async function allowed(request, env) {
  if (!env.STATS_KEY) return false;
  const [a, b] = await Promise.all([
    sha(request.headers.get('authorization') || ''), sha(`Bearer ${env.STATS_KEY}`),
  ]);
  return a.reduce((d, x, i) => d | (x ^ b[i]), 0) === 0;
}

// the same rule as modelId in src/layout.mjs, which needs the disk and so
// cannot be imported here
const idOf = (name) => 'm-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** "+918807650277" and "m-bull-power" mean nothing to a reader. */
export function label(about) {
  if (!about) return '';
  if (/^\+?\d+$/.test(about)) {
    const all = [...branches.flatMap((b) => b.phones.map((p) => [p, b.name])), ...business.phones.map((p) => [p, 'Head office'])];
    const hit = all.find(([p]) => p.raw === about);
    return hit ? `${hit[1]} · ${hit[0].display}` : about;
  }
  return products.find((p) => p.slug === about)?.name
    ?? products.flatMap((p) => p.models).find((m) => idOf(m.name) === about)?.name
    ?? about;
}

export async function onRequestGet({ request, env }) {
  const headers = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' };
  if (!(await allowed(request, env))) return Response.json({ error: 'key' }, { status: 401, headers });
  const asked = Number(new URL(request.url).searchParams.get('days'));
  const days = [7, 30, 90].includes(asked) ? asked : 30;
  const from = indiaDay(Date.now() - (days - 1) * 864e5);
  const [byDay, byAbout, byPage] = (await env.CLICKS.batch([
    'SELECT day, kind, SUM(n) AS n FROM clicks WHERE day >= ?1 GROUP BY day, kind ORDER BY day DESC',
    "SELECT kind, about, SUM(n) AS n FROM clicks WHERE day >= ?1 AND about <> '' GROUP BY kind, about ORDER BY n DESC LIMIT 60",
    'SELECT page, SUM(n) AS n FROM clicks WHERE day >= ?1 GROUP BY page ORDER BY n DESC LIMIT 20',
  ].map((q) => env.CLICKS.prepare(q).bind(from)))).map((r) => r.results);
  return Response.json({ days, byDay, byPage, byAbout: byAbout.map((r) => ({ ...r, label: label(r.about) })) }, { headers });
}
