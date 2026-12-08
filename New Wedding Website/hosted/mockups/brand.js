// Renders the SD Creative Hub shop brand kit into ETSY-ASSETS/brand (logo, shop icon, Etsy banners).
// Typography + our own floral artwork only. No AI faces, no stock. Fonts must be installed on this PC
// (Pinyon Script, Cormorant Garamond, Jost), the same as render.js.
// Usage: node brand.js
const puppeteer = require('puppeteer-core'), fs = require('fs'), path = require('path');
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'ETSY-ASSETS', 'brand');
fs.mkdirSync(OUT, { recursive: true });
const art = n => 'file:///' + path.join(ROOT, 'public/art/print', n + '.png').replace(/\\/g, '/');

const C = { burg: '#6B2329', wine: '#8C4A50', gold: '#B8924A', goldD: '#8F6F33', sage: '#5B6642', cream: '#F9F4EA', cream2: '#EFE6D6', ink: '#2b2420' };
const paperBg = `background:radial-gradient(ellipse at 50% 40%,#fffdf9 0%,${C.cream} 55%,${C.cream2} 100%)`;
const wineBg = `background:radial-gradient(ellipse at 50% 38%,#7a2a33 0%,#5e1f27 58%,#431519 100%)`;

// small hand-drawn style laurel sprig (pure SVG, ours)
const sprig = (col, w, flip = false) => `<svg width="${w}" viewBox="0 0 120 40" style="display:block;${flip ? 'transform:scaleX(-1)' : ''}"><path d="M4 20 Q60 20 116 20" stroke="${col}" stroke-width="1.6" fill="none" stroke-linecap="round"/>${[22, 40, 58, 76, 94].map((x, i) => `<path d="M${x} 20 q8 -11 18 -12 q-6 9 -18 12z" fill="${col}" opacity=".9"/><path d="M${x + 4} 20 q8 11 18 12 q-6 -9 -18 -12z" fill="${col}" opacity=".75"/>`).join('')}<circle cx="116" cy="20" r="2.6" fill="${col}"/></svg>`;

// monogram: script S D inside a fine double ring
const mono = (size, ink, ring, bg = 'transparent') => `<div style="position:relative;width:${size}px;height:${size}px;border-radius:50%;background:${bg}">
  <div style="position:absolute;inset:${size * .045}px;border:${Math.max(1.5, size * .006)}px solid ${ring};border-radius:50%"></div>
  <div style="position:absolute;inset:${size * .075}px;border:${Math.max(1, size * .003)}px solid ${ring};border-radius:50%;opacity:.6"></div>
  <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:${size*.05}px;font:500 ${size*.34}px/1 'Cormorant Garamond';color:${ink};padding-top:${size*.02}px">S<span style="display:block;width:${Math.max(1.5,size*.005)}px;height:${size*.3}px;background:${ring};transform:rotate(18deg)"></span>D</div>
</div>`;

const name = (px, col) => `<div style="font:500 ${px}px 'Cormorant Garamond';letter-spacing:.32em;padding-left:.32em;color:${col};white-space:nowrap">SD CREATIVE HUB</div>`;
const tagline = 'Wedding Invitation Websites &amp; Printables';

const jobs = [
  // 1. primary logo, transparent and on cream
  ...[['logo-primary-transparent.png', ''], ['logo-primary-cream.png', paperBg]].map(([f, bg]) => ({
    f, w: 1600, h: 1600, transparent: !bg, html: `<body style="${bg};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px">
      ${mono(640, C.burg, C.gold)}
      <div style="display:flex;align-items:center;gap:26px">${sprig(C.gold, 150, true)}${name(66, C.burg)}${sprig(C.gold, 150)}</div>
      <div style="font:italic 400 48px 'Cormorant Garamond';color:${C.sage};margin-top:-14px">${tagline}</div></body>`
  })),
  // 2. horizontal logo (for documents, PDF covers, receipts)
  { f: 'logo-horizontal-transparent.png', w: 2400, h: 700, transparent: true, html: `<body style="display:flex;align-items:center;justify-content:center;gap:60px">
      ${mono(520, C.burg, C.gold)}
      <div><div style="font:500 118px/1.1 'Cormorant Garamond';letter-spacing:.12em;color:${C.burg}">SD CREATIVE HUB</div>
      <div style="font:500 30px Jost;letter-spacing:.34em;text-transform:uppercase;color:${C.sage};margin-top:14px">Wedding invitation websites</div></div></body>` },
  // 3. Etsy shop icon 500x500 (shown as a small circle/square: keep it bold)
  { f: 'shop-icon-500.png', w: 500, h: 500, html: `<body style="${wineBg};display:flex;align-items:center;justify-content:center">${mono(440, C.cream, '#d9c08c')}</body>` },
  { f: 'shop-icon-500-cream.png', w: 500, h: 500, html: `<body style="${paperBg};display:flex;align-items:center;justify-content:center">${mono(440, C.burg, C.gold)}</body>` },
  // 4. Etsy big banner 3360x840. Etsy crops the sides on phones: words stay in the middle 1900 px.
  { f: 'etsy-banner-3360x840.jpg', w: 3360, h: 840, html: `<body style="${paperBg};position:relative;overflow:hidden">
      <img src="${art('corner')}" style="position:absolute;left:-60px;top:-70px;width:700px">
      <img src="${art('corner')}" style="position:absolute;right:-60px;top:-70px;width:700px;transform:scaleX(-1)">
      <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
        <div style="font:500 34px Jost;letter-spacing:.42em;padding-left:.42em;text-transform:uppercase;color:${C.sage}">SD Creative Hub</div>
        <div style="font:400 128px/1.15 'Pinyon Script';color:${C.burg};margin-top:14px">Your wedding, beautifully invited</div>
        <div style="display:flex;align-items:center;gap:26px;margin-top:22px">${sprig(C.gold, 130, true)}<div style="font:italic 400 52px 'Cormorant Garamond';color:#5d5049">Invitation websites with RSVP · matching printable cards</div>${sprig(C.gold, 130)}</div>
      </div></body>` },
  // 5. mini banner 1200x160 (used when the big banner is off)
  { f: 'etsy-mini-banner-1200x160.jpg', w: 1200, h: 160, html: `<body style="${paperBg};display:flex;align-items:center;justify-content:center;gap:28px;overflow:hidden;position:relative">
            ${sprig(C.gold, 90, true)}<div style="font:500 40px/1 'Cormorant Garamond';letter-spacing:.2em;white-space:nowrap;color:${C.burg}">SD CREATIVE HUB</div>
      <div style="width:1.5px;height:56px;background:${C.gold}"></div>
      <div style="font:500 15px Jost;letter-spacing:.28em;white-space:nowrap;text-transform:uppercase;color:${C.sage}">Wedding invitation websites</div>${sprig(C.gold, 90)}</body>` },
  // 6. order receipt banner 760x100
  { f: 'order-receipt-banner-760x100.jpg', w: 760, h: 100, html: `<body style="${paperBg};display:flex;align-items:center;justify-content:center;gap:18px;border-top:3px solid ${C.gold};border-bottom:3px solid ${C.gold}">
      ${sprig(C.gold, 80, true)}<div style="font:400 46px/1 'Pinyon Script';color:${C.burg}">Thank you for your order</div>${sprig(C.gold, 80)}</body>` },
];

(async () => {
  const b = await puppeteer.launch({ executablePath: edge, headless: true, args: ['--no-sandbox'] });
  const p = await b.newPage();
  for (const j of jobs) {
    await p.setViewport({ width: j.w, height: j.h, deviceScaleFactor: 1 });
    const html = `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,600&family=Pinyon+Script&family=Jost:wght@400;500;600&display=block" rel="stylesheet"><style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:${j.w}px;height:${j.h}px}${j.transparent ? 'html,body{background:transparent}' : ''}</style></head>${j.html}</html>`;
    const f = path.join(__dirname, 'build', 'brand-' + j.f.replace(/\.\w+$/, '.html')); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html);
    await p.goto('file:///' + f.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
    await p.evaluate(() => document.fonts.ready);
    const jpg = j.f.endsWith('.jpg');
    await p.screenshot({ path: path.join(OUT, j.f), type: jpg ? 'jpeg' : 'png', quality: jpg ? 93 : undefined, omitBackground: !!j.transparent });
    console.log('made', j.f);
  }
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1) });
