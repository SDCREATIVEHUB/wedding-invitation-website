// Renders the Etsy listing mockups (3000 x 2250 px JPG, 4:3) from the REAL product screenshots in ETSY-ASSETS.
// Every screen and card shown is our real file. Florals are the site's own artwork. No AI scenes.
// Usage: node render.js            (all slides)
//        node render.js 01 03      (only slides whose file name starts with these)
const puppeteer = require('puppeteer-core'), fs = require('fs'), path = require('path');
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'ETSY-ASSETS', 'listing'), BUILD = path.join(__dirname, 'build');
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(BUILD, { recursive: true });
const url = p => 'file:///' + path.join(ROOT, p).replace(/\\/g, '/');
const S = { // real product files
  env: url('ETSY-ASSETS/phone/C_envelope-opening.png'), hero: url('ETSY-ASSETS/phone/D_hero-names-date.png'),
  count: url('ETSY-ASSETS/phone/E_countdown.png'), events: url('ETSY-ASSETS/phone/F_events-order-of-the-day.png'),
  wall: url('ETSY-ASSETS/phone/G_photo-wall.png'), gallery: url('ETSY-ASSETS/phone/spare_guest-03.png'),
  rsvp: url('ETSY-ASSETS/extra/rsvp-filled.png'), evF: url('ETSY-ASSETS/extra/events-friends.png'), evC: url('ETSY-ASSETS/extra/events-colleagues.png'),
  full: url('ETSY-ASSETS/extra/guest-full.png'), groups: url('ETSY-ASSETS/extra/studio-groups.png'), replies: url('ETSY-ASSETS/extra/studio-replies.png'),
  stuPhone: url('ETSY-ASSETS/extra/studio-phone.png'), stuTop: url('ETSY-ASSETS/laptop/I0_studio-top.png'), stuCard: url('ETSY-ASSETS/extra/studio-card.png'),
  guide1: url('ETSY-ASSETS/extra/guide-p1.png'), guide3: url('ETSY-ASSETS/extra/guide-p3.png'), guide4: url('ETSY-ASSETS/extra/guide-p4.png'),
  cardA: url('ETSY-ASSETS/cards/A_Invitation-card_5x7_1500x2100.png'), cardB: url('ETSY-ASSETS/cards/B_Save-the-Date_5x7_1500x2100.png'),
  corner: url('public/art/print/corner.png'), spray: url('public/art/print/spray.png'), garland: url('public/art/print/footer.png'), divider: url('public/art/print/divider.png'),
};
const pngSize = f => { const b = fs.readFileSync(f); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) } };
const FULL = pngSize(path.join(ROOT, 'ETSY-ASSETS/extra/guest-full.png'));

// ---------- building blocks (all sizes in CSS px on a 1500 x 1125 canvas, rendered at 2x) ----------
const phone = (src, w, st = '', pos = 'top') => `<div class="phone" style="--w:${w}px;${st}"><div class="scr"><img src="${src}" style="object-position:${pos}"></div></div>`;
const laptop = (src, w, st = '', pos = 'top') => `<div class="laptop" style="--w:${w}px;${st}"><div class="lid"><div class="scr"><img src="${src}" style="object-position:${pos}"></div></div><div class="base"></div></div>`;
const paper = (src, w, st = '') => `<div class="paper" style="width:${w}px;${st}"><img src="${src}"></div>`;
const badge = (t, cls = '', st = '') => `<div class="badge ${cls}" style="${st}"><span>${t}</span></div>`;
const flower = (k, w, st) => `<img class="fl" src="${S[k]}" style="width:${w}px;${st}">`;
const arrow = (d, st, flip = false, col = '#6B2329') => `<svg class="arw" style="${st}" viewBox="0 0 200 120"><defs><marker id="ah${col.slice(1)}" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0,0 L8,5 L0,10" fill="none" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/></marker></defs><path d="${d}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linecap="round" marker-end="url(#ah${col.slice(1)})"${flip ? ' transform="scale(-1,1) translate(-200,0)"' : ''}/></svg>`;
const brand = (dark) => `<div class="brand${dark ? ' dark' : ''}">SD CREATIVE HUB</div>`;
const head = (kicker, title, sub = '', st = '', cls = '') => `<div class="head ${cls}" style="${st}"><div class="kick">${kicker}</div><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>`;

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1500px;height:1125px;overflow:hidden}
body{font-family:Jost,sans-serif;color:#2b2420;position:relative;
 background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .45  0 0 0 0 .33  0 0 0 0 .2  0 0 0 .06 0'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>"),
 radial-gradient(ellipse at 50% 35%,#fffdf9 0%,#f7f0e6 55%,#ede2d2 100%)}
body.dark{background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 .9  0 0 0 0 .85  0 0 0 .05 0'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>"),
 radial-gradient(ellipse at 50% 40%,#7a2a33 0%,#561c24 55%,#3a1218 100%);color:#f6ead8}
body.sage{background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .3  0 0 0 0 .3  0 0 0 0 .2  0 0 0 .06 0'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>"),
 radial-gradient(ellipse at 50% 40%,#eef0e4 0%,#e2e5d3 60%,#d3d8c1 100%)}
.abs{position:absolute}
.fl{position:absolute;pointer-events:none;z-index:1;filter:drop-shadow(0 6px 10px rgba(60,20,20,.12))}
.head{position:absolute;z-index:5}
.kick{font:500 15px Jost;letter-spacing:.36em;text-transform:uppercase;color:#5F6F4C;padding-left:.36em}
.dark .kick{color:#d9c08c}
h1{font:400 var(--h,92px)/1.05 'Pinyon Script',cursive;color:#6B2329;margin-top:10px}
.dark h1{color:#f6ead8}
.sub{font:italic 400 27px/1.35 'Cormorant Garamond',serif;color:#6f6259;margin-top:10px}
.dark .sub{color:#ead9c2}
.center{left:0;right:0;text-align:center}
.lead{font:500 19px/1.5 Jost;color:#4d433c}
/* phone */
.phone{position:absolute;width:var(--w);font-size:calc(var(--w)/100);border-radius:14.5em;padding:2.7em;z-index:4;
 background:linear-gradient(150deg,#3b3b40 0%,#141416 30%,#1d1d21 70%,#3a3a3f 100%);
 box-shadow:inset 0 0 0 .5em #2a2a2e,0 0 0 .38em #b9b9bf,0 0 0 .6em #77777d,0 4em 7em rgba(58,26,20,.30),0 1.2em 2.4em rgba(58,26,20,.20)}
.phone::before{content:"";position:absolute;right:-.95em;top:30em;width:.55em;height:16em;border-radius:0 .4em .4em 0;background:linear-gradient(90deg,#77777d,#b9b9bf)}
.phone::after{content:"";position:absolute;top:5.3em;left:50%;transform:translateX(-50%);width:28%;height:7.4em;border-radius:5em;background:#0a0a0b;z-index:3}
.phone .scr{border-radius:12em;overflow:hidden;aspect-ratio:390/844;background:#fff;position:relative}
.scr img{width:100%;height:100%;object-fit:cover;display:block}
/* laptop */
.laptop{position:absolute;width:var(--w);font-size:calc(var(--w)/100);z-index:3}
.laptop .lid{background:linear-gradient(#1c1c1f,#101012);border-radius:2.3em 2.3em .5em .5em;padding:1.9em 1.9em 2.6em;box-shadow:inset 0 0 0 .22em #3d3d42,0 0 0 .18em #9fa0a6}
.laptop .scr{aspect-ratio:16/10;border-radius:.35em;overflow:hidden;background:#fff}
.laptop .base{height:2.4em;margin:0 -7em;border-radius:0 0 7em 7em/0 0 2.4em 2.4em;background:linear-gradient(#e4e4e8 0%,#c2c2c8 45%,#8f9096 100%);position:relative;
 box-shadow:0 2.6em 4.5em rgba(58,26,20,.30),0 .8em 1.4em rgba(58,26,20,.18)}
.laptop .base::before{content:"";position:absolute;top:0;left:50%;transform:translateX(-50%);width:16em;height:.9em;border-radius:0 0 1em 1em;background:#a9aab0}
/* paper card */
.paper{position:absolute;z-index:3;background:#fff;box-shadow:0 2px 0 rgba(255,255,255,.7) inset,0 30px 50px rgba(58,26,20,.26),0 8px 14px rgba(58,26,20,.16)}
.paper img{display:block;width:100%}
/* panels */
.panel{position:absolute;z-index:3;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 0 0 1px #eadfce,0 26px 50px rgba(58,26,20,.20),0 6px 12px rgba(58,26,20,.10)}
.panel img{display:block;width:100%}
/* badges */
.badge{position:absolute;z-index:6;width:150px;height:150px;border-radius:50%;background:#6B2329;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;
 box-shadow:0 0 0 5px #fbf6ee,0 0 0 6.5px #B8924A,0 14px 26px rgba(58,26,20,.25)}
.badge span{font:600 15px/1.3 Jost;letter-spacing:.14em;text-transform:uppercase;padding:0 14px}
.badge.olive{background:#5F6F4C}.badge.gold{background:#B8924A}.badge.cream{background:#fbf6ee;color:#6B2329}
.badge.xl{width:176px;height:176px}.badge.xl span{font-size:17px}
/* callouts */
.call{position:absolute;z-index:6;font:italic 600 25px/1.2 'Cormorant Garamond',serif;color:#3d302a}
.dark .call{color:#f6ead8}
.call small{display:block;font:400 15px/1.35 Jost;font-style:normal;color:#7a6f66;margin-top:4px;letter-spacing:.01em}
.arw{position:absolute;z-index:6;width:200px;height:120px;overflow:visible}
/* lists */
.ticks{list-style:none;font:400 21px/1.35 Jost;color:#3d342e}
.ticks li{position:relative;padding:9px 0 9px 44px;border-bottom:1px solid rgba(184,146,74,.35)}
.ticks li:last-child{border-bottom:0}
.ticks li::before{content:"";position:absolute;left:2px;top:13px;width:24px;height:24px;border-radius:50%;background:#6B2329 url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M6.5 12.5l3.5 3.5 7.5-8' fill='none' stroke='white' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/></svg>") center/18px no-repeat}
.tag{position:absolute;z-index:6;font:600 14px Jost;letter-spacing:.2em;text-transform:uppercase;background:#fbf6ee;color:#6B2329;border:1.5px solid #B8924A;border-radius:40px;padding:9px 20px;white-space:nowrap;box-shadow:0 8px 16px rgba(58,26,20,.12)}
.tag.dk{background:#6B2329;color:#fff;border-color:#6B2329}
.step{position:absolute;z-index:6;text-align:center}
.step .n{width:58px;height:58px;margin:0 auto 12px;border-radius:50%;background:#6B2329;color:#fff;font:600 28px/58px 'Cormorant Garamond',serif;box-shadow:0 0 0 4px #fbf6ee,0 0 0 5.5px #B8924A}
.step b{display:block;font:600 27px/1.15 'Cormorant Garamond',serif;color:#6B2329}
.step span{display:block;font:400 17px/1.4 Jost;color:#5c524a;margin-top:6px}
.chips{position:absolute;z-index:6;display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.chips i{font:500 15px Jost;font-style:normal;letter-spacing:.06em;padding:9px 16px;border-radius:30px;background:#fff;border:1px solid #e3d5c1;color:#4d433c;box-shadow:0 4px 10px rgba(58,26,20,.06)}
.chips i b{color:#6B2329;margin-right:6px}
.brand{position:absolute;left:0;right:0;bottom:22px;text-align:center;font:500 12px Jost;letter-spacing:.5em;color:#B8924A;z-index:7;padding-left:.5em}
.strip{position:absolute;z-index:3;border-radius:16px;background-repeat:no-repeat;box-shadow:0 0 0 6px #fff,0 0 0 7px #eadfce,0 24px 44px rgba(58,26,20,.22)}
`;

// ---------- the slides ----------
const SLIDES = {
'01_hero': () => `
 ${flower('corner', 360, 'left:-50px;top:-70px')}${flower('corner', 360, 'right:-50px;top:-70px;transform:scaleX(-1)')}
 ${flower('garland', 780, 'left:360px;bottom:-200px;z-index:2')}
 ${head('The complete digital wedding bundle', 'Wedding Invitation Website', 'with RSVP &nbsp;·&nbsp; 5×7 Invitation Card &nbsp;·&nbsp; Save the Date', 'top:58px;left:290px;right:290px;--h:76px', 'center')}
 ${paper(S.cardA, 330, 'left:268px;top:370px;transform:rotate(-8deg)')}
 ${paper(S.cardB, 330, 'right:268px;top:370px;transform:rotate(8deg)')}
 ${phone(S.hero, 318, 'left:591px;top:318px;z-index:5')}
 ${badge('Built-in<br>RSVP', 'xl', 'left:96px;top:520px')}
 ${badge('No app<br>needed', 'olive xl', 'right:96px;top:600px')}
 ${brand()}`,

'02_included': () => `
 ${flower('spray', 170, 'left:-50px;bottom:-190px;transform:rotate(-12deg)')}${flower('spray', 170, 'right:-50px;bottom:-190px;transform:scaleX(-1) rotate(-12deg)')}
 ${head('What you get', 'Everything in your bundle', '', 'top:44px', 'center')}
 ${phone(S.hero, 232, 'left:108px;top:258px')}
 ${paper(S.cardA, 300, 'left:430px;top:290px')}
 ${paper(S.cardB, 300, 'left:790px;top:290px')}
 ${paper(S.guide1, 286, 'left:1150px;top:300px')}
 ${[['1', 'Your wedding website', 'One link for each group of guests'], ['2', '5×7 invitation card', 'Print-ready PDF with bleed, or PNG'], ['3', 'Save the Date', 'Matching design, print or send'], ['4', 'Quick-start guide', 'Your link and access code (PDF)']]
   .map(([n, b, s], i) => `<div class="step" style="left:${[64, 420, 780, 1133][i]}px;top:790px;width:320px"><div class="n">${n}</div><b>${b}</b><span>${s}</span></div>`).join('')}
 ${brand()}`,

'03_envelope': () => `
 ${flower('corner', 400, 'left:-40px;bottom:-60px;transform:scaleY(-1)')}${flower('corner', 400, 'right:-40px;bottom:-60px;transform:scale(-1,-1)')}
 ${head('A moment your guests will love', 'They open an envelope', 'one tap, a shower of petals, and your invitation appears', 'top:46px', 'center')}
 ${phone(S.env, 318, 'left:330px;top:322px;transform:rotate(-4deg)')}
 ${phone(S.hero, 318, 'right:330px;top:322px;transform:rotate(4deg)')}
 ${arrow('M20,80 C70,10 130,10 182,72', 'left:650px;top:540px;width:200px;transform:scale(1.1)', false, '#e9cf9f')}
 <div class="call" style="left:685px;top:470px;width:130px;text-align:center;color:#f6ead8;font-size:34px">tap</div>
 ${brand(true)}`,

'04_guest-page': () => {
  const W = 214, total = FULL.h / FULL.w * W, seg = total / 3, H = Math.round(seg);
  return `
 ${flower('spray', 210, 'left:-40px;bottom:-230px;transform:rotate(-14deg)')}
 ${head('What your guests see', 'Everything on<br>one page', '', 'left:90px;top:120px')}
 <ul class="ticks abs" style="left:96px;top:420px;width:520px;z-index:5">
  <li>Your names, date and venue</li><li>A live countdown to your day</li><li>Order of the day: tap any event for details</li>
  <li>Directions and “Add to calendar”</li><li>Your story in photos, with a swipe gallery</li><li>RSVP for every event</li></ul>
 ${[0, 1, 2].map(i => `<div class="strip" style="left:${700 + i * (W + 36)}px;top:${(1125 - H) / 2 - 10}px;width:${W}px;height:${H}px;background-image:url('${S.full}');background-size:${W}px auto;background-position:0 ${-i * seg}px"></div>`).join('')}
 <div class="tag" style="left:752px;top:${(1125 - H) / 2 - 40}px">top</div><div class="tag" style="left:1240px;top:${(1125 + H) / 2 - 10}px">bottom</div>
 ${brand()}`},

'05_groups': () => `
 ${flower('spray', 190, 'right:-40px;bottom:-210px;transform:scaleX(-1) rotate(-12deg)')}
 ${head('One link for each group of guests', 'Different events for different guests', '', 'top:44px;left:80px;right:80px;--h:78px', 'center')}
 <div class="panel" style="left:80px;top:300px;width:600px;height:740px"><img src="${S.groups}"></div>
 <div class="tag dk" style="left:104px;top:270px">In your page</div>
 ${phone(S.evF, 290, 'left:770px;top:330px;transform:rotate(-3deg)')}
 ${phone(S.evC, 290, 'left:1110px;top:330px;transform:rotate(3deg)')}
 <div class="tag" style="left:800px;top:280px">Friends see</div><div class="tag" style="left:1120px;top:280px">Colleagues see</div>
 ${brand()}`,

'06_rsvp': () => `
 ${flower('spray', 250, 'right:-50px;bottom:-80px;transform:scaleX(-1)')}${flower('corner', 330, 'left:-40px;top:-40px')}
 ${head('Built-in RSVP', 'Replies in<br>one tap', '', 'left:96px;top:300px')}
 <p class="lead abs" style="left:100px;top:560px;width:360px">Guests need no app and no sign-in. They open their link and reply. They can add a note or dietary needs too.</p>
 ${phone(S.rsvp, 360, 'left:570px;top:150px')}
 <div class="call" style="left:1060px;top:345px;width:330px">Their name</div>
 ${arrow('M180,30 C130,26 80,40 24,60', 'left:900px;top:330px;width:160px;height:90px')}
 <div class="call" style="left:1060px;top:560px;width:330px">Yes or No for each event<small>Every event their group is invited to</small></div>
 ${arrow('M180,30 C120,20 60,40 20,70', 'left:900px;top:545px;width:160px;height:90px')}
 <div class="call" style="left:1060px;top:850px;width:330px">How many people<small>Party size from 1 to 10</small></div>
 ${arrow('M180,30 C120,30 70,40 22,55', 'left:900px;top:835px;width:160px;height:90px')}
 ${brand()}`,

'07_replies': () => `
 ${flower('corner', 360, 'left:-40px;top:-50px')}
 ${head('For you, the couple', 'Every reply, in one place', 'who is coming, who declined, how many guests and their notes', 'top:40px;left:120px;right:120px', 'center')}
 ${laptop(S.replies, 930, 'left:285px;top:330px')}
 ${badge('Download<br>to Excel', 'olive xl', 'right:120px;top:380px')}
 ${badge('Updates<br>by itself', 'xl', 'left:110px;top:640px')}
 ${brand()}`,

'08_studio': () => `
 ${flower('spray', 240, 'left:-50px;bottom:-70px;transform:rotate(-10deg)')}
 ${head('Make it yourself, in minutes', 'Just type. It builds itself.', 'No Canva, no app, nothing to install. Everything saves automatically.', 'top:40px;left:80px;right:80px', 'center')}
 ${laptop(S.stuTop, 880, 'left:190px;top:330px')}
 ${phone(S.stuPhone, 250, 'left:1110px;top:360px;z-index:5')}
 <div class="chips" style="left:110px;right:110px;bottom:62px"><i><b>1</b>Your details</i><i><b>2</b>Events</i><i><b>3</b>Photos</i><i><b>4</b>Guest links</i><i><b>5</b>Invitation card</i><i><b>6</b>Save the Date</i></div>
 ${brand()}`,

'09_send': () => `
 ${flower('corner', 380, 'right:-40px;bottom:-60px;transform:scale(-1,-1)')}
 ${head('Share it your way', 'Send it on WhatsApp', 'Each group gets its own link. Copy it, or send it in one tap.', 'left:96px;top:150px;width:560px')}
 <div class="panel" style="left:90px;top:470px;width:700px;height:${Math.round(700 * 300 / 1588 * 2)}px"><img src="${S.groups}"></div>
 ${arrow('M170,100 C120,100 50,80 14,14', 'left:250px;top:720px;width:170px;height:110px')}
 <div class="call" style="left:430px;top:800px;width:330px">tap the green button<small>or copy the link and share it anywhere</small></div>
 ${phone(S.env, 350, 'left:930px;top:120px;transform:rotate(3deg)')}
 <div class="tag" style="left:960px;top:78px">What your guest opens</div>
 ${brand()}`,

'10_cards': () => `
 ${flower('corner', 430, 'left:-40px;top:-50px')}${flower('spray', 250, 'right:-40px;bottom:-60px;transform:scaleX(-1)')}
 ${paper(S.cardA, 420, 'left:250px;top:240px;transform:rotate(-5deg)')}
 ${paper(S.cardB, 420, 'left:620px;top:280px;transform:rotate(4deg);z-index:4')}
 ${head('Matching printables', 'Invitation &amp;<br>Save the Date', '', 'right:70px;top:120px;width:470px;text-align:right;--h:76px')}
 <ul class="ticks abs" style="right:70px;top:450px;width:390px;z-index:5;font-size:19px">
  <li>5×7 inch cards</li><li>Print-ready PDF with 0.125″ bleed</li><li>Or PNG, to send as an image</li><li>A card for each guest group</li><li>Update as you type</li></ul>
 ${brand()}`,

'11_photos': () => `
 ${flower('corner', 380, 'left:-40px;bottom:-70px;transform:scaleY(-1)')}${flower('corner', 380, 'right:-40px;bottom:-70px;transform:scale(-1,-1)')}
 ${head('Your story', 'Your photos, beautifully shown', 'Up to 12 photos. Guests tap any photo to open the gallery and swipe.', 'top:44px;left:80px;right:80px;--h:80px', 'center')}
 ${phone(S.wall, 318, 'left:370px;top:330px;transform:rotate(-3deg)')}
 ${phone(S.gallery, 318, 'right:370px;top:330px;transform:rotate(3deg)')}
 ${brand()}`,

'12_how': () => `
 ${flower('garland', 620, 'left:440px;bottom:-215px')}
 ${head('How it works', 'Three easy steps', '', 'top:40px', 'center')}
 ${paper(S.guide1, 250, 'left:150px;top:270px;transform:rotate(-3deg)')}
 ${phone(S.stuPhone, 230, 'left:635px;top:250px')}
 ${phone(S.hero, 230, 'left:1110px;top:250px')}
 ${[['1', 'Open your guide', 'Tap the link and type your access code'], ['2', 'Fill in the steps', 'Names, events and photos. It saves itself'], ['3', 'Send your links', 'On WhatsApp, or copy them anywhere']]
   .map(([n, b, s], i) => `<div class="step" style="left:${[120, 595, 1070][i]}px;top:800px;width:310px"><div class="n">${n}</div><b>${b}</b><span>${s}</span></div>`).join('')}
 ${brand()}`,
};
const DARK = { '03_envelope': 'dark' }, SAGE = {};

(async () => {
  const want = process.argv.slice(2);
  const b = await puppeteer.launch({ executablePath: edge, headless: true, args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 1500, height: 1125, deviceScaleFactor: 2 });
  for (const [name, fn] of Object.entries(SLIDES)) {
    if (want.length && !want.some(w => name.startsWith(w))) continue;
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,600&family=Pinyon+Script&family=Jost:wght@400;500;600&display=block" rel="stylesheet"><style>${CSS}</style></head><body class="${DARK[name] || SAGE[name] || ''}">${fn()}</body></html>`;
    const f = path.join(BUILD, name + '.html'); fs.writeFileSync(f, html);
    await p.goto('file:///' + f.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
    await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r }))) });
    const broken = await p.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => i.src));
    if (broken.length) console.log(name, 'MISSING IMAGES', broken);
    await p.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 92 });
    console.log('rendered', name);
  }
  await b.close();
})();
