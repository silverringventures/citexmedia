// Renders CITEX motion-graphic reels (1080x1920, 30fps) frame by frame with Playwright, then encodes with ffmpeg.
// Usage: node make.js <reel> preview t1,t2,...   |   node make.js <reel> video
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const SCR = process.env.SCRATCH || path.join(__dirname, 'tmp'); fs.mkdirSync(SCR, { recursive: true });
const PH = id => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(ROOT, 'photos', id + '.jpg')).toString('base64');
const MARK = fg => `<svg viewBox="0 0 100 100" width="100%" height="100%"><path d="M97 5 H48 C21 5 3 26 3 51 C3 77 21 97 48 97 H97 L90 80 H50 C38 80 30 67 30 51 C30 36 38 23 50 23 H86 Z" fill="${fg}"/><path d="M38 77 V63 L48 57 V77 Z M52 77 V49 L62 41 V77 Z M66 77 V39 L76 48 V77 Z" fill="${fg}"/></svg>`;
const LOGO = `<div class="logo"><div style="width:74px;height:74px">${MARK('#fff')}</div><span class="dv"></span><span class="wm"><b>CITEX</b><small>BY SILVERRING VENTURES</small></span></div>`;

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=block');
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1920px;overflow:hidden;background:#0A2342;font-family:Inter,sans-serif;color:#fff;-webkit-font-smoothing:antialiased}
#stage{position:relative;width:1080px;height:1920px;overflow:hidden;background:#0A2342;background-image:linear-gradient(rgba(255,255,255,.05) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.05) 2px,transparent 2px);background-size:54px 54px}
.L{position:absolute;opacity:0;will-change:transform,opacity}
.full{inset:0}
.ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,35,66,.85) 0%,rgba(10,35,66,.55) 25%,rgba(10,35,66,.7) 55%,rgba(10,35,66,.95) 82%)}
h1,.h{font-family:Montserrat,sans-serif;font-weight:700;letter-spacing:-.02em;line-height:1.06}
.t{left:80px;right:80px}
.big{font-size:96px}.mid{font-size:72px}.sm{font-size:44px;font-family:Inter;font-weight:500;line-height:1.3;letter-spacing:0}
.acc{color:#a9bddd}
.logo{display:flex;align-items:center;gap:14px;color:#fff}
.logo .dv{width:3px;height:66px;background:#fff}
.logo .wm b{display:block;font:700 50px/1 Montserrat,sans-serif;letter-spacing:.06em}
.logo .wm small{display:block;font:600 11.5px/1 Montserrat,sans-serif;letter-spacing:.24em;margin-top:7px}
.pill{display:inline-block;background:#fff;color:#0A2342;font:700 44px Montserrat,sans-serif;padding:26px 40px;border-radius:20px}
.tagl{display:flex;align-items:center;justify-content:center;gap:18px;font:500 34px Montserrat,sans-serif;color:#c8d2e2}
.tagl i{display:block;width:60px;height:2px;background:currentColor}
.bar{height:96px;border-radius:14px;display:flex;align-items:center;padding:0 28px;font:700 40px Montserrat,sans-serif;white-space:nowrap;overflow:hidden}
.foot{position:absolute;left:80px;bottom:300px;font-size:28px;color:rgba(255,255,255,.7)}
`;

const endCard = (id) => `<div class="L full" id="${id}" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:56px;text-align:center;padding:0 90px;background:#0A2342">
  <div style="transform:scale(1.8);margin-bottom:30px">${LOGO}</div>
  <div class="h" style="font-size:76px">Honest home-buying help for Bengaluru</div>
  <div class="tagl"><i></i>Beyond Properties. Better Decisions.<i></i></div>
  <div class="pill">Follow @citexrealty</div></div>`;

const HELPERS = `
const E=id=>document.getElementById(id);
const cl=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-Math.pow(1-cl(x),3);
function vis(id,t,a,b,o={}){const el=E(id);const dy=o.dy??50,f=o.fade??.45,fo=o.fadeOut??.35;let op=0,y=dy;
 if(t>=a&&t<=b){const i=ease((t-a)/f);const out=b>=999?1:cl((b-t)/fo);op=Math.min(i,out);y=dy*(1-i);}
 el.style.opacity=op;el.style.transform='translateY('+y+'px)'+(o.scale?' scale('+o.scale+')':'');return op;}
function kb(id,t,a,b,s0,s1){const el=E(id);const p=cl((t-a)/(b-a));el.style.transform='scale('+(s0+(s1-s0)*p)+')';}
`;

// ---------------- REEL 1: commute rule ----------------
const commute = {
  name: 'dec12-reel-commute-rule', dur: 26.5,
  html: () => `
  <div class="L full" id="p1" style="overflow:hidden"><img class="ph" id="p1i" src="${PH('36997696')}"><div class="shade"></div></div>
  <div class="L t h big" id="a1" style="top:560px">Before you buy a home in Bangalore,</div>
  <div class="L t h big" id="a2" style="top:910px;white-space:nowrap;font-size:88px">open Google Maps.</div>
  <div class="L t h big acc" id="a3" style="top:1030px;white-space:nowrap;font-size:88px">Not the brochure.</div>

  <div class="L t h mid" id="b1" style="top:300px">Set your office as the destination</div>
  <div class="L" id="phone" style="left:190px;top:560px;width:700px;height:900px;border-radius:70px;background:#0e1b2e;border:10px solid #2a3a55;box-shadow:0 30px 80px rgba(0,0,0,.45);padding:70px 44px">
    <div style="background:#fff;border-radius:22px;padding:30px;color:#222;font:600 38px Inter">
      <div style="font-size:26px;color:#5f6670;margin-bottom:8px">To</div><div><span id="typed"></span><span id="caret" style="color:#3E6CB0">|</span></div></div>
    <div id="arr" style="margin-top:26px;background:#fff;border-radius:22px;padding:30px;color:#222;font:600 38px Inter;opacity:0">
      <div style="font-size:26px;color:#5f6670;margin-bottom:8px">Arrive by</div>Monday, 9:00 AM</div>
    <div id="route" style="margin-top:40px;height:330px;border-radius:22px;background:#13243d;position:relative;overflow:hidden;opacity:0">
      <svg width="100%" height="100%" viewBox="0 0 600 330"><path id="rp" d="M40 290 C160 260 140 120 280 140 S440 60 560 40" fill="none" stroke="#7fa3dd" stroke-width="14" stroke-linecap="round" stroke-dasharray="900" stroke-dashoffset="900"/><circle cx="40" cy="290" r="16" fill="#fff"/><circle cx="560" cy="40" r="16" fill="#fff"/></svg></div>
  </div>
  <div class="L t sm" id="b2" style="top:1520px;text-align:center">Peak hour. Not a Sunday morning.</div>

  <div class="L t h mid" id="c1" style="top:380px">Same budget.<br>Very different life.</div>
  <div class="L t" id="c2" style="top:760px">
    <div class="sm" style="margin-bottom:16px">Project A</div>
    <div class="bar" id="barA" style="background:#fff;color:#0A2342;width:0">25 min</div>
    <div class="sm" style="margin:56px 0 16px">Project B</div>
    <div class="bar" id="barB" style="background:#6b7f9e;color:#fff;width:0">1 hr 10 min</div>
  </div>
  <div class="L t h mid acc" id="c3" style="top:1300px">Which would you pick?</div>

  <div class="L t sm" id="d1" style="top:480px">Save 1 hour a day and you get back</div>
  <div class="L t h" id="d2" style="top:600px;font-size:300px;line-height:1"><span id="cnt">0</span></div>
  <div class="L t h mid" id="d3" style="top:930px">hours a year.</div>
  <div class="L t sm acc" id="d4" style="top:1080px">That's more than 10 full days.</div>

  <div class="L t h mid" id="e1" style="top:520px">Test the commute at peak hour before you shortlist.</div>
  <div class="L t" id="e2" style="top:1060px"><div class="pill">Comment MAPS</div><div class="sm" style="margin-top:28px">and we'll DM you our commute checklist.</div></div>
  ${endCard('end')}`,
  js: `
function render(t){
  vis('p1',t,0,3.7,{dy:0,fade:.01}); kb('p1i',t,0,3.7,1.0,1.12);
  vis('a1',t,.15,3.7); vis('a2',t,1.2,3.7); vis('a3',t,2.0,3.7);
  vis('b1',t,3.8,9.1); vis('phone',t,4.0,9.1,{dy:120,fade:.6});
  const s='Your office'; const n=Math.floor(cl((t-4.7)/1.1)*s.length); E('typed').textContent=s.slice(0,n);
  E('caret').style.opacity=(Math.floor(t*2.5)%2)?1:0;
  E('arr').style.opacity=ease((t-6.0)/.4); E('route').style.opacity=ease((t-6.9)/.4);
  E('rp').style.strokeDashoffset=900*(1-ease((t-7.0)/1.4));
  vis('b2',t,6.4,9.1);
  vis('c1',t,9.2,15.1); vis('c2',t,9.6,15.1); vis('c3',t,12.6,15.1);
  E('barA').style.width=(ease((t-10.2)/1.0)*36)+'%'; E('barB').style.width=(ease((t-10.8)/1.6)*100)+'%';
  vis('d1',t,15.2,20.1); vis('d2',t,15.5,20.1,{dy:0}); vis('d3',t,15.9,20.1); vis('d4',t,17.6,20.1);
  E('cnt').textContent=Math.round(ease((t-15.6)/1.8)*250);
  vis('e1',t,20.2,24.1); vis('e2',t,21.0,24.1);
  vis('end',t,24.1,999,{dy:0,fade:.4});
}`
};

// ---------------- REEL 2: carpet vs built-up vs super built-up ----------------
const plan = (id) => `<svg id="${id}" width="900" height="900" viewBox="0 0 900 900" style="position:absolute;left:0;top:0">
  <rect id="${id}bal" x="150" y="700" width="380" height="120" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.35)" stroke-width="6" stroke-dasharray="14 10"/>
  <rect id="${id}floor" x="172" y="172" width="556" height="506" fill="#3E6CB0" opacity="0"/>
  <rect id="${id}walls" x="161" y="161" width="578" height="528" fill="none" stroke="#ffffff" stroke-width="22"/>
  <path d="M450 172 V440 M172 440 H600 M600 440 V678 M450 300 H728" stroke="#ffffff" stroke-width="10" fill="none"/>
  <g font-family="Inter" font-size="30" font-weight="600" fill="rgba(255,255,255,.85)" text-anchor="middle">
    <text x="310" y="315">Living</text><text x="590" y="245">Bed 1</text><text x="590" y="380">Bed 2</text><text x="385" y="565">Kitchen · Dining</text><text x="664" y="565">Bed 3</text><text x="340" y="770">Balcony</text></g></svg>`;
const carpet = {
  name: 'dec14-reel-carpet-area', dur: 29,
  html: () => `
  <div class="L full" id="p1" style="overflow:hidden"><img class="ph" id="p1i" src="${PH('32750273')}"><div class="shade"></div></div>
  <div class="L t h big" id="a1" style="top:640px">Your 1,800 sq ft 3BHK?</div>
  <div class="L t h big acc" id="a2" style="top:1000px">You may walk on only about 1,350.</div>

  <div class="L" id="pl" style="left:90px;top:620px;width:900px;height:900px;transform-origin:50% 50%">${plan('fp')}</div>
  <div class="L t" id="k1" style="top:250px"><div class="h mid">Carpet area</div><div class="sm" style="margin-top:14px">The floor inside your walls. What you actually use.</div></div>
  <div class="L t h" id="k1n" style="top:1540px;font-size:84px">≈ 1,350 sq ft</div>
  <div class="L t" id="k2" style="top:250px"><div class="h mid">Built-up area</div><div class="sm" style="margin-top:14px">Carpet + walls + balcony.</div></div>
  <div class="L t h" id="k2n" style="top:1540px;font-size:84px">≈ 1,500 sq ft</div>

  <div class="L" id="fl" style="left:90px;top:560px;width:900px;height:980px">
    <svg width="900" height="980" viewBox="0 0 900 980">
      <defs><pattern id="hat" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="22" height="22" fill="rgba(169,189,221,.18)"/><line x1="0" y1="0" x2="0" y2="22" stroke="rgba(169,189,221,.6)" stroke-width="6"/></pattern></defs>
      <rect x="40" y="40" width="320" height="300" fill="#3E6CB0" stroke="#fff" stroke-width="10"/>
      <rect x="540" y="40" width="320" height="300" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="8"/>
      <rect x="40" y="420" width="320" height="300" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="8"/>
      <rect x="540" y="420" width="320" height="300" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="8"/>
      <rect id="core" x="370" y="40" width="160" height="680" fill="url(#hat)" stroke="rgba(169,189,221,.8)" stroke-width="4"/>
      <rect id="corr" x="40" y="345" width="820" height="70" fill="url(#hat)" stroke="rgba(169,189,221,.8)" stroke-width="4"/>
      <rect id="club" x="40" y="780" width="820" height="170" rx="20" fill="url(#hat)" stroke="rgba(169,189,221,.8)" stroke-width="4"/>
      <g font-family="Inter" font-weight="700" fill="#fff" text-anchor="middle" style="paint-order:stroke;stroke:#0A2342;stroke-width:8px">
        <text x="200" y="205" font-size="38">Your flat</text>
        <text x="450" y="200" font-size="30">Lifts</text><text x="450" y="560" font-size="30">Lobby</text>
        <text x="450" y="890" font-size="34">Clubhouse · Pool · Gym</text></g>
    </svg></div>
  <div class="L t" id="k3" style="top:250px"><div class="h mid">Super built-up</div><div class="sm" style="margin-top:14px">+ your share of lobby, lifts, corridors and clubhouse.</div></div>
  <div class="L t h" id="k3n" style="top:1580px;font-size:84px">= 1,800 sq ft</div>

  <div class="L t h mid" id="g1" style="top:300px">You pay for 1,800.<br>You use about 1,350.</div>
  <div class="L t" id="g2" style="top:700px">
    <div class="sm" style="margin-bottom:12px">Carpet</div><div class="bar" id="gb1" style="background:#3E6CB0;width:0">1,350</div>
    <div class="sm" style="margin:34px 0 12px">Built-up</div><div class="bar" id="gb2" style="background:#6b7f9e;width:0">1,500</div>
    <div class="sm" style="margin:34px 0 12px">Super built-up</div><div class="bar" id="gb3" style="background:#fff;color:#0A2342;width:0">1,800</div>
  </div>
  <div class="L t" id="g3" style="top:1330px"><div class="h" style="font-size:56px">Under RERA, builders must state the carpet area.</div><div class="h acc" style="font-size:56px;margin-top:22px">Compare ₹ per carpet sq ft.</div></div>
  <div class="L t sm" id="g4" style="top:1640px;font-size:28px;color:rgba(255,255,255,.65)">Illustrative figures. Loading varies by project.</div>
  ${endCard('end')}`,
  js: `
function render(t){
  vis('p1',t,0,4.1,{dy:0,fade:.01}); kb('p1i',t,0,4.1,1.0,1.1);
  vis('a1',t,.15,4.1); vis('a2',t,1.6,4.1);
  vis('pl',t,4.2,16.1,{dy:60,fade:.6});
  E('fpfloor').setAttribute('opacity', .9*ease((t-5.0)/.8));
  const bu=ease((t-10.4)/.6); E('fpbal').setAttribute('fill','rgba(62,108,176,'+(.08+.8*bu)+')'); E('fpbal').setAttribute('stroke-dasharray', bu>.5?'0':'14 10');
  E('fpwalls').setAttribute('stroke', bu>0 ? 'rgb('+Math.round(255-86*bu)+','+Math.round(255-66*bu)+','+Math.round(255-34*bu)+')' : '#fff');
  vis('k1',t,4.6,10.1); vis('k1n',t,5.6,10.1);
  vis('k2',t,10.2,16.1); vis('k2n',t,11.0,16.1);
  vis('fl',t,16.2,22.1,{dy:60,fade:.6});
  ['core','corr','club'].forEach((id,i)=>E(id).style.opacity=ease((t-16.9-i*.45)/.4));
  vis('k3',t,16.5,22.1); vis('k3n',t,18.4,22.1);
  vis('g1',t,22.2,26.6); vis('g2',t,22.6,26.6);
  E('gb1').style.width=(ease((t-23.0)/1.0)*75)+'%'; E('gb2').style.width=(ease((t-23.3)/1.0)*83.3)+'%'; E('gb3').style.width=(ease((t-23.6)/1.0)*100)+'%';
  vis('g3',t,24.2,26.6); vis('g4',t,24.6,26.6);
  vis('end',t,26.6,999,{dy:0,fade:.4});
}`
};

// ---------------- REEL 3: why CITEX exists (brand story, 7 Dec) ----------------
const CH = [
  ['100+ projects to compare', 90, 360, -4], ['“Only 2 units left!”', 470, 520, 5], ['Possession: 2027… or 2029?', 70, 700, 3],
  ['Hidden loading: 30%', 520, 880, -6], ['“10 mins from the airport”', 80, 1060, -2], ['Token amount today, please', 430, 1240, 4],
  ['Pre-launch price ends Sunday', 60, 1420, -5], ['Which builder can I trust?', 380, 1600, 3]];
const why = {
  name: 'dec07-reel-why-citex', dur: 25.5,
  html: () => `
  <div class="L full" id="p1" style="overflow:hidden"><img class="ph" id="p1i" src="${PH('7045919')}" style="object-position:40% 50%"><div class="shade"></div></div>
  <div class="L t h big" id="a1" style="top:700px">Buying a home in Bengaluru</div>
  <div class="L t h big acc" id="a2" style="top:930px">shouldn't feel like this.</div>

  <div class="L t h mid" id="b0" style="top:200px">Sound familiar?</div>
  ${CH.map(([txt, x, y, r], i) => `<div class="L" id="ch${i}" style="left:${x}px;top:${y}px"><div style="transform:rotate(${r}deg);background:${i % 3 === 1 ? '#fff' : i % 3 === 2 ? '#3E6CB0' : '#13243d'};color:${i % 3 === 1 ? '#0A2342' : '#fff'};border:3px solid rgba(255,255,255,.25);border-radius:22px;padding:30px 36px;font:700 44px Montserrat,sans-serif;white-space:nowrap;box-shadow:0 20px 50px rgba(0,0,0,.35)">${txt}</div></div>`).join('')}

  <div class="L t h mid" id="c1" style="top:640px;text-align:center">So we started</div>
  <div class="L" id="c2" style="left:0;right:0;top:820px;display:flex;justify-content:center"><div style="transform:scale(2.4);transform-origin:50% 0">${LOGO}</div></div>
  <div class="L t sm acc" id="c3" style="top:1180px;text-align:center">Beyond Properties. Better Decisions.</div>

  <div class="L t" id="d0" style="top:330px"><div class="sm acc">Our promise to every buyer</div></div>
  ${['Only trusted, RERA-registered builders', 'A shortlist of 3 to 5 homes that truly fit you', 'Honest advice, even when it is “don’t buy”', '₹0 fees for home buyers. Always.'].map((x, i) => `<div class="L t" id="d${i + 1}" style="top:${470 + i * 250}px;display:flex;gap:34px;align-items:flex-start"><div style="flex:none;width:96px;height:96px;border-radius:50%;background:${i === 3 ? '#fff' : '#3E6CB0'};color:${i === 3 ? '#0A2342' : '#fff'};display:grid;place-items:center;font:800 54px Montserrat">✓</div><div class="h" style="font-size:62px;padding-top:4px">${x}</div></div>`).join('')}
  ${endCard('end')}`,
  js: `
function render(t){
  vis('p1',t,0,4.0,{dy:0,fade:.01}); kb('p1i',t,0,4.0,1.0,1.1);
  vis('a1',t,.15,4.0); vis('a2',t,1.3,4.0);
  vis('b0',t,4.1,11.0);
  for(let i=0;i<${CH.length};i++){ const a=4.4+i*.62; const op=vis('ch'+i,t,a,11.0,{dy:0,fade:.25,fadeOut:.5});
    const p=ease((t-a)/.3); const out=cl((t-10.4)/.6); E('ch'+i).style.transform='scale('+((0.6+0.4*p)*(1-0.3*out))+') translateY('+(-120*out)+'px)'; }
  vis('c1',t,11.1,15.0); vis('c2',t,11.6,15.0,{dy:0,fade:.6}); vis('c3',t,12.6,15.0);
  vis('d0',t,15.1,22.0); for(let i=1;i<=4;i++) vis('d'+i,t,15.4+(i-1)*1.2,22.0,{dy:40});
  vis('end',t,22.0,999,{dy:0,fade:.4});
}`
};

// ---------------- REEL 4: POV 14th site visit (10 Dec) ----------------
const brochure = (n, y, r, id) => `<div class="L" id="${id}" style="left:150px;top:${y}px;width:780px"><div style="transform:rotate(${r}deg);background:#fff;color:#0A2342;border-radius:24px;padding:40px 46px;box-shadow:0 24px 60px rgba(0,0,0,.4)">
  <div style="font:600 30px Inter;color:#3E6CB0;letter-spacing:.06em;text-transform:uppercase">Project #${n} brochure</div>
  <div class="h" style="font-size:62px;margin-top:12px;color:#0A2342">10 mins from the airport*</div></div></div>`;
const pov = {
  name: 'dec10-reel-14th-site-visit', dur: 19.5,
  html: () => `
  <div class="L full" id="p1" style="overflow:hidden"><img class="ph" id="p1i" src="${PH('15599232')}"><div class="shade"></div></div>
  <div class="L t h" id="a0" style="top:560px;font-size:64px;color:#a9bddd">POV:</div>
  <div class="L t h big" id="a1" style="top:660px">It's your site visit <span style="white-space:nowrap">#<span id="n">1</span></span></div>
  <div class="L t h big acc" id="a2" style="top:900px">this month 😮‍💨</div>

  <div class="L t sm" id="b0" style="top:420px;color:#a9bddd">Sales team:</div>
  <div class="L" id="b1" style="left:80px;top:500px;max-width:860px;background:#fff;color:#0A2342;border-radius:40px 40px 40px 8px;padding:44px 50px;font:700 66px/1.15 Montserrat,sans-serif">“Sir, this is the last unit left.”</div>
  <div class="L" id="b2" style="right:80px;top:900px;max-width:760px;background:#3E6CB0;color:#fff;border-radius:40px 40px 8px 40px;padding:40px 46px;font:600 50px/1.25 Inter">Project #9 said the same last week 🙃</div>

  <div class="L t h mid" id="c0" style="top:250px">Every brochure:</div>
  ${brochure(4, 450, -4, 'c1')}${brochure(7, 790, 3, 'c2')}${brochure(12, 1130, -2, 'c3')}
  <div class="L" id="c4" style="right:90px;top:1480px"><div style="transform:rotate(-8deg);border:8px solid #a9bddd;color:#a9bddd;border-radius:20px;padding:18px 34px;font:800 76px Montserrat,sans-serif">*at 3 AM</div></div>

  <div class="L t h big" id="d0" style="top:300px">Or…</div>
  <div class="L t" id="d1" style="top:520px;background:#fff;color:#0A2342;border-radius:32px;padding:56px 56px 60px;box-shadow:0 30px 80px rgba(0,0,0,.4)">
    <div style="font:600 32px Inter;color:#3E6CB0;letter-spacing:.06em;text-transform:uppercase">Your CITEX shortlist</div>
    <div class="h" style="font-size:84px;margin:16px 0 40px;color:#0A2342">3 projects.<br>Not 14.</div>
    ${['Commute under 30 min', 'K‑RERA registered', 'Within your budget'].map((x, i) => `<div id="d1r${i}" style="display:flex;gap:26px;align-items:center;font:600 48px Inter;margin-top:${i ? 26 : 0}px;opacity:0"><span style="width:70px;height:70px;border-radius:50%;background:#0A2342;color:#fff;display:grid;place-items:center;font:800 40px Montserrat">✓</span>${x}</div>`).join('')}
  </div>
  <div class="L t sm" id="d2" style="top:1420px">Tag the friend who needs this 👇</div>
  ${endCard('end')}`,
  js: `
function render(t){
  vis('p1',t,0,3.5,{dy:0,fade:.01}); kb('p1i',t,0,3.5,1.0,1.1);
  vis('a0',t,.1,3.5); vis('a1',t,.3,3.5); vis('a2',t,2.0,3.5);
  E('n').textContent=Math.max(1,Math.round(ease((t-.5)/1.4)*14));
  vis('b0',t,3.6,7.5); vis('b1',t,3.7,7.5,{dy:30}); vis('b2',t,5.3,7.5,{dy:30});
  vis('c0',t,7.6,12.0); vis('c1',t,7.9,12.0,{dy:-80,fade:.3}); vis('c2',t,8.6,12.0,{dy:-80,fade:.3}); vis('c3',t,9.3,12.0,{dy:-80,fade:.3});
  const s=vis('c4',t,10.3,12.0,{dy:0,fade:.2}); E('c4').style.transform='scale('+(1.6-0.6*ease((t-10.3)/.25))+')';
  vis('d0',t,12.1,16.4); vis('d1',t,12.7,16.4,{dy:80,fade:.5});
  for(let i=0;i<3;i++) E('d1r'+i).style.opacity=ease((t-13.5-i*.45)/.35);
  vis('d2',t,15.0,16.4);
  vis('end',t,16.4,999,{dy:0,fade:.4});
}`
};

// ---------------- REEL 5: true cost of a ₹1.5 Cr home (16 Dec) ----------------
const COST = [['Base price', '₹1,50,00,000', 0], ['GST (5%, under construction)', '+ ₹7,50,000', 7.5], ['Stamp duty + registration (about 7%)', '+ ₹10,50,000', 10.5], ['Maintenance deposit, legal, misc.', '+ ₹2,50,000', 2.5]];
const truecost = {
  name: 'dec16-reel-true-cost', dur: 26.5,
  html: () => `
  <div class="L full" id="p1" style="overflow:hidden"><img class="ph" id="p1i" src="${PH('7045915')}"><div class="shade"></div></div>
  <div class="L t h big" id="a1" style="top:640px">Your dream flat costs ₹1.5 Cr.</div>
  <div class="L t h big acc" id="a2" style="top:980px">Your bank account will see more.</div>

  <div class="L t sm acc" id="b0" style="top:300px">What you actually pay</div>
  <div class="L t" id="rc" style="top:400px;background:#fff;color:#0A2342;border-radius:30px;padding:50px 50px 40px;box-shadow:0 30px 80px rgba(0,0,0,.4)">
    ${COST.map(([k, v], i) => `<div id="r${i}" style="display:flex;justify-content:space-between;gap:30px;align-items:baseline;padding:26px 0;border-bottom:3px dashed #d9dde3;opacity:0"><span style="font:600 38px/1.25 Inter;max-width:470px">${k}</span><span style="font:800 44px Montserrat;white-space:nowrap;color:${i ? '#3E6CB0' : '#0A2342'}">${v}</span></div>`).join('')}
    <div style="display:flex;justify-content:space-between;align-items:baseline;padding-top:34px"><span style="font:800 46px Montserrat">Total</span><span style="font:800 72px Montserrat">₹<span id="tot">1.50</span> Cr</span></div>
  </div>
  <div class="L t sm" id="b9" style="top:1500px;font-size:30px;color:rgba(255,255,255,.7)">Illustrative. Karnataka rates; check current figures for your deal.</div>

  <div class="L t h mid" id="c1" style="top:420px">Plan for about</div>
  <div class="L t h" id="c2" style="top:540px;font-size:260px;line-height:1">14%</div>
  <div class="L t h mid" id="c3" style="top:830px">on top of the base price.</div>
  <div class="L t sm acc" id="c4" style="top:1120px">Buying ready-to-move? No GST, but check the Occupancy Certificate.</div>

  <div class="L t h mid" id="e1" style="top:520px">Always ask for the all-inclusive cost sheet. In writing.</div>
  <div class="L t" id="e2" style="top:1060px"><div class="pill">Comment COST</div><div class="sm" style="margin-top:28px">and we'll send you our cost checklist.</div></div>
  ${endCard('end')}`,
  js: `
function render(t){
  vis('p1',t,0,3.8,{dy:0,fade:.01}); kb('p1i',t,0,3.8,1.0,1.1);
  vis('a1',t,.15,3.8); vis('a2',t,1.5,3.8);
  vis('b0',t,3.9,13.9); vis('rc',t,4.0,13.9,{dy:80,fade:.5}); vis('b9',t,6,13.9);
  const st=[4.6,6.4,8.4,10.4]; const add=[0,7.5,10.5,2.5]; let tot=150;
  for(let i=0;i<4;i++){ E('r'+i).style.opacity=ease((t-st[i])/.4); tot+=add[i]*ease((t-st[i]-.3)/1.1); }
  E('tot').textContent=(tot/100).toFixed(2);
  vis('c1',t,14.0,19.9); vis('c2',t,14.4,19.9,{dy:0}); vis('c3',t,15.0,19.9); vis('c4',t,16.6,19.9);
  E('c2').style.transform='scale('+(0.7+0.3*ease((t-14.4)/.5))+')'; E('c2').style.transformOrigin='0 50%';
  vis('e1',t,20.0,23.9); vis('e2',t,20.8,23.9);
  vis('end',t,23.9,999,{dy:0,fade:.4});
}`
};

// ---------------- REEL 6: North Bangalore in 30 seconds (19 Dec) ----------------
const north = {
  name: 'dec19-reel-north-bangalore', dur: 28,
  html: () => `
  <div class="L full" id="p1" style="overflow:hidden"><img class="ph" id="p1i" src="${PH('39456780')}" style="object-position:50% 45%"><div class="shade"></div></div>
  <div class="L t h" id="a0" style="top:560px;font-size:44px;color:#a9bddd">Area guide</div>
  <div class="L t h big" id="a1" style="top:640px">North Bangalore</div>
  <div class="L t h big acc" id="a2" style="top:770px">in 30 seconds</div>

  <div class="L t h mid" id="b0" style="top:240px">Hebbal to the airport</div>
  <div class="L" id="mp" style="left:90px;top:420px;width:900px;height:1100px">
    <svg width="900" height="1100" viewBox="0 0 900 1100" font-family="Inter">
      <circle cx="450" cy="950" r="130" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.4)" stroke-width="4" stroke-dasharray="12 10"/>
      <circle cx="450" cy="950" r="14" fill="#fff"/><text x="450" y="1010" text-anchor="middle" font-size="30" font-weight="600" fill="rgba(255,255,255,.8)">City centre</text>
      <path id="rt" d="M450 940 L470 720 L520 520 L560 300 L600 110" fill="none" stroke="#7fa3dd" stroke-width="14" stroke-linecap="round" stroke-dasharray="1000" stroke-dashoffset="1000"/>
      ${[[470, 720, 'Hebbal', 'Manyata Tech Park nearby'], [520, 520, 'Yelahanka', 'Established, greener suburb'], [560, 300, 'Devanahalli', 'Aerospace & IT parks'], [600, 110, 'Kempegowda Airport', '']].map(([x, y, n, s], i) => `<g id="pin${i}" opacity="0"><circle cx="${x}" cy="${y}" r="${i === 3 ? 26 : 20}" fill="${i === 3 ? '#fff' : '#3E6CB0'}" stroke="#0A2342" stroke-width="6"/><text x="${x - 44}" y="${y + 4}" text-anchor="end" font-size="42" font-weight="800" fill="#fff">${n}</text>${s ? `<text x="${x - 44}" y="${y + 50}" text-anchor="end" font-size="30" font-weight="500" fill="#a9bddd">${s}</text>` : ''}</g>`).join('')}
      <g id="plane" opacity="0" transform="translate(640 80)"><path d="M0 20 L60 0 L66 8 L30 26 L44 50 L36 54 L18 32 L4 38 Z" fill="#fff"/></g>
    </svg></div>

  <div class="L t" id="c0" style="top:300px"><div class="sm acc">Why buyers look here</div></div>
  ${['Close to the airport, plus aerospace and IT parks', 'Manyata Tech Park is a short drive away', 'Newer projects and larger homes for the budget'].map((x, i) => `<div class="L t" id="c${i + 1}" style="top:${440 + i * 260}px;display:flex;gap:34px;align-items:flex-start"><div style="flex:none;width:96px;height:96px;border-radius:50%;background:#3E6CB0;display:grid;place-items:center;font:800 54px Montserrat">✓</div><div class="h" style="font-size:60px;padding-top:4px">${x}</div></div>`).join('')}

  <div class="L t" id="d0" style="top:300px"><div class="sm acc">Check before you buy</div></div>
  ${['Peak-hour traffic at the Hebbal flyover', 'Water source and supply for the project', 'Airport metro targets 2027. It is not running yet'].map((x, i) => `<div class="L t" id="d${i + 1}" style="top:${440 + i * 260}px;display:flex;gap:34px;align-items:flex-start"><div style="flex:none;width:96px;height:96px;border-radius:50%;background:#fff;color:#0A2342;display:grid;place-items:center;font:800 58px Montserrat">!</div><div class="h" style="font-size:60px;padding-top:4px">${x}</div></div>`).join('')}

  <div class="L t h mid" id="e1" style="top:520px">Want the projects worth seeing here?</div>
  <div class="L t" id="e2" style="top:900px"><div class="pill">Comment NORTH</div><div class="sm" style="margin-top:28px">and we'll DM you our shortlist.</div></div>
  ${endCard('end')}`,
  js: `
function render(t){
  vis('p1',t,0,3.8,{dy:0,fade:.01}); kb('p1i',t,0,3.8,1.0,1.12);
  vis('a0',t,.1,3.8); vis('a1',t,.3,3.8); vis('a2',t,1.4,3.8);
  vis('b0',t,3.9,10.9); vis('mp',t,3.9,10.9,{dy:0,fade:.4});
  E('rt').style.strokeDashoffset=1000*(1-ease((t-4.4)/3.6));
  [4.9,6.0,7.1,8.2].forEach((a,i)=>E('pin'+i).setAttribute('opacity',ease((t-a)/.4)));
  const pp=ease((t-8.4)/1.6); E('plane').setAttribute('opacity',pp>0?Math.min(1,pp*3):0); E('plane').setAttribute('transform','translate('+(560+200*pp)+' '+(140-120*pp)+') rotate(-20)');
  vis('c0',t,11.0,16.9); for(let i=1;i<=3;i++) vis('c'+i,t,11.3+(i-1)*1.3,16.9,{dy:40});
  vis('d0',t,17.0,22.9); for(let i=1;i<=3;i++) vis('d'+i,t,17.3+(i-1)*1.3,22.9,{dy:40});
  vis('e1',t,23.0,25.4); vis('e2',t,23.6,25.4);
  vis('end',t,25.4,999,{dy:0,fade:.4});
}`
};

const REELS = { commute, carpet, why, pov, truecost, north };
(async () => {
  const [, , which, mode, times] = process.argv;
  const R = REELS[which];
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body><div id="stage">${R.html()}</div><script>${HELPERS}${R.js}</script></body></html>`;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  if (mode === 'preview') {
    const ts = times.split(',').map(Number);
    for (const t of ts) { await p.evaluate(t => render(t), t); await p.screenshot({ path: `${SCR}/${which}-${t}.png` }); }
  } else {
    const dir = `${SCR}/frames-${which}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
    const N = Math.round(R.dur * 30);
    for (let i = 0; i < N; i++) {
      await p.evaluate(t => render(t), i / 30);
      await p.screenshot({ path: `${dir}/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
    }
    const out = path.join(__dirname, `citex-${R.name}.mp4`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', `${dir}/%05d.jpg`, '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo',
      '-shortest', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out]);
    fs.rmSync(dir, { recursive: true, force: true });
    console.log('wrote', out);
  }
  await b.close();
})();
