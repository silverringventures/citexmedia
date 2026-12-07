// Renders the Citex Realty week-1 creatives (7–14 Dec 2026) to PNG with Playwright.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const PH = id => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, '..', 'photos', id + '.jpg')).toString('base64');
const img = (id, pos = '50% 50%') => `<img src="${PH(id)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${pos}">`;
const NAVY = '10,35,66';
const OUT = path.join(__dirname, '..', 'images');

const C = { blue: '#0A2342', deep: '#061a33', tan: '#3E6CB0', ink: '#222222', mute: '#5f6670', soft: '#F5F5F5', line: '#d9dde3', white: '#ffffff', char: '#222222' };

// ---------- brand pieces ----------
const MARK = (fg, h) => `<svg width="${h}" height="${h}" viewBox="0 0 100 100"><path d="M97 5 H48 C21 5 3 26 3 51 C3 77 21 97 48 97 H97 L90 80 H50 C38 80 30 67 30 51 C30 36 38 23 50 23 H86 Z" fill="${fg}"/><path d="M38 77 V63 L48 57 V77 Z M52 77 V49 L62 41 V77 Z M66 77 V39 L76 48 V77 Z" fill="${fg}"/></svg>`;
// horizontal lock-up: mark | CITEX / BY SILVERRING VENTURES
const logo = (theme) => {
  const fg = theme === 'light' ? C.blue : '#ffffff';
  return `<div class="logo" style="color:${fg}">${MARK(fg, 74)}<span class="dv"></span><span class="wm"><b>CITEX</b><small>BY SILVERRING VENTURES</small></span></div>`;
};
const tagline = (col) => `<div class="tagl" style="color:${col}"><i></i>Beyond Properties. Better Decisions.<i></i></div>`;

// seeded random
function rng(seed) { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; }

// Bangalore skyline: back towers, Vidhana-Soudha-like dome, front towers, trees, metro viaduct with train
function skyline(w, h, seed = 7, train = true) {
  const r = rng(seed); let svg = '';
  // back layer
  let x = -10;
  while (x < w) { const bw = 50 + r() * 70, bh = h * (0.35 + r() * 0.45); svg += `<rect x="${x}" y="${h - bh}" width="${bw}" height="${bh}" fill="rgba(255,255,255,.10)"/>`; x += bw + 6 + r() * 10; }
  // dome building
  const dx = w * 0.28, dw = 300, by = h - 120;
  svg += `<g fill="rgba(255,255,255,.30)">
    <rect x="${dx - dw / 2}" y="${by}" width="${dw}" height="120"/>
    <rect x="${dx - 70}" y="${by - 40}" width="140" height="40"/>
    <path d="M${dx - 62} ${by - 40} Q${dx} ${by - 150} ${dx + 62} ${by - 40} Z"/>
    <rect x="${dx - 4}" y="${by - 175}" width="8" height="34"/>
    <path d="M${dx - dw / 2 + 10} ${by} Q${dx - dw / 2 + 35} ${by - 50} ${dx - dw / 2 + 60} ${by} Z"/>
    <path d="M${dx + dw / 2 - 60} ${by} Q${dx + dw / 2 - 35} ${by - 50} ${dx + dw / 2 - 10} ${by} Z"/>
  </g>`;
  for (let i = 0; i < 11; i++) svg += `<rect x="${dx - dw / 2 + 18 + i * 25}" y="${by + 20}" width="9" height="100" fill="rgba(18,42,143,.35)"/>`;
  // front towers with windows
  const towers = [[w * 0.55, 90, h * 0.82], [w * 0.66, 120, h * 0.62], [w * 0.80, 80, h * 0.92], [w * 0.90, 110, h * 0.55], [w * 0.04, 100, h * 0.6]];
  for (const [tx, tw, th] of towers) {
    svg += `<rect x="${tx}" y="${h - th}" width="${tw}" height="${th}" fill="rgba(255,255,255,.22)"/><rect x="${tx}" y="${h - th}" width="8" height="${th}" fill="rgba(255,255,255,.35)"/>`;
    for (let yy = h - th + 18; yy < h - 30; yy += 28) for (let xx = tx + 18; xx < tx + tw - 14; xx += 22) if (r() > 0.35) svg += `<rect x="${xx}" y="${yy}" width="10" height="12" fill="rgba(255,255,255,${r() > 0.85 ? .9 : .28})"/>`;
  }
  // trees (garden city)
  for (let i = 0; i < 14; i++) { const cx = r() * w, rad = 18 + r() * 22; svg += `<circle cx="${cx}" cy="${h - rad * 0.6}" r="${rad}" fill="rgba(255,255,255,.16)"/>`; }
  // metro viaduct + train
  const ly = h - 70;
  svg += `<rect x="0" y="${ly}" width="${w}" height="10" fill="rgba(255,255,255,.55)"/>`;
  for (let px = 40; px < w; px += 160) svg += `<rect x="${px}" y="${ly + 10}" width="14" height="60" fill="rgba(255,255,255,.40)"/>`;
  if (train) {
    const t0 = w * 0.42;
    svg += `<g><rect x="${t0}" y="${ly - 40}" width="300" height="38" rx="12" fill="${C.tan}"/>`;
    for (let i = 0; i < 9; i++) svg += `<rect x="${t0 + 18 + i * 31}" y="${ly - 32}" width="20" height="14" rx="3" fill="#fff" opacity=".9"/>`;
    svg += `</g>`;
  }
  svg += `<rect x="0" y="${h - 4}" width="${w}" height="4" fill="rgba(255,255,255,.5)"/>`;
  return `<svg class="sky" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${svg}</svg>`;
}

// schematic Bangalore map
const AREAS = [
  { k: 'north', n: 'North Bangalore', x: 0, y: -0.78, lx: -30, ly: 10, a: 'end' },
  { k: 'hennur', n: 'Hennur–Thanisandra', x: 0.5, y: -0.48, lx: 32, ly: 10, a: 'start' },
  { k: 'white', n: 'Whitefield', x: 0.82, y: 0.05, lx: 32, ly: 10, a: 'start' },
  { k: 'sarj', n: 'Sarjapur Road', x: 0.5, y: 0.62, lx: 32, ly: 10, a: 'start' },
  { k: 'kana', n: 'Kanakapura Road', x: -0.4, y: 0.72, lx: -32, ly: 10, a: 'end' },
];
function map(size, active, dark, W = size) {
  const cx0 = W / 2, c = size / 2, R = size * 0.40;
  const stroke = dark ? 'rgba(255,255,255,.5)' : C.line, txt = dark ? '#fff' : C.ink, dot = dark ? 'rgba(255,255,255,.55)' : '#b7bfd6';
  let s = `<circle cx="${cx0}" cy="${c}" r="${R}" fill="${dark ? 'rgba(255,255,255,.06)' : '#fff'}" stroke="${stroke}" stroke-width="3" stroke-dasharray="10 10"/>`;
  s += `<circle cx="${cx0}" cy="${c}" r="${R * 0.45}" fill="none" stroke="${stroke}" stroke-width="2"/>`;
  s += `<circle cx="${cx0}" cy="${c}" r="10" fill="${dark ? '#fff' : C.blue}"/><text x="${cx0}" y="${c + 44}" text-anchor="middle" font-size="24" font-weight="600" fill="${dark ? 'rgba(255,255,255,.8)' : C.mute}">City centre</text>`;
  s += `<text x="${cx0}" y="${c - R - 18}" text-anchor="middle" font-size="22" font-weight="700" fill="${dark ? 'rgba(255,255,255,.7)' : C.mute}">N</text>`;
  for (const a of AREAS) {
    const ax = cx0 + a.x * R, ay = c + a.y * R, on = active === 'all' || active === a.k;
    s += `<line x1="${cx0}" y1="${c}" x2="${ax}" y2="${ay}" stroke="${on ? C.tan : stroke}" stroke-width="${on && active !== 'all' ? 5 : 2}"/>`;
    s += `<circle cx="${ax}" cy="${ay}" r="${on ? 20 : 12}" fill="${on ? C.tan : dot}" stroke="${dark ? C.blue : '#fff'}" stroke-width="5"/>`;
    if (on && active === 'all') s += `<text x="${ax + a.lx}" y="${ay + a.ly}" text-anchor="${a.a}" font-size="30" font-weight="800" fill="${txt}" style="paint-order:stroke;stroke:${C.blue};stroke-width:8px">${a.n}</text>`;
  }
  return `<svg width="${W}" height="${size}" viewBox="0 0 ${W} ${size}" font-family="Inter">${s}</svg>`;
}

// line icons
const ICON = {
  funnel: `<path d="M30 40 H190 L130 110 V170 L90 190 V110 Z" fill="none" stroke="${C.blue}" stroke-width="12" stroke-linejoin="round"/><circle cx="110" cy="40" r="0"/>`,
  shield: `<path d="M110 20 L185 48 V105 C185 150 150 180 110 198 C70 180 35 150 35 105 V48 Z" fill="none" stroke="${C.blue}" stroke-width="12" stroke-linejoin="round"/><path d="M75 108 L102 135 L150 82" fill="none" stroke="${C.tan}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`,
  visit: `<rect x="20" y="70" width="80" height="120" fill="none" stroke="${C.blue}" stroke-width="12"/><rect x="120" y="40" width="80" height="150" fill="none" stroke="${C.blue}" stroke-width="12"/><path d="M40 100h40M40 130h40M140 75h40M140 105h40M140 135h40" stroke="${C.blue}" stroke-width="10"/><circle cx="110" cy="30" r="0"/><path d="M90 200 H130" stroke="${C.tan}" stroke-width="14" stroke-linecap="round"/>`,
  doc: `<path d="M50 20 H140 L180 60 V200 H50 Z" fill="none" stroke="${C.blue}" stroke-width="12" stroke-linejoin="round"/><path d="M140 20 V60 H180" fill="none" stroke="${C.blue}" stroke-width="12" stroke-linejoin="round"/><path d="M75 95h80M75 125h80M75 155h50" stroke="${C.blue}" stroke-width="10"/><circle cx="160" cy="170" r="26" fill="${C.tan}"/><path d="M148 170 L157 179 L173 162" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
};
const icon = (k, sz = 220) => `<svg width="${sz}" height="${sz}" viewBox="0 0 220 220">${ICON[k]}</svg>`;

// highlight icons (white strokes)
const HI = {
  projects: `<rect x="45" y="70" width="55" height="100" fill="none" stroke="#fff" stroke-width="13"/><rect x="118" y="40" width="58" height="130" fill="none" stroke="#fff" stroke-width="13"/><path d="M30 172h160" stroke="#fff" stroke-width="13" stroke-linecap="round"/>`,
  locations: `<path d="M110 185 C110 185 55 125 55 90 A55 55 0 0 1 165 90 C165 125 110 185 110 185 Z" fill="none" stroke="#fff" stroke-width="13" stroke-linejoin="round"/><circle cx="110" cy="90" r="20" fill="#fff"/>`,
  insights: `<path d="M40 175 H185" stroke="#fff" stroke-width="13" stroke-linecap="round"/><rect x="55" y="120" width="26" height="45" fill="#fff"/><rect x="97" y="90" width="26" height="75" fill="#fff"/><rect x="139" y="55" width="26" height="110" fill="#fff"/><path d="M50 95 L95 62 L125 78 L175 38" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
  tips: `<path d="M110 35 A50 50 0 0 1 140 125 V145 H80 V125 A50 50 0 0 1 110 35 Z" fill="none" stroke="#fff" stroke-width="13" stroke-linejoin="round"/><path d="M85 168 H135 M95 190 H125" stroke="#fff" stroke-width="12" stroke-linecap="round"/>`,
  ask: `<path d="M40 60 Q40 40 60 40 H160 Q180 40 180 60 V130 Q180 150 160 150 H95 L60 182 V150 Q40 150 40 130 Z" fill="none" stroke="#fff" stroke-width="13" stroke-linejoin="round"/><circle cx="80" cy="95" r="10" fill="#fff"/><circle cx="110" cy="95" r="10" fill="#fff"/><circle cx="140" cy="95" r="10" fill="#fff"/>`,
};

// ---------- CSS ----------
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=block');
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,sans-serif;-webkit-font-smoothing:antialiased}
.s{position:relative;overflow:hidden;display:flex;flex-direction:column}
.blue{background:${C.blue};color:#fff;background-image:linear-gradient(rgba(255,255,255,.07) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.07) 2px,transparent 2px);background-size:54px 54px}
.white{background:${C.soft};color:${C.ink}}
.tan{background:${C.char};color:#fff}
.logo{display:flex;align-items:center;gap:14px}
.logo .dv{width:3px;height:66px;background:currentColor}
.logo .wm b{display:block;font:700 50px/1 Montserrat,sans-serif;letter-spacing:.06em}
.logo .wm small{display:block;font:600 11.5px/1 Montserrat,sans-serif;letter-spacing:.24em;margin-top:7px}
.tagl{display:flex;align-items:center;gap:18px;font:500 30px/1.2 Montserrat,sans-serif}
.tagl i{display:block;width:56px;height:2px;background:currentColor}
h1,h2,.kick,.big{font-family:Montserrat,sans-serif}
.top{display:flex;justify-content:space-between;align-items:center;padding:64px 72px 0}
.pg{font-size:26px;font-weight:700;padding:10px 20px;border-radius:40px;border:3px solid currentColor;opacity:.8}
.foot{display:flex;justify-content:space-between;align-items:center;padding:0 72px 56px;font-size:28px;font-weight:600;margin-top:auto}
.swipe{display:flex;align-items:center;gap:12px;font-weight:700;font-size:28px}
.body{padding:56px 72px 0;display:flex;flex-direction:column;gap:30px;flex:1}
h1{font-weight:700;letter-spacing:-.025em;line-height:1.04}
h2{font-weight:700;letter-spacing:-.025em;line-height:1.06;font-size:80px}
p.lead{font-size:44px;line-height:1.32;font-weight:500}
.kick{font-size:30px;font-weight:700;color:${C.tan}}
.blue .kick,.tan .kick{color:#a9bddd}
.sky{position:absolute;left:0;bottom:0}
.list{display:flex;flex-direction:column;gap:22px}
.row{display:flex;gap:26px;align-items:flex-start;font-size:42px;line-height:1.25;font-weight:600;padding:30px 32px;background:#fff;border:2px solid ${C.line};border-radius:18px}
.tick{flex:none;width:48px;height:48px;border-radius:12px;background:${C.blue};display:grid;place-items:center;margin-top:-2px}
.chips{display:flex;flex-wrap:wrap;gap:14px}
.chip{font-size:28px;font-weight:700;padding:12px 22px;border-radius:40px;background:#fff;color:${C.blue};border:2px solid ${C.line}}
.note{font-size:24px;color:${C.mute};font-weight:500}
`;
const tick = `<span class="tick"><svg width="30" height="30" viewBox="0 0 30 30"><path d="M6 15 L12 21 L24 8" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
const arrow = (col) => `<svg width="44" height="28" viewBox="0 0 44 28"><path d="M2 14 H38 M26 3 L40 14 L26 25" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const page = (w, h, cls, inner) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body><div class="s ${cls}" style="width:${w}px;height:${h}px">${inner}</div></body></html>`;

const F = [1080, 1350], V = [1080, 1920];
const foot = (theme, swipe) => `<div class="foot" style="color:${theme === 'light' ? C.mute : 'rgba(255,255,255,.85)'}"><span>@citexrealty</span>${swipe ? `<span class="swipe" style="color:${theme === 'light' ? C.blue : '#fff'}">Swipe ${arrow(theme === 'light' ? C.blue : '#fff')}</span>` : ''}</div>`;

function cover({ kick, title, sub, art = 'sky', size = 104, pg }) {
  const artH = art === 'sky' ? 420 : 0;
  return page(...F, 'blue', `
    <div class="top">${logo('dark')}${pg ? `<span class="pg">${pg}</span>` : ''}</div>
    <div class="body" style="padding-top:80px">
      ${kick ? `<div class="kick">${kick}</div>` : ''}
      <h1 style="font-size:${size}px">${title}</h1>
      ${sub ? `<p class="lead" style="color:#c8d2e2;max-width:880px">${sub}</p>` : ''}
      ${art === 'map' ? `<div style="display:flex;justify-content:center;margin-top:-10px">${map(600, 'all', true, 936)}</div>` : ''}
    </div>
    ${art === 'sky' ? skyline(1080, artH, 11) : ''}
    ${art === 'sky' ? '' : foot('dark', true)}
    ${art === 'sky' ? `<div style="position:absolute;right:72px;top:${1350 - artH - 80}px" class="swipe">Swipe ${arrow('#fff')}</div>` : ''}`);
}
function inner({ pg, kick, title, lead, visual = '', after = '', note }) {
  return page(...F, 'white', `
    <div class="top">${logo('light')}<span class="pg" style="color:${C.blue}">${pg}</span></div>
    <div class="body" style="justify-content:center;padding-bottom:40px">
      ${kick ? `<div class="kick">${kick}</div>` : ''}
      <h2>${title}</h2>
      ${lead ? `<p class="lead" style="color:#2c3140">${lead}</p>` : ''}
      ${visual}
      ${after}
      ${note ? `<p class="note" style="font-size:30px">${note}</p>` : ''}
    </div>
    ${foot('light', true)}`);
}
function cta({ pg, title, lead, button }) {
  return page(...F, 'tan', `
    <div class="top">${logo('tan')}<span class="pg">${pg}</span></div>
    <div class="body" style="justify-content:center;gap:40px">
      <h1 style="font-size:100px">${title}</h1>
      <p class="lead" style="color:#d6dae0">${lead}</p>
      <div style="display:inline-flex;align-self:flex-start;align-items:center;gap:18px;background:#fff;color:${C.blue};font-size:38px;font-weight:700;font-family:Montserrat,sans-serif;padding:28px 40px;border-radius:18px">${button}</div>
    </div>
    <div class="foot" style="color:rgba(255,255,255,.9)"><span>@citexrealty</span><span>Beyond Properties. Better Decisions.</span></div>`);
}
const bullets = (arr) => `<div class="list">${arr.map(t => `<div class="row">${tick}<span>${t}</span></div>`).join('')}</div>`;
const bigIcon = (k) => `<div style="display:flex;justify-content:flex-start;margin-top:20px">${icon(k, 380)}</div>`;

// ---------- vertical pieces ----------
function reelCover({ title, sub, size = 120, bg = 'blue' }) {
  return page(...V, bg, `
    <div class="top" style="padding-top:120px;justify-content:center">${logo(bg === 'tan' ? 'tan' : 'dark')}</div>
    <div style="position:absolute;left:72px;right:72px;top:470px;height:980px;display:flex;flex-direction:column;justify-content:center;gap:36px">
      <h1 style="font-size:${size}px">${title}</h1>
      ${sub ? `<p class="lead" style="font-size:44px;color:${bg === 'tan' ? '#d6dae0' : '#c8d2e2'}">${sub}</p>` : ''}
    </div>
    ${skyline(1080, 380, 23, bg === 'blue')}`);
}
function story({ title, lead, sticker, extra = '', bg = 'blue', kick }) {
  const dark = bg !== 'white';
  return page(...V, bg, `
    <div class="top" style="padding-top:150px">${logo(bg === 'tan' ? 'tan' : dark ? 'dark' : 'light')}</div>
    <div class="body" style="padding-top:90px;gap:34px">
      ${kick ? `<div class="kick" style="font-size:36px;${bg === 'tan' ? 'color:#d6dae0' : ''}">${kick}</div>` : ''}
      <h1 style="font-size:96px">${title}</h1>
      ${lead ? `<p class="lead" style="font-size:44px;${dark ? 'color:' + (bg === 'tan' ? '#d6dae0' : '#c8d2e2') : ''}">${lead}</p>` : ''}
      ${sticker ? `<div style="margin-top:20px;height:${sticker}px"></div>` : ''}
      ${extra}
    </div>
    ${dark ? skyline(1080, 300, 41, false) : ''}`);
}
function highlight(k) {
  return page(...V, 'white', `<div style="position:absolute;left:50%;top:50%;width:620px;height:620px;margin:-310px 0 0 -310px;border-radius:50%;background:${C.blue};display:grid;place-items:center"><svg width="330" height="330" viewBox="0 0 220 220">${HI[k]}</svg></div>`);
}

// ---------- the content ----------
// ---------- photo templates ----------
function pcover({ photo, pos, kick, title, sub, size = 96, pg, extra = '', swipe = true }) {
  return page(...F, 'blue', `
    ${img(photo, pos)}
    <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(${NAVY},.78) 0%,rgba(${NAVY},0) 20%,rgba(${NAVY},0) 38%,rgba(${NAVY},.88) 66%,rgb(${NAVY}) 100%)"></div>
    <div class="top" style="position:relative">${logo('dark')}${pg ? `<span class="pg" style="color:#fff">${pg}</span>` : ''}</div>
    <div style="position:relative;margin-top:auto;padding:0 72px 28px;display:flex;flex-direction:column;gap:24px">
      ${kick ? `<div class="kick">${kick}</div>` : ''}
      <h1 style="font-size:${size}px">${title}</h1>
      ${sub ? `<p class="lead" style="color:#dde3ec">${sub}</p>` : ''}
      ${extra}
    </div>
    <div style="position:relative">${foot('dark', swipe)}</div>`);
}
function pinner({ photo, pos, pg, kick, title, lead, after = '', h = 700 }) {
  return page(...F, 'white', `
    <div style="position:relative;height:${h}px;flex:none">${img(photo, pos)}
      <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(${NAVY},.7) 0%,rgba(${NAVY},0) 35%)"></div>
      <div class="top" style="position:relative">${logo('dark')}<span class="pg" style="color:#fff">${pg}</span></div></div>
    <div class="body" style="padding-top:48px;gap:24px">
      ${kick ? `<div class="kick">${kick}</div>` : ''}
      <h2 style="font-size:72px">${title}</h2>
      ${lead ? `<p class="lead" style="color:#2c3140;font-size:40px">${lead}</p>` : ''}
      ${after}
    </div>
    ${foot('light', true)}`);
}
function preel({ photo, pos, title, sub, size = 112 }) {
  return page(...V, 'blue', `
    ${img(photo, pos)}
    <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(${NAVY},.75) 0%,rgba(${NAVY},0) 16%,rgba(${NAVY},0) 48%,rgba(${NAVY},.9) 70%,rgb(${NAVY}) 92%)"></div>
    <div class="top" style="position:relative;padding-top:120px;justify-content:center">${logo('dark')}</div>
    <div style="position:absolute;left:72px;right:72px;top:1180px;display:flex;flex-direction:column;gap:30px">
      <h1 style="font-size:${size}px">${title}</h1>
      ${sub ? `<p class="lead" style="font-size:44px;color:#dde3ec">${sub}</p>` : ''}
    </div>`);
}
function pstory({ photo, pos, kick, title, lead, sticker = 380, extra = '' }) {
  return page(...V, 'blue', `
    <div style="position:relative;height:860px;flex:none">${img(photo, pos)}
      <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(${NAVY},.75) 0%,rgba(${NAVY},0) 30%,rgba(${NAVY},0) 70%,rgb(${NAVY}) 100%)"></div>
      <div class="top" style="position:relative;padding-top:150px">${logo('dark')}</div></div>
    <div class="body" style="padding-top:10px;gap:26px">
      ${kick ? `<div class="kick" style="font-size:34px">${kick}</div>` : ''}
      <h1 style="font-size:84px">${title}</h1>
      ${lead ? `<p class="lead" style="font-size:40px;color:#c8d2e2">${lead}</p>` : ''}
      ${sticker ? `<div style="height:${sticker}px"></div>` : ''}
      ${extra}
    </div><div style="height:200px"></div>`);
}

const S = [];
const add = (file, html, w, h) => S.push({ file, html, w, h });

// Post 1 — 7 Dec single post
add('01-dec07-post-hello-bengaluru.png', pcover({ photo: '14000486', pos: '50% 30%', title: 'Namaskara, Bengaluru.', size: 112, swipe: false,
  sub: 'Premium homes in Bengaluru, from builders you can trust.', extra: tagline('#c8d2e2') }), ...F);

// Post 2 — 7 Dec carousel: What Citex does
const p2 = [
  pcover({ photo: '30214749', pos: '45% 50%', kick: 'Buying a home in Bangalore?', title: "Here's how CITEX helps.", size: 108, pg: '1/6' }),
  pinner({ photo: '7580781', pos: '50% 35%', pg: '2/6', kick: 'Step 1', title: 'We shortlist for you', lead: 'Tell us your budget, office location and must-haves. We narrow 100+ projects down to the 3 to 5 that truly fit.' }),
  pinner({ photo: '28539420', pos: '50% 45%', pg: '3/6', kick: 'Step 2', title: 'Only trusted builders', lead: 'Every project we recommend is RERA-registered and comes from a developer with a record of delivering on time.' }),
  pinner({ photo: '32750273', pos: '50% 50%', pg: '4/6', kick: 'Step 3', title: 'We are with you at every step', lead: 'Site visits, side-by-side comparisons, the hard questions and help negotiating the price.' }),
  pinner({ photo: '8441784', pos: '50% 50%', pg: '5/6', kick: 'Step 4', title: 'We help with the paperwork', lead: 'Document checks, home-loan support and guidance until registration day.' }),
  cta({ pg: '6/6', title: 'Zero fees for home buyers.', lead: 'No consultation fee. No brokerage. Nothing. Tell us what you are looking for and we will take it from there.', button: 'WhatsApp us · link in bio' }),
];
p2.forEach((h, i) => add(`02-dec07-carousel-what-we-do-${i + 1}.png`, h, ...F));

// Reel 1 cover — 7 Dec
add('03-dec07-reel-why-citex-cover.png', preel({ photo: '7045919', pos: '40% 50%', title: 'Why we started CITEX', sub: 'Buying a home in Bangalore should feel simpler. Here is our promise.' }), ...V);

// Post 4 — 8 Dec carousel: channel partner explained
const p4 = [
  pcover({ photo: '5782508', pos: '50% 40%', kick: 'The question we hear every week', title: 'Does buying through a channel partner cost you more?', size: 84, pg: '1/6' }),
  pinner({ photo: '8152734', pos: '50% 35%', pg: '2/6', title: 'What is a channel partner?', lead: 'An advisor authorised by builders to help buyers find, compare and book homes in their projects.' }),
  inner({ pg: '3/6', title: 'Who pays us? Not you.', lead: 'CITEX charges buyers nothing: no consultation fee, no brokerage. Our partner builders pay us, so your price stays the same as walking in yourself.',
    visual: `<div style="display:grid;grid-template-columns:1fr auto 1fr;gap:24px;align-items:center;margin-top:20px">
      <div style="background:#fff;border:2px solid ${C.line};border-radius:22px;padding:34px 30px;text-align:center"><div style="font-size:28px;font-weight:600;color:${C.mute}">Walk in yourself</div><div style="font-size:64px;font-weight:900;color:${C.ink};margin-top:6px">Price</div></div>
      <div style="font-size:110px;font-weight:900;color:${C.tan};line-height:1">=</div>
      <div style="background:${C.blue};color:#fff;border-radius:22px;padding:34px 30px;text-align:center"><div style="font-size:28px;font-weight:600;color:#c8d2e2">Come with Citex</div><div style="font-size:64px;font-weight:900;margin-top:6px">Price</div></div></div>`,
    after: `<div style="display:flex;align-items:center;gap:28px;background:${C.blue};color:#fff;border-radius:22px;padding:30px 36px"><div class="big" style="font-size:110px;font-weight:800;line-height:1">₹0</div><div style="font-size:36px;font-weight:600;line-height:1.25">What you pay CITEX.<br>Always.</div></div>` }),
  inner({ pg: '4/6', title: 'What you get on top', visual: bullets(['Comparisons across builders and areas', 'Honest feedback, even when the answer is "don\'t buy"', 'Help negotiating the price', 'Support until registration']) }),
  inner({ pg: '5/6', title: 'How to pick a good advisor', visual: bullets(['Has a K-RERA agent registration', 'Shows you several options, not just one', 'Gives you all costs in writing', 'Never rushes you into booking']) }),
  cta({ pg: '6/6', title: 'Still have questions?', lead: 'Ask in the comments. We reply to every one.', button: 'Comment or DM us' }),
];
p4.forEach((h, i) => add(`04-dec08-carousel-channel-partner-${i + 1}.png`, h, ...F));

// Reel 2 cover — 10 Dec
add('05-dec10-reel-14th-site-visit-cover.png', preel({ photo: '15599232', pos: '50% 50%', title: 'POV: your 14th site visit this month', size: 104, sub: 'Tag the friend who is living this.' }), ...V);

// Post 6 — 11 Dec carousel: 5 micro-markets
const area = (pg, k, name, best, pts) => inner({ pg, kick: name.dir, title: name.n,
  visual: `<div style="display:grid;grid-template-columns:400px 1fr;gap:40px;align-items:center">
     <div>${map(400, k, false)}</div>
     <div style="display:flex;flex-direction:column;gap:18px"><div style="font-size:30px;font-weight:700;color:${C.mute}">Best for</div><div style="font-size:42px;font-weight:700;line-height:1.25;color:${C.blue}">${best}</div></div></div>`,
  after: `<div class="list" style="gap:16px">${pts.map((t, i) => `<div class="row" style="font-size:38px;padding:26px 28px">${i === pts.length - 1 ? `<span class="tick" style="background:${C.tan}"><svg width="30" height="30" viewBox="0 0 30 30"><path d="M15 6 V17 M15 23 V24" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg></span>` : tick}<span>${t}</span></div>`).join('')}</div>` });
const p6 = [
  pcover({ photo: '14845309', pos: '50% 50%', kick: 'Save this before you start house-hunting', title: '5 Bangalore areas to watch in 2027', size: 100, pg: '1/7', sub: 'Whitefield · Sarjapur Road · North Bangalore · Hennur · Kanakapura Road' }),
  area('2/7', 'white', { n: 'Whitefield', dir: 'East' }, 'People working at ITPL, EPIP and the Whitefield tech parks', ['Purple Line metro runs all the way to Whitefield', 'Mature area with schools, hospitals and malls', 'Check: peak-hour traffic on inner roads']),
  area('3/7', 'sarj', { n: 'Sarjapur Road', dir: 'South-East' }, 'Families, and anyone working on the ORR tech corridor', ['Many international and CBSE schools nearby', 'A wide range of gated communities', 'Check: peak-hour commute and water source']),
  area('4/7', 'north', { n: 'North Bangalore', dir: 'Hebbal to Devanahalli' }, 'Airport-linked jobs and long-term investors', ['Close to Kempegowda International Airport', 'Airport metro line under construction', 'Check: distance to your office and the old city']),
  area('5/7', 'hennur', { n: 'Hennur–Thanisandra', dir: 'North-East' }, 'People working at Manyata Tech Park', ['Short drive to Manyata and Hebbal', 'A growing number of new gated communities', 'Check: ongoing road works and peak traffic']),
  area('6/7', 'kana', { n: 'Kanakapura Road', dir: 'South' }, 'Buyers who want greener, calmer surroundings', ['Green Line metro along the corridor', 'Easy access to JP Nagar and Banashankari', 'Check: distance to east-side tech parks']),
  cta({ pg: '7/7', title: 'Which area should we cover next?', lead: 'Comment the area name, and we will break it down in detail: prices, projects and commute.', button: 'Comment below' }),
];
p6.forEach((h, i) => add(`06-dec11-carousel-micro-markets-${i + 1}.png`, h, ...F));

// Reel 3 cover — 12 Dec
add('07-dec12-reel-commute-rule-cover.png', preel({ photo: '36997696', pos: '50% 40%', title: 'The 30-minute commute rule', sub: 'Open Google Maps before you open the brochure.' }), ...V);

// Reel 4 cover — 14 Dec
add('08-dec14-reel-carpet-area-cover.png', preel({ photo: '4048078', pos: '50% 50%', title: 'Carpet vs built-up vs super built-up', size: 100, sub: 'Know how much of your flat you can actually walk on.' }), ...V);

// Reel end card (use on all reels)
add('09-reel-end-card.png', page(...V, 'blue', `
  <div style="flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:50px;padding:0 90px;text-align:center">
    <div style="transform:scale(1.8)">${logo('dark')}</div>
    <h1 style="font-size:84px;margin-top:40px">Honest home-buying help for Bengaluru</h1>
    ${tagline('#c8d2e2')}<div style="background:#fff;color:${C.blue};font:700 44px Montserrat,sans-serif;padding:26px 44px;border-radius:20px">Follow @citexrealty</div>
  </div>${skyline(1080, 360, 31, false)}`), ...V);

// Stories
add('10-dec07-story-were-live.png', pstory({ photo: '8819124', pos: '50% 45%', kick: 'Monday 7 Dec', title: "We're live on Instagram.", lead: 'Honest home-buying help for Bengaluru families. Our first posts are up now.', sticker: 0 }), ...V);
const opts = (items, dark, note) => `<div style="display:flex;flex-direction:column;gap:22px;margin-top:10px">${items.map((x, i) => `<div style="display:flex;align-items:center;gap:30px;background:${dark ? 'rgba(255,255,255,.1)' : '#fff'};border:3px solid ${dark ? 'rgba(255,255,255,.3)' : C.line};border-radius:24px;padding:26px 32px"><span style="flex:none;width:76px;height:76px;border-radius:50%;background:${dark ? '#fff' : C.blue};color:${dark ? C.blue : '#fff'};display:grid;place-items:center;font:800 40px Montserrat,sans-serif">${'ABC'[i]}</span><span style="font:600 46px Inter;color:${dark ? '#fff' : C.char}">${x}</span></div>`).join('')}</div><div style="margin-top:34px;display:flex;align-items:center;gap:20px;font:700 40px/1.25 Montserrat,sans-serif;color:${dark ? '#fff' : C.blue}"><span style="font-size:52px">💬</span><span>${note}</span></div>`;
add('11-dec08-story-quiz.png', story({ bg: 'white', kick: 'Quick quiz', title: 'When you buy a home through CITEX, who pays our fee?', sticker: 0, extra: opts(['You', 'The builder', 'Both'], false, 'Reply with A, B or C. The answer is in today’s post.') }), ...V);
add('12-dec09-story-ask-an-advisor.png', pstory({ photo: '4307663', pos: '60% 40%', kick: 'Every Wednesday', title: 'Ask an advisor', lead: 'Anything about buying a home in Bangalore.', sticker: 0, extra: `<div style="margin-top:20px;background:#fff;color:${C.blue};border-radius:28px;padding:40px 44px;font:700 52px/1.2 Montserrat,sans-serif">💬 Reply to this story with your question.</div><p style="margin-top:26px;font-size:38px;color:#c8d2e2">We’ll answer the best ones this week. Free, no obligation.</p>` }), ...V);
add('13-dec10-story-commute-poll.png', pstory({ photo: '29848581', pos: '50% 45%', kick: 'Bangalore check-in', title: 'How long is your daily commute?', sticker: 0, extra: opts(['Under 30 min', '30 to 60 min', 'Over 1 hour'], true, 'Reply with A, B or C') }), ...V);
add('14-dec11-story-project-spotlight-template.png', page(...V, 'white', `
  <div class="top" style="padding-top:150px">${logo('light')}<span class="pg" style="color:${C.tan}">Project spotlight</span></div>
  <div style="margin:60px 72px 0;height:760px;border-radius:28px;background:#fff;border:4px dashed ${C.line};display:grid;place-items:center;font-size:32px;font-weight:600;color:${C.mute}">Project photo or render</div>
  <div class="body" style="padding-top:50px;gap:22px">
    <h2 style="font-size:70px">Project name</h2>
    <div class="chips"><span class="chip">Location</span><span class="chip">2 &amp; 3 BHK</span><span class="chip">Possession date</span></div>
    <p class="note" style="font-size:28px">K-RERA No. ______________</p>
  </div><div style="height:240px"></div>`), ...V);
const steps = (items, dark) => `<ol style="list-style:none;display:flex;flex-direction:column;gap:38px;margin-top:20px">${items.map((x, i) => `<li style="display:flex;gap:28px;align-items:flex-start;font-size:46px;line-height:1.3;font-weight:500;color:${dark ? '#e6ecf5' : C.char}"><span style="flex:none;width:64px;height:64px;border-radius:50%;background:${dark ? '#fff' : C.blue};color:${dark ? C.blue : '#fff'};display:grid;place-items:center;font:700 32px Montserrat,sans-serif">${i + 1}</span><span style="padding-top:8px">${x}</span></li>`).join('')}</ol>`;
add('18-dec11-story-rera-check.png', story({ kick: 'Before you pay any token amount', title: 'Is the project K‑RERA registered?', sticker: 0, extra: steps(['Ask for the K‑RERA registration number.', 'Search it on the Karnataka RERA website.', 'Match the project name, builder and possession date.'], true) + `<div style="margin-top:30px;background:#fff;color:${C.blue};border-radius:24px;padding:34px 40px;font:700 46px/1.2 Montserrat,sans-serif">No RERA number?<br>No booking. Not even an EOI.</div>` }), ...V);
add('19-dec12-story-site-visit-questions.png', story({ bg: 'white', kick: 'Site visit tomorrow?', title: 'Ask these 5 questions.', sticker: 0, extra: steps(['What is the <b>carpet area</b>, not just super built-up?', 'Is the <b>possession date</b> in the agreement?', 'What is the <b>loading %</b>?', 'Are parking, clubhouse and GST included in the price?', 'Can I see the <b>actual unit</b>, not just the sample flat?'], false) + `<p class="note" style="font-size:32px;margin-top:20px">Screenshot this for Sunday 📸</p>` }), ...V);
add('15-dec13-story-site-visit-poll.png', pstory({ photo: '16573669', pos: '50% 50%', kick: 'Sunday is site visit day', title: 'Gated community or standalone building?', sticker: 0, extra: opts(['Gated community', 'Standalone building'], true, 'Reply with A or B, and tell us why') }), ...V);
add('16-dec14-story-carpet-quiz.png', story({ bg: 'white', kick: 'New reel is up', title: 'Which area must builders state under RERA?', sticker: 0, extra: opts(['Carpet area', 'Built-up area', 'Super built-up area'], false, 'Reply with A, B or C. Watch today’s reel for the answer.') }), ...V);

// Highlight covers
['projects', 'locations', 'insights', 'tips', 'ask'].forEach((k, i) => add(`17-highlight-${i + 1}-${k}.png`, highlight(k), ...V));


// ================= WEEK 2 (15–21 Dec 2026) =================
const stat = ({ pg, kick, big, label, lead, note }) => inner({ pg, kick, title: `<span style="display:block;font-size:190px;line-height:1;color:${C.blue};letter-spacing:-.04em">${big}</span><span style="display:block;margin-top:34px;font-size:72px">${label}</span>`, lead, note });
const w2a = [
  pcover({ photo: '37695342', pos: '50% 40%', kick: 'Year-end review', title: 'Bengaluru housing in 2026, in 5 numbers', size: 100, pg: '1/7' }),
  stat({ pg: '2/7', kick: 'Average price', big: '~₹9,350', label: 'per sq ft, citywide', lead: 'About 9% higher than a year earlier.', note: 'Source: Knight Frank India, H1 2026. Other trackers put it closer to ₹9,800.' }),
  stat({ pg: '3/7', kick: 'Where buyers are', big: '₹1–2 Cr', label: 'the busiest budget band', lead: 'More homes sold in this range than any other, and ₹2 Cr+ homes grew fastest.', note: 'Industry market reports, 2026.' }),
  stat({ pg: '4/7', kick: 'Where prices moved', big: 'North & East', label: 'led the price growth', lead: 'Yelahanka, the airport corridor, KR Puram and Whitefield saw the biggest jumps.', note: 'Various 2026 market reports. Growth differs project to project.' }),
  stat({ pg: '5/7', kick: 'The rule that matters', big: 'e-khata', label: 'a final e-khata is needed to register', lead: 'Check it before you pay a token, not after.', note: 'Required for registration in Bengaluru since late 2024.' }),
  stat({ pg: '6/7', kick: 'The metro to watch', big: '2027', label: 'target for the airport line', lead: 'Dates have moved before. Buy for today’s commute and treat the metro as a bonus.', note: 'BMRCL targets for the Blue Line. Timelines may change.' }),
  cta({ pg: '7/7', title: 'Want the numbers for your area?', lead: 'Tell us where you are looking. We will share recent prices and projects. Free, as always.', button: 'DM us your area' }),
];
w2a.forEach((h, i) => add(`w2-01-dec15-carousel-bengaluru-2026-${i + 1}.png`, h, ...F));

add('w2-02-dec15-story-prices-poll.png', pstory({ photo: '1276133', pos: '50% 50%', kick: 'Bangalore check-in', title: 'Did home prices in your area go up this year?', sticker: 0, extra: opts(['Yes, a lot', 'A little', 'Not really'], true, 'Reply with A, B or C, and your area') }), ...V);

add('w2-03-dec16-reel-true-cost-cover.png', preel({ photo: '7045915', pos: '50% 50%', title: 'What a ₹1.5 Cr home really costs', size: 104, sub: 'The price tag is not the price you pay.' }), ...V);

add('w2-04-dec17-story-ask-an-advisor.png', pstory({ photo: '4308099', pos: '55% 40%', kick: 'Every Wednesday', title: 'Ask an advisor', lead: 'Anything about buying a home in Bangalore.', sticker: 0, extra: `<div style="margin-top:20px;background:#fff;color:${C.blue};border-radius:28px;padding:40px 44px;font:700 52px/1.2 Montserrat,sans-serif">💬 Reply to this story with your question.</div><p style="margin-top:26px;font-size:38px;color:#c8d2e2">We’ll answer the best ones this week. Free, no obligation.</p>` }), ...V);

const cmpRow = (k, a, b) => `<div style="display:grid;grid-template-columns:230px 1fr 1fr;gap:16px;align-items:stretch"><div style="font:700 32px/1.2 Montserrat,sans-serif;color:${C.mute};padding-top:22px">${k}</div><div style="background:#fff;border:2px solid ${C.line};border-radius:18px;padding:20px 22px;font:600 34px/1.25 Inter;color:${C.char}">${a}</div><div style="background:#fff;border:2px solid ${C.line};border-radius:18px;padding:20px 22px;font:600 34px/1.25 Inter;color:${C.char}">${b}</div></div>`;
add('w2-05-dec17-story-rtm-vs-uc.png', story({ bg: 'white', kick: 'You asked', title: 'Ready-to-move or under-construction?', sticker: 0, extra: `<div style="display:flex;flex-direction:column;gap:16px;margin-top:6px">
  <div style="display:grid;grid-template-columns:230px 1fr 1fr;gap:16px"><div></div><div style="background:${C.blue};color:#fff;border-radius:18px;padding:18px 22px;font:700 34px Montserrat,sans-serif">Ready</div><div style="background:${C.tan};color:#fff;border-radius:18px;padding:18px 22px;font:700 34px Montserrat,sans-serif">Under construction</div></div>
  ${cmpRow('GST', 'None', '5% on the price')}${cmpRow('Price', 'Usually higher', 'Lower entry, staged payments')}${cmpRow('Risk', 'See exactly what you get', 'Delay risk: check the RERA date')}${cmpRow('Must check', 'Occupancy Certificate', 'Builder’s delivery record')}</div>
  <p style="margin-top:30px;font:700 40px/1.3 Montserrat,sans-serif;color:${C.blue}">💬 Not sure which suits you? Reply and ask.</p>` }), ...V);

const w2b = [
  pcover({ photo: '8819155', pos: '50% 35%', kick: 'Living abroad?', title: 'Buying a home in Bengaluru from overseas', size: 96, pg: '1/7' }),
  inner({ pg: '2/7', kick: 'Step 1', title: 'Yes, you can buy', lead: 'NRIs and OCI cardholders can buy homes and commercial property in India.', note: 'Not allowed without special approval: agricultural land, plantations and farmhouses.' }),
  inner({ pg: '3/7', kick: 'Step 2', title: 'Pay the right way', visual: bullets(['From your NRE, NRO or FCNR account', 'Or by inward remittance through a bank', 'Never in cash or foreign currency notes']) }),
  inner({ pg: '4/7', kick: 'Step 3', title: 'Home loans are available', lead: 'Indian banks offer home loans to NRIs. Keep your overseas income documents and PAN ready.' }),
  inner({ pg: '5/7', kick: 'Step 4', title: 'Can’t fly in to sign?', lead: 'A registered Power of Attorney lets a trusted person complete the registration for you.', note: 'A PoA signed abroad usually needs attestation at the Indian embassy or consulate.' }),
  inner({ pg: '6/7', kick: 'Step 5', title: 'The checks stay the same', visual: bullets(['K-RERA registration', 'Final e-khata', 'Clear title and encumbrance certificate', 'Carpet area and an all-inclusive cost sheet']) }),
  cta({ pg: '7/7', title: 'Your team on the ground.', lead: 'Video site visits, document checks and updates in your time zone. Free for buyers.', button: 'DM us “NRI”' }),
];
w2b.forEach((h, i) => add(`w2-06-dec18-carousel-nri-guide-${i + 1}.png`, h, ...F));

add('w2-07-dec19-reel-north-bangalore-cover.png', preel({ photo: '39456780', pos: '50% 45%', title: 'North Bangalore in 30 seconds', size: 104, sub: 'Area guide: who it suits, and what to check.' }), ...V);

const docs = [
  ['K-RERA registration', 'Project number, approved plan and the possession date the builder has committed to.'],
  ['Title deed and legal opinion', 'Who owns the land, and is the ownership chain clean for 30 years? A lawyer’s title report tells you.'],
  ['Encumbrance Certificate (EC)', 'Shows whether the property has a loan or a legal claim against it.'],
  ['e-khata', 'Needed to register. Check that it is a final e-khata, and whether it is A-khata or B-khata.'],
  ['Plan sanction', 'Approval from the planning authority, plus the commencement certificate. What is built must match the plan.'],
  ['Occupancy Certificate (OC)', 'For ready homes: proof the building is complete and approved for living.'],
  ['Land conversion order', 'If the land was once farmland, it must be officially converted for residential use.'],
];
const w2c = [
  pcover({ photo: '8293651', pos: '50% 50%', kick: 'Save this before you pay a token', title: '7 documents to check before you buy', size: 100, pg: '1/9' }),
  ...docs.map(([t, l], i) => inner({ pg: `${i + 2}/9`, kick: `Document ${i + 1} of 7`, title: t, lead: l, visual: `<div style="margin-top:20px">${icon("doc", 320)}</div>` })),
  cta({ pg: '9/9', title: 'Too much paperwork?', lead: 'We go through every document with you, before you pay anything. Free for buyers.', button: 'DM us “DOCS”' }),
];
w2c.forEach((h, i) => add(`w2-08-dec20-carousel-documents-${i + 1}.png`, h, ...F));

add('w2-09-dec20-story-priorities-poll.png', pstory({ photo: '8819146', pos: '50% 40%', kick: 'Weekend question', title: 'What matters most in your next home?', sticker: 0, extra: opts(['The commute', 'Good schools nearby', 'Future value'], true, 'Reply with A, B or C') }), ...V);

add('w2-10-dec21-story-shortlist.png', story({ kick: 'Planning to buy in 2027?', title: 'Get a free shortlist of homes that fit you.', lead: 'Tell us your budget, office and must-haves. We will send 3 to 5 options from trusted builders.', sticker: 0, extra: `<div style="margin-top:30px;background:#fff;color:${C.blue};border-radius:24px;padding:34px 40px;font:700 50px/1.2 Montserrat,sans-serif">💬 Reply “SHORTLIST”</div><p style="margin-top:20px;font-size:34px;color:#c8d2e2">No fees for buyers. Ever.</p>` }), ...V);


// ================= WEEK 3 (from 22 Dec 2026) =================
const eastMap = `<svg width="936" height="560" viewBox="0 0 936 560" font-family="Inter">
  <rect x="0" y="0" width="936" height="560" rx="24" fill="#fff" stroke="${C.line}" stroke-width="2"/>
  <path d="M60 470 C220 430 300 330 420 300 S700 220 880 120" fill="none" stroke="${C.line}" stroke-width="26" stroke-linecap="round"/>
  <path d="M60 470 C220 430 300 330 420 300 S700 220 880 120" fill="none" stroke="${C.tan}" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 0"/>
  <path d="M80 300 L430 300" stroke="#7a5ea8" stroke-width="10" stroke-linecap="round"/>
  <path d="M760 60 L800 500" stroke="${C.blue}" stroke-width="10" stroke-dasharray="18 12" stroke-linecap="round"/>
  ${[[80, 300, 'KR Puram', 'start', -10, 48], [420, 300, 'Whitefield / Kadugodi', 'middle', 0, -34], [600, 232, 'Budigere Cross', 'middle', 0, -32], [800, 160, 'Hoskote', 'middle', -20, -32]].map(([x, y, n, a, dx, dy]) => `<circle cx="${x}" cy="${y}" r="16" fill="${C.blue}" stroke="#fff" stroke-width="5"/><text x="${x + dx}" y="${y + dy}" text-anchor="${a}" font-size="28" font-weight="800" fill="${C.ink}" style="paint-order:stroke;stroke:#fff;stroke-width:8px">${n}</text>`).join('')}
  <g font-size="22" font-weight="600"><rect x="40" y="500" width="22" height="10" fill="#7a5ea8"/><text x="72" y="511" fill="${C.mute}">Purple Line metro</text>
  <rect x="290" y="500" width="22" height="10" fill="${C.tan}"/><text x="322" y="511" fill="${C.mute}">Old Madras Rd / Whitefield–Hoskote Rd</text>
  <rect x="780" y="500" width="22" height="10" fill="${C.blue}"/><text x="812" y="511" fill="${C.mute}">STRR</text></g>
</svg>`;
const w3a = [
  pcover({ photo: '32355381', pos: '50% 40%', kick: 'Area guide #2', title: 'Whitefield to Hoskote: the east corridor, explained', size: 92, pg: '1/7' }),
  inner({ pg: '2/7', kick: 'Where it is', title: 'Beyond Whitefield, towards Hoskote', visual: `<div style="margin-top:6px">${eastMap}</div>`, note: 'Schematic map, not to scale.' }),
  inner({ pg: '3/7', kick: 'Who it suits', title: 'Best for', visual: bullets(['People working at ITPL, EPIP and the Whitefield tech parks', 'Families who want a bigger home for the same budget', 'Long-term buyers who can wait for the area to mature']) }),
  inner({ pg: '4/7', kick: 'What is working', title: 'The connections', visual: bullets(['Purple Line metro already runs to Whitefield', 'STRR ring road and the Chennai expressway near Hoskote', 'Old Madras Road links to KR Puram and the city']) }),
  inner({ pg: '5/7', kick: 'Why buyers look here', title: 'More home for the money', lead: 'Newer projects, larger layouts and usually a lower price per sq ft than Whitefield itself. Several big developers are building in this corridor.' }),
  inner({ pg: '6/7', kick: 'Check before you buy', title: 'The honest part', visual: `<div class="list">${['Metro beyond Whitefield is only at study stage', 'Peak traffic at Kadugodi and Budigere Cross', 'Water source and drainage for the project', 'K-RERA registration before any token'].map(t => `<div class="row"><span class="tick" style="background:${C.tan}"><svg width="30" height="30" viewBox="0 0 30 30"><path d="M15 6 V17 M15 23 V24" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg></span><span>${t}</span></div>`).join('')}</div>` }),
  cta({ pg: '7/7', title: 'Looking at East Bangalore?', lead: 'Comment EAST and we will send you our shortlist of RERA-registered homes in this corridor. Free for buyers.', button: 'Comment EAST' }),
];
w3a.forEach((h, i) => add(`w3-01-dec22-carousel-east-corridor-${i + 1}.png`, h, ...F));


// ---- East Bangalore stories (no project named; RERA-safe) ----
add('w3-02-dec16-story-east-poll.png', story({ bg: 'white', kick: 'Quick question', title: 'Would you consider a home in East Bangalore?', sticker: 0, extra: opts(['Yes, Whitefield side', 'Yes, towards Hoskote', 'Not my area'], false, 'Reply with A, B or C') }), ...V);
add('w3-03-dec18-story-east-facts.png', pstory({ photo: '32355381', pos: '50% 40%', kick: 'East Bangalore, in 3 facts', title: 'Why buyers are looking east', sticker: 0, extra: steps(['The Purple Line metro already runs to Whitefield.', 'STRR and the Chennai expressway start near Hoskote.', 'Newer projects, larger homes for the budget.'], true) }), ...V);
add('w3-04-dec19-story-east-list.png', story({ kick: 'East Bangalore list', title: 'Looking for a home in Whitefield or Hoskote?', sticker: 0, extra: `<div style="background:#fff;color:${C.blue};border-radius:28px;padding:40px 44px;font:700 52px/1.2 Montserrat,sans-serif">💬 Reply EAST to this story.</div><p style="margin-top:26px;font-size:38px;color:#c8d2e2">We'll send you K-RERA registered options in the corridor first. Free for buyers.</p>` }), ...V);
add('w3-05-dec21-story-guide-tomorrow.png', pstory({ photo: '32355381', pos: '50% 60%', kick: 'Tomorrow, 7 PM', title: 'Whitefield to Hoskote, explained.', lead: 'Connectivity, who it suits and the honest checks. Turn on post notifications 🔔', sticker: 0 }), ...V);

// ================= LAUNCH KIT (unscheduled; data in launch/launch.json) =================
const L = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'launch', 'launch.json'), 'utf8'));
const ph = (v, label) => v ? v : `[${label}]`;
const isDraft = !L.rera || !L.agentRera;
const draft = h => isDraft ? h.replace('</body>', `<div style="position:fixed;left:0;right:0;top:46%;background:#c0392b;color:#fff;font:800 44px Montserrat;text-align:center;padding:22px 0;transform:rotate(-8deg);z-index:99">DRAFT · awaiting K-RERA · do not post</div></body>`) : h;
const reraLine = `K-RERA: ${ph(L.rera, 'project K-RERA no.')} · Agent: ${ph(L.agentRera, 'CITEX agent RERA no.')} · rera.karnataka.gov.in`;
const lk = [
  pcover({ photo: L.photo, pos: '50% 40%', kick: 'Now RERA-registered', title: `${ph(L.project, 'Project name')} by ${L.developer}`, size: 84, pg: '1/4' }),
  inner({ pg: '2/4', kick: 'At a glance', title: ph(L.location, 'Location'), visual: bullets([`Homes: ${L.configs.filter(Boolean).join(', ') || '[configurations]'}`, `From ${ph(L.priceFrom, 'price, all-in?')}`, `Possession: ${ph(L.possession, 'RERA date')}`, `Land: ${ph(L.acres, 'acres')}`]), note: reraLine }),
  inner({ pg: '3/4', kick: 'Why it is worth a look', title: 'Highlights', visual: bullets(L.highlights.map((h, i) => ph(h, 'highlight ' + (i + 1)))), note: reraLine }),
  cta({ pg: '4/4', title: 'Want the price sheet and floor plans?', lead: 'Comment LAUNCH or DM us. We help you compare it with other RERA-registered homes nearby. Free for buyers.', button: 'Comment LAUNCH' }),
];
lk.forEach((h, i) => add(`launch-carousel-${i + 1}.png`, draft(h), ...F));
add('launch-story.png', draft(pstory({ photo: L.photo, pos: '50% 40%', kick: 'New launch · East Bangalore', title: ph(L.project, 'Project name'), lead: `${L.configs.filter(Boolean).join(' · ') || '[configurations]'} from ${ph(L.priceFrom, 'price')}. Reply LAUNCH for the price sheet.`, extra: `<div style="position:absolute;left:80px;right:80px;bottom:150px;font:600 26px Inter;color:#fff;opacity:.9">${reraLine}</div>`, sticker: 0 })), ...V);

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ deviceScaleFactor: 1 });
  const pg = await ctx.newPage();
  const ONLY = process.env.ONLY;
  for (const s of S.filter(x => !ONLY || x.file.startsWith(ONLY))) {
    await pg.setViewportSize({ width: s.w, height: s.h });
    await pg.setContent(s.html, { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(OUT, s.file), clip: { x: 0, y: 0, width: s.w, height: s.h } });
  }
  await b.close();
  console.log('rendered', S.length);
})();
