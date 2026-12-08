// Captures the extra real-product screens the listing mockups need, from the live demo site.
// Needs demo.local.json (gitignored: holds the demo's private edit token). Reads only: never submits an RSVP.
// Usage: node capture.js
const puppeteer = require('puppeteer-core'), fs = require('fs'), path = require('path');
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const demo = JSON.parse(fs.readFileSync(path.join(__dirname, 'demo.local.json')));
const A = path.join(__dirname, '..', 'ETSY-ASSETS'), X = path.join(A, 'extra');
fs.mkdirSync(X, { recursive: true });
const H = 'https://sdcreativehub.pages.dev', sleep = ms => new Promise(r => setTimeout(r, ms));
const PHONE = { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
async function go(p, u) { for (let i = 0; i < 6; i++) { try { await p.goto(u, { waitUntil: 'networkidle0', timeout: 60000 }); return } catch (e) { await sleep(3000) } } throw new Error('load failed ' + u) }
const guest = k => `${H}/w/${demo.slug}/${demo.groups[k].key}`;
async function openInvite(p, k) { await go(p, guest(k)); await sleep(2000); await p.click('#intro'); await sleep(5500) }

(async () => {
  const b = await puppeteer.launch({ executablePath: edge, headless: true, args: ['--no-sandbox', '--disable-quic'] });
  // ---- studio on laptop: step 4 (groups + replies with Excel button)
  let p = await b.newPage(); await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  await go(p, `${H}/?edit=${demo.token}`); await sleep(3500);
  await p.addStyleTag({ content: '.top{position:static!important}' }); await sleep(300); // keep the sticky bar out of element shots
  await (await p.$('#s4')).screenshot({ path: path.join(A, 'laptop', 'I4_studio-step4.png') });
  await (await p.$('#groups')).screenshot({ path: path.join(X, 'studio-groups.png') });
  const clip = await p.evaluate(() => { const a = document.querySelector('#csv').parentElement.getBoundingClientRect(), z = document.querySelector('#replyList').getBoundingClientRect(); return { x: a.left - 24, y: a.top + scrollY - 20, width: a.width + 48, height: z.bottom - a.top + 40 } });
  await p.screenshot({ path: path.join(X, 'studio-replies.png'), clip, captureBeyondViewport: true });
  await (await p.$('#s5')).screenshot({ path: path.join(X, 'studio-card.png') });
  await p.close();
  // ---- studio on a phone (top of page)
  p = await b.newPage(); await p.setViewport(PHONE); await go(p, `${H}/?edit=${demo.token}`); await sleep(3000);
  await p.screenshot({ path: path.join(X, 'studio-phone.png') }); await p.close();
  // ---- events as seen by group 2 (Friends) and group 3 (Colleagues)
  for (const [k, name] of [[1, 'events-friends'], [2, 'events-colleagues']]) {
    p = await b.newPage(); await p.setViewport(PHONE); await openInvite(p, k);
    await p.evaluate(() => { const e = document.querySelector('#events'); scrollTo(0, e.getBoundingClientRect().top + scrollY - 10) }); await sleep(2800);
    await p.screenshot({ path: path.join(X, name + '.png') }); await p.close();
  }
  // ---- whole guest page, top to bottom (group 1), after every scroll animation has played
  p = await b.newPage(); await p.setViewport({ ...PHONE, deviceScaleFactor: 2 }); await openInvite(p, 0);
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 300) { await p.evaluate(y => scrollTo(0, y), y); await sleep(250) }
  await sleep(2500); await p.evaluate(() => scrollTo(0, 0)); await sleep(800);
  await p.screenshot({ path: path.join(X, 'guest-full.png'), fullPage: true });
  // ---- RSVP half filled in (NOT sent)
  await p.setViewport(PHONE);
  await p.evaluate(() => document.querySelector('#rsvp-sec').scrollIntoView());
  await sleep(1500);
  await p.evaluate(() => {
    const n = document.querySelector('#rsvp-sec input'); n.value = 'Emma Wilson'; n.dispatchEvent(new Event('input', { bubbles: true }));
    [...document.querySelectorAll('#rsvp-sec .gseg')].forEach((s, i) => s.querySelector(i === 3 ? '.gn' : '.gy').click());
    const s = document.querySelector('#rsvp-sec select'); if (s) { s.value = '2'; s.dispatchEvent(new Event('change', { bubbles: true })) }
    window.scrollTo(0, document.querySelector('#rsvp-sec').getBoundingClientRect().top + scrollY - 30);
  });
  await sleep(900); await p.screenshot({ path: path.join(X, 'rsvp-filled.png') }); await p.close();
  // ---- guide PDF pages, rendered with a placeholder code (never the real one)
  const P = path.join(__dirname, '..', 'pdf'), b64 = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
  const rep = { CORNER: b64(path.join(P, '..', 'public/art/corner.png')), DIVIDER: b64(path.join(P, '..', 'public/art/divider.png')), FOOTER: b64(path.join(P, '..', 'public/art/footer.png')),
    TOPBAR: b64(path.join(P, 'img/topbar.png')), SAVEBOX: b64(path.join(P, 'img/save-box.png')), GATE: b64(path.join(P, 'img/gate.png')),
    CODE: 'WED-XXXXXX', URL: 'https://sdcreativehub.pages.dev', LINK: 'sdcreativehub.pages.dev' };
  let t = fs.readFileSync(path.join(P, 'guide-template.html'), 'utf8'); for (const k in rep) t = t.split('{{' + k + '}}').join(rep[k]);
  const gh = path.join(X, '_guide.html'); fs.writeFileSync(gh, t);
  p = await b.newPage(); await p.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
  await p.goto('file:///' + gh.replace(/\\/g, '/'), { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
  const pages = await p.$$('.page'); for (const i of [0, 2, 3]) await pages[i].screenshot({ path: path.join(X, `guide-p${i + 1}.png`) });
  fs.unlinkSync(gh); await p.close();
  await b.close(); console.log('captured into', X);
})();
