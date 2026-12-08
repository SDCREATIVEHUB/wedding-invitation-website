// Guest invitation pages: serve invite.html with proper link-preview tags (WhatsApp does not run JavaScript,
// so the names and picture must be in the HTML it downloads). Falls back to the plain page on any problem.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = s => String(s || '').replace(/(^|[\s\-'’.])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

export async function onRequest({ request, env, params }) {
  const url = new URL(request.url);
  const page = await env.ASSETS.fetch(new Request(new URL('/invite', url), { headers: request.headers }));
  const [slug, key] = Array.isArray(params.path) ? params.path : [params.path];
  let title = "You're invited", desc = 'Tap to open your invitation.';
  try {
    if (slug && key) {
      const s = await env.DB.prepare('SELECT data FROM sites WHERE slug=?').bind(slug).first();
      const d = s && JSON.parse(s.data);
      if (d && d.groups.some(g => g.key === key) && (d.bride || d.groom)) {
        title = `${cap(d.bride)} & ${cap(d.groom)} are getting married`;
        desc = "You're invited. Tap to open your invitation.";
      }
    }
  } catch (e) { /* keep the generic text */ }
  const img = `${url.origin}/art/og.jpg`;
  const tags = `<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">` +
    `<meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">` +
    `<meta name="twitter:card" content="summary_large_image"><meta name="description" content="${esc(desc)}">`;
  const out = new HTMLRewriter()
    .on('title', { element(e) { e.setInnerContent(title); } })
    .on('head', { element(e) { e.append(tags, { html: true }); } })
    .transform(page);
  const h = new Headers(out.headers); h.set('cache-control', 'no-store');
  return new Response(out.body, { status: page.status, headers: h });
}
