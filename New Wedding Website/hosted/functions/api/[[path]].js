// Single router for the whole API. Cloudflare Pages Function.
// Bindings: DB (D1), PHOTOS (R2). Vars: ACCESS_CODES, MAX_SITES_PER_CODE.

const ALNUM = 'abcdefghjkmnpqrstuvwxyz23456789'; // no look-alike characters
const rand = (n, a = ALNUM) => {
  const b = crypto.getRandomValues(new Uint8Array(n));
  return [...b].map(x => a[x % a.length]).join('');
};
const json = (o, s = 200, h = {}) =>
  new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...h } });
const bad = (m, s = 400) => json({ error: m }, s);

// LIMITS: keep in step with LIMITS in public/index.html and public/invite.html
const MAX = { events: 6, groups: 4, photos: 12, photoAbuse: 20, name: 30, msg: 300, evName: 40, venue: 60, addr: 100, dress: 40, group: 40, guest: 60, note: 200, party: 10, rsvpPerMin: 20 };
// Remove control characters and angle brackets; keep newlines only where allowed.
const clip = (v, n, nl) => String(v ?? '').replace(nl ? /[\u0000-\u0009\u000B-\u001F\u007F<>]/g : /[\u0000-\u001F\u007F<>]/g, '').slice(0, n);
const realDate = d => { if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false; const x = new Date(d + 'T00:00:00Z'); return !isNaN(x) && x.toISOString().slice(0, 10) === d && +d.slice(0, 4) >= 2000 && +d.slice(0, 4) <= 2100; };
const realTime = t => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
const DEFAULT_DATA = () => {
  const d = new Date(); d.setMonth(d.getMonth() + 4);
  const day = n => { const x = new Date(d); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const ev = (name, n, time, dress) => ({ id: rand(6), name, date: day(n), time, venue: '', addr: '', dress });
  const events = [ev('Welcome Dinner', 0, '19:00', ''), ev('Wedding Ceremony', 1, '16:00', ''), ev('Reception & Dinner', 1, '20:00', ''), ev('Farewell Brunch', 2, '11:00', '')];
  const ids = events.map(e => e.id);
  const g = (name, ev) => ({ id: rand(6), key: rand(8), name, ev, show: false }); // group names are private labels until the buyer ticks "show on the invitation"
  return {
    bride: '', groom: '', msg: 'Together with our families, we joyfully invite you to celebrate the beginning of our forever.',
    events, main: ids[1], // the wedding ceremony is the main event (hero date, countdown, Save the Date)
    groups: [g('Family & Close Friends', ids), g('Friends', ids.slice(0, 2)), g('Colleagues', ids.slice(2)), g('Extended Family', [ids[1]])],
    photos: [], focus: {}
  };
};

// Keep only known fields, with sane limits. Never trust the browser.
function sanitize(inp, prev, siteId) {
  const evCap = Math.max(MAX.events, (prev.events || []).length); // sites saved before the limit keep working
  const events = (Array.isArray(inp.events) ? inp.events : []).filter(e => e && typeof e === 'object').slice(0, evCap).map(e => ({
    id: clip(e.id, 12) || rand(6), name: clip(e.name, MAX.evName), date: realDate(e.date) ? e.date : '',
    time: realTime(e.time) ? e.time : '12:00', venue: clip(e.venue, MAX.venue), addr: clip(e.addr, MAX.addr), dress: clip(e.dress, MAX.dress)
  }));
  const evIds = new Set(events.map(e => e.id));
  const prevKeys = Object.fromEntries((prev.groups || []).map(g => [g.id, g.key]));
  const groups = (Array.isArray(inp.groups) ? inp.groups : []).filter(g => g && typeof g === 'object').slice(0, MAX.groups).map(g => {
    const id = clip(g.id, 12) || rand(6);
    return { id, key: prevKeys[id] || rand(8), name: clip(g.name, MAX.group), show: g.show === undefined ? true : !!g.show, ev: (Array.isArray(g.ev) ? g.ev : []).filter(x => evIds.has(x)) }; // key is server-owned
  });
  const photos = (Array.isArray(inp.photos) ? inp.photos : []).filter(k => typeof k === 'string' && k.startsWith(siteId + '/') && /^[\w-]+\/[\w.-]+$/.test(k)).slice(0, MAX.photos);
  const focus = {};
  for (const k of photos) { const v = inp.focus && inp.focus[k]; if (Array.isArray(v) && v.length === 2) { const x = Number(v[0]), y = Number(v[1]); if (isFinite(x) && isFinite(y)) focus[k] = [Math.max(0, Math.min(100, Math.round(x))), Math.max(0, Math.min(100, Math.round(y)))]; } }
  return { bride: clip(inp.bride, MAX.name), groom: clip(inp.groom, MAX.name), msg: clip(inp.msg, MAX.msg, true), events, main: evIds.has(inp.main) ? inp.main : '', groups, photos, focus };
}

const slugify = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

async function siteByToken(env, token) {
  if (!token || token.length < 20) return null;
  return env.DB.prepare('SELECT * FROM sites WHERE token=?').bind(token).first();
}

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const p = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
  const m = request.method;
  try {
    // ---- buyer enters access code -> new site
    if (m === 'POST' && p[0] === 'claim') {
      const { code } = await request.json();
      const c = clip(code, 40).trim().toUpperCase();
      const ok = (env.ACCESS_CODES || '').split(',').map(x => x.trim().toUpperCase()).filter(Boolean);
      if (!c || !ok.includes(c)) return bad('That code is not right. Please check your PDF.', 403);
      const max = 100; // sites one access code may create. One shared code is printed in the Etsy PDF, so this is the total for ALL buyers using it; rotate the code (and swap the PDF) when it nears this number.
      const { n } = await env.DB.prepare('SELECT COUNT(*) n FROM sites WHERE code=?').bind(c).first();
      if (n >= max) return bad('This code has already been used. Please contact us for help.', 403);
      const now = Date.now(); let id = '', token = '', passcode = '';
      for (let i = 0; i < 6 && !passcode; i++) { // passcode/token/slug are UNIQUE: on a rare clash, draw fresh values and try again
        const nid = rand(10), ntok = rand(32), npc = rand(2, 'ABCDEFGHJKMNPQRSTUVWXYZ') + '-' + rand(4, '23456789');
        try {
          await env.DB.prepare('INSERT INTO sites(id,token,passcode,code,data,created_at,updated_at) VALUES(?,?,?,?,?,?,?)')
            .bind(nid, ntok, npc, c, JSON.stringify(DEFAULT_DATA()), now, now).run();
          id = nid; token = ntok; passcode = npc;
        } catch (e) { if (!/UNIQUE|constraint/i.test(String(e && e.message))) throw e; }
      }
      if (!passcode) return bad('Something went wrong. Please try again.', 500);
      return json({ token, passcode });
    }

    // ---- resume with passcode or full edit link
    if (m === 'POST' && p[0] === 'resume') {
      const { text } = await request.json();
      const t = clip(text, 300).trim();
      const fromLink = t.match(/edit=([a-z0-9]{20,})/i);
      const row = fromLink
        ? await env.DB.prepare('SELECT token FROM sites WHERE token=?').bind(fromLink[1]).first()
        : await env.DB.prepare('SELECT token FROM sites WHERE passcode=?').bind(t.toUpperCase().replace(/\s/g, '')).first();
      if (!row) return bad('We could not find that. Please check and try again.', 404);
      return json({ token: row.token });
    }

    // ---- editor: load / save
    if (p[0] === 'site' && p[1]) {
      const s = await siteByToken(env, p[1]);
      if (!s) return bad('Not found', 404);
      const prev = JSON.parse(s.data);
      if (m === 'GET') return json({ data: prev, passcode: s.passcode, slug: s.slug });
      if (m === 'PUT') {
        const raw = await request.text();
        if (raw.length > 60000) return bad('Too much data');
        let body; try { body = JSON.parse(raw); } catch (e) { return bad('Invalid data'); }
        const inp = body && typeof body.data === 'object' && body.data ? body.data : null;
        if (!inp) return bad('Invalid data');
        if (Array.isArray(inp.events) && inp.events.length > Math.max(MAX.events, (prev.events || []).length)) return bad(`You can add up to ${MAX.events} events`);
        if (Array.isArray(inp.groups) && inp.groups.length > MAX.groups) return bad(`You can have up to ${MAX.groups} groups`);
        if (Array.isArray(inp.photos) && inp.photos.length > MAX.photos) return bad(`You can add up to ${MAX.photos} photos`);
        const data = sanitize(inp, prev, s.id);
        let slug = s.slug;
        if (!slug && (data.bride || data.groom)) {
          const base = slugify(`${data.bride}-${data.groom}`) || 'wedding';
          for (let i = 0; i < 5 && !slug; i++) {
            const cand = i ? `${base}-${rand(3)}` : base;
            const hit = await env.DB.prepare('SELECT 1 FROM sites WHERE slug=?').bind(cand).first();
            if (!hit) slug = cand;
          }
        }
        await env.DB.prepare('UPDATE sites SET data=?, slug=?, updated_at=? WHERE id=?').bind(JSON.stringify(data), slug, Date.now(), s.id).run();
        return json({ data, slug });
      }
    }

    // ---- photos: upload (raw jpeg body) / delete
    if (p[0] === 'photo' && p[1]) {
      const s = await siteByToken(env, p[1]);
      if (!s) return bad('Not found', 404);
      if (m === 'POST') {
        const buf = await request.arrayBuffer();
        if (buf.byteLength > 2_500_000) return bad('Photo too large');
        const b = new Uint8Array(buf);
        if (!(b[0] === 0xFF && b[1] === 0xD8)) return bad('Please use a JPEG, PNG or WebP photo'); // client always sends re-encoded JPEG
        const have = (JSON.parse(s.data).photos || []).length;
        const listed = await env.PHOTOS.list({ prefix: s.id + '/' });
        if (have >= MAX.photos || listed.objects.length >= MAX.photoAbuse) return bad(`Maximum ${MAX.photos} photos`);
        const key = `${s.id}/${rand(12)}.jpg`;
        await env.PHOTOS.put(key, buf, { httpMetadata: { contentType: 'image/jpeg' } });
        return json({ key });
      }
      if (m === 'DELETE' && p[2] && p[3]) {
        const key = `${p[2]}/${p[3]}`;
        if (p[2] === s.id) await env.PHOTOS.delete(key);
        return json({ ok: true });
      }
    }

    // ---- photo serving (keys are unguessable, public so guests can see them)
    if (m === 'GET' && p[0] === 'img' && p[1] && p[2]) {
      const o = await env.PHOTOS.get(`${p[1]}/${p[2]}`);
      if (!o) return new Response('Not found', { status: 404 });
      return new Response(o.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=31536000, immutable' } });
    }

    // ---- guest page data. Only the events of THIS group are ever sent.
    if (m === 'GET' && p[0] === 'public' && p[1] && p[2]) {
      const s = await env.DB.prepare('SELECT id,data FROM sites WHERE slug=?').bind(p[1]).first();
      if (!s) return bad('Not found', 404);
      const d = JSON.parse(s.data), g = d.groups.find(x => x.key === p[2]);
      if (!g) return bad('Not found', 404);
      return json({ bride: d.bride, groom: d.groom, msg: d.msg, group: g.show === false ? '' : g.name, main: d.main || '', events: d.events.filter(e => g.ev.includes(e.id)), photos: d.photos, focus: d.focus || {} });
    }

    // ---- guest sends RSVP
    if (m === 'POST' && p[0] === 'rsvp' && p[1] && p[2]) {
      const s = await env.DB.prepare('SELECT id,data FROM sites WHERE slug=?').bind(p[1]).first();
      if (!s) return bad('Not found', 404);
      const g = JSON.parse(s.data).groups.find(x => x.key === p[2]);
      if (!g) return bad('Not found', 404);
      const text = await request.text();
      if (text.length > 5000) return bad('Too much data', 413);
      let b; try { b = JSON.parse(text); } catch (e) { return bad('Invalid data'); }
      if (!b || typeof b !== 'object') return bad('Invalid data');
      const name = clip(b.name, MAX.guest).replace(/\s+/g, ' ').trim();
      if (name.length < 2 || !/\p{L}/u.test(name)) return bad('Please type your full name');
      const guests = parseInt(b.n, 10);
      if (!(guests >= 1 && guests <= MAX.party)) return bad(`Guests must be between 1 and ${MAX.party}`);
      const answers = {};
      for (const id of g.ev) answers[id] = !!(b.a && b.a[id]);
      const { r: recent } = await env.DB.prepare('SELECT COUNT(*) r FROM rsvps WHERE site_id=? AND created_at>?').bind(s.id, Date.now() - 60000).first();
      if (recent >= MAX.rsvpPerMin) return bad('Lots of replies right now. Please try again in a minute.', 429);
      const { n } = await env.DB.prepare('SELECT COUNT(*) n FROM rsvps WHERE site_id=?').bind(s.id).first();
      if (n >= 1500) return bad('Replies are closed', 429);
      await env.DB.prepare('INSERT INTO rsvps(id,site_id,group_id,name,guests,answers,note,created_at) VALUES(?,?,?,?,?,?,?,?)')
        .bind(rand(10), s.id, g.id, name, guests, JSON.stringify(answers), clip(b.note, MAX.note, true), Date.now()).run();
      return json({ ok: true });
    }

    // ---- buyer reads replies
    if (m === 'GET' && p[0] === 'responses' && p[1]) {
      const s = await siteByToken(env, p[1]);
      if (!s) return bad('Not found', 404);
      const { results } = await env.DB.prepare('SELECT group_id,name,guests,answers,note,created_at FROM rsvps WHERE site_id=? ORDER BY created_at DESC').bind(s.id).all();
      return json({ rsvps: results.map(r => ({ ...r, answers: JSON.parse(r.answers) })) });
    }

    return bad('Not found', 404);
  } catch (e) {
    return bad('Something went wrong. Please try again.', 500);
  }
}
