// Makes the guide PDF(s) with Microsoft Edge (headless). No PowerShell script needed.
// Usage:  node make-pdfs.js WED-XXXXXX [--name Wedding-Website-Guide] [--link https://sdcreativehub.pages.dev]
//   several codes -> one PDF each (Wedding-Website-Guide-<CODE>.pdf). With --name, only the first code is used.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const name = opt('name', ''), link = opt('link', 'https://sdcreativehub.pages.dev');
const codes = args;
if (!codes.length) { console.error('Give at least one access code'); process.exit(1); }
const edge = ['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'].find(fs.existsSync);
if (!edge) { console.error('Microsoft Edge not found'); process.exit(1); }
const out = path.join(__dirname, 'output'); fs.mkdirSync(out, { recursive: true });
const art = f => 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, '..', 'public', 'art', f)).toString('base64');
const img = f => 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'img', f)).toString('base64'); // studio screenshots (passcode shown is a made-up example)
let tpl =fs.readFileSync(path.join(__dirname, 'guide-template.html'), 'utf8')
  .split('{{CORNER}}').join(art('corner.png')).split('{{DIVIDER}}').join(art('divider.png')).split('{{FOOTER}}').join(art('footer.png'))
  .split('{{TOPBAR}}').join(img('topbar.png')).split('{{SAVEBOX}}').join(img('save-box.png')).split('{{GATE}}').join(img('gate.png'));
for (const c of (name ? codes.slice(0, 1) : codes)) {
  const safe = c.replace(/[^\w-]/g, '');
  const pdf = name ? name + '.pdf' : 'Wedding-Website-Guide-' + safe + '.pdf';
  const html = path.join(out, safe + '.html');
  fs.writeFileSync(html, tpl.split('{{CODE}}').join(c).split('{{URL}}').join(link).split('{{LINK}}').join(link.replace(/^https?:\/\//, '')));
  cp.spawnSync(edge, ['--headless', '--disable-gpu', '--no-pdf-header-footer', '--virtual-time-budget=10000', '--print-to-pdf=' + path.join(out, pdf), 'file:///' + html.replace(/\\/g, '/')], { stdio: 'ignore' });
  fs.unlinkSync(html);
  console.log('Made ' + pdf);
}
