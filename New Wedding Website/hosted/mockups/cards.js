// Draws the two printable cards from the demo at full size (1500 x 2100) into ETSY-ASSETS/cards. Reads only, saves nothing.
// Usage: node cards.js [--nophoto-test]
const puppeteer = require('puppeteer-core'), fs = require('fs'), path = require('path');
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const demo = JSON.parse(fs.readFileSync(path.join(__dirname, 'demo.local.json'))), OUT = path.join(__dirname, '..', 'ETSY-ASSETS', 'cards');
const test = process.argv.includes('--nophoto-test'), sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: edge, headless: true, args: ['--no-sandbox', '--disable-quic'] });
  const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
  for (let i = 0; i < 6; i++) { try { await p.goto('https://sdcreativehub.pages.dev/?edit=' + demo.token, { waitUntil: 'networkidle0', timeout: 60000 }); break } catch (e) { await sleep(3000) } }
  await sleep(3000);
  const draw = (f, noPhoto) => p.evaluate(async (f, noPhoto) => {
    const keep = D.photos; if (noPhoto) D.photos = [];
    const c = document.createElement('canvas'); await window[f]({ canvas: c, bleed: false, g: D.groups[0] });
    D.photos = keep; return c.toDataURL('image/png');
  }, f, noPhoto);
  const jobs = test ? [['STD-nophoto-test', 'drawSTD', true]] : [['A_Invitation-card_5x7_1500x2100', 'drawCard'], ['B_Save-the-Date_5x7_1500x2100', 'drawSTD']];
  for (const [name, f, np] of jobs) { const u = await draw(f, np); fs.writeFileSync(path.join(test ? path.join(__dirname, 'build') : OUT, name + '.png'), Buffer.from(u.split(',')[1], 'base64')); console.log('made', name) }
  await b.close();
})();
