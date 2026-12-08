// Phone + laptop screenshots of the demo guest page and studio (read-only). Usage: node phone.js [outDir]
const puppeteer=require('puppeteer-core');const fs=require('fs');
const edge=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const demo=JSON.parse(fs.readFileSync(__dirname+'/demo.local.json'));const OUT=process.argv[2]||__dirname+'/../ETSY-ASSETS';for(const d of ['phone','laptop','cards'])fs.mkdirSync(OUT+'/'+d,{recursive:true});
const H='https://sdcreativehub.pages.dev';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function go(p,u){for(let i=0;i<6;i++){try{await p.goto(u,{waitUntil:'networkidle0',timeout:60000});return}catch(e){console.log('retry',e.message);await sleep(3000)}}throw 'load failed'}
(async()=>{
 const b=await puppeteer.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-quic']});
 let p=await b.newPage();await p.setViewport({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true});
 await go(p,`${H}/w/${demo.slug}/${demo.groups[0].key}`);await sleep(2500);
 await p.screenshot({path:`${OUT}/phone/C_envelope-opening.png`});
 await p.click('#intro');await sleep(6000);
 await p.screenshot({path:`${OUT}/phone/D_hero-names-date.png`});
 const at=async(sel,name,off=0,wait=2800)=>{await p.evaluate((s,o)=>{const e=document.querySelector(s);window.scrollTo(0,e.getBoundingClientRect().top+scrollY+o)},sel,off);await sleep(wait);await p.screenshot({path:`${OUT}/phone/${name}.png`})};
 await at('.g-count','E_countdown',-260);
 await at('#events','F_events-order-of-the-day',-10);
 await at('.g-polwall','G_photo-wall',-90);
 await at('#rsvp-sec','H1_rsvp-top',-20);
 await at('#rsvp-sec','H2_rsvp-bottom',620);
 await p.evaluate(()=>document.querySelector('.g-polwall [tabindex]').click());await sleep(1200);await p.screenshot({path:`${OUT}/phone/spare_guest-03.png`});
 await p.close();
 p=await b.newPage();await p.setViewport({width:1440,height:900,deviceScaleFactor:2});
 await go(p,`${H}/?edit=${demo.token}`);await sleep(3500);
 await p.screenshot({path:`${OUT}/laptop/I0_studio-top.png`});
 for(const [i,id] of ['s1','s2','s3','s4'].entries()){const e=await p.$('#'+id);if(e)await e.screenshot({path:`${OUT}/laptop/I${i+1}_studio-step${i+1}.png`});else console.log('missing',id)}
 for(const [k,f] of [['A_Invitation-card_5x7_1500x2100','drawCard'],['B_Save-the-Date_5x7_1500x2100','drawSTD']]){
  const url=await p.evaluate(async(f)=>{const c=document.createElement('canvas');c.width=1500;c.height=2100;await window[f]({canvas:c,bleed:false,g:D.groups[0]});return c.toDataURL('image/png')},f).catch(e=>'ERR '+e);
  if(url.startsWith('data:'))fs.writeFileSync(`${OUT}/cards/${k}.png`,Buffer.from(url.split(',')[1],'base64'));else console.log(k,url);}
 await b.close();console.log('done');
})();
