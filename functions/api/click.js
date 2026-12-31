/* Counts taps on Call and WhatsApp. src/app.js sends one small note per tap.
 *
 * What is kept is a daily total: the day, call / whatsapp / enquiry, which
 * number or machine, and which page. Nothing about the person is stored — no
 * address, no device, no cookie, and nothing they typed.
 *
 * The answer is always an empty 204. A fault in the counting must never be
 * something a customer can notice. */
const KINDS = new Set(['call', 'whatsapp', 'enquiry']);
// An anonymous endpoint can be fed rubbish; this stops it filling the database.
const MAX_ROWS_A_DAY = 1000;

/** The day in India, where every branch is: UTC would end it at 5:30 am. */
export const indiaDay = (ms = Date.now()) => new Date(ms + 5.5 * 3600e3).toISOString().slice(0, 10);

export async function onRequestPost({ request, env }) {
  const done = new Response(null, { status: 204 });
  try {
    if (!env.CLICKS) return done;
    // only from this site's own pages
    if (new URL(request.headers.get('origin')).host !== new URL(request.url).host) return done;
    const body = await request.text();
    if (body.length > 400) return done;
    const { kind, about = '', page } = JSON.parse(body);
    if (!KINDS.has(kind) || !/^\+?[a-z0-9-]{0,60}$/.test(about) || !/^\/[a-z0-9/-]{0,80}$/.test(page)) return done;
    const day = indiaDay();
    await env.CLICKS.prepare(
      `INSERT INTO clicks (day, kind, about, page, n)
       SELECT ?1, ?2, ?3, ?4, 1
       WHERE (SELECT COUNT(*) FROM clicks WHERE day = ?1) < ${MAX_ROWS_A_DAY}
       ON CONFLICT (day, kind, about, page) DO UPDATE SET n = n + 1`,
    ).bind(day, kind, about, page).run();
  } catch (e) {
    console.error('click not counted', e);
  }
  return done;
}
