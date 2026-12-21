{
const $ = s => document.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const pad = n => String(n).padStart(2, '0');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const T = window.I18N, P = window.PROJECTS, D = window.DOING, REG = window.REGIONS;
const regOf = p => REG.find(r => r.id === p.region) || REG[REG.length - 1];
gsap.registerPlugin(ScrollTrigger);
let caseOpen = null, vw = innerWidth, vh = innerHeight, busy = false;
const mobile = () => vw < 900;

/* the parenthesis: thin, slanted, tapered at both ends */
const PAREN = `<svg class="paren" viewBox="0 0 40 240" preserveAspectRatio="none" aria-hidden="true"><path d="M37 2 C12 40 1.5 92 1 150 C.6 186 7 214 19 238 C10 212 4.2 184 4.6 150 C5.2 94 15 44 37 2Z"/></svg>`;
const PAREN_R = PAREN.replace('<path', '<path transform="rotate(180 20 120)"');

/* colours of each project: card background, text, accent and the palette of its drawings */
const THEME = {
  coral: {fb:'#b4694f', ff:'#ffffff', fa:'#a55c44', art:'coral'},
  amber: {fb:'#1d1a16', ff:'#f1ece2', fa:'#a07a3a', art:'amber'},
  mint:  {fb:'#4e8a6e', ff:'#ffffff', fa:'#3f7259', art:'mint'},
  light: {fb:'#ffffff', ff:'#23252b', fa:'#3f56c7', art:'light'},
  dark:  {fb:'#23252b', ff:'#e8eaee', fa:'#3f56c7', art:'dark'}
};
const th = p => THEME[p.theme] || THEME.light;
const vars = p => { const c = th(p); return `--fb:${c.fb};--ff:${c.ff};--fa:${c.fa}`; };

/* generated data visuals (no image files) */
const PAL = {
  light: {bg:'#ffffff', fg:'#23252b', ac:'#3f56c7', soft:'#e8eaee', mid:'#8d9099', grid:'#eef0f3', dk:'#33469f', top:'#ffffff'},
  ice:   {bg:'#eef0f3', fg:'#23252b', ac:'#3f56c7', soft:'#cfd5e2', mid:'#8d9099', grid:'#e8eaee', dk:'#33469f', top:'#ffffff'},
  dark:  {bg:'#23252b', fg:'#e8eaee', ac:'#6d84ff', soft:'#1d2c6e', mid:'#7d8bc4', grid:'#13205a', dk:'#2a3a8a', top:'#e8eaee'},
  cob:   {bg:'#3f56c7', fg:'#ffffff', ac:'#c9cfdc', soft:'#5d6fc4', mid:'#9aa3b5', grid:'#5d6fc4', dk:'#33469f', top:'#ffffff'},
  coral: {bg:'#f3eeea', fg:'#2a1410', ac:'#a55c44', soft:'#ead9d1', mid:'#b07a6c', grid:'#ede3de', dk:'#8f4e3a', top:'#ffffff'},
  amber: {bg:'#262019', fg:'#f1ece2', ac:'#b48a45', soft:'#41372a', mid:'#a89a80', grid:'#2f2820', dk:'#8a6a35', top:'#f1ece2'},
  mint:  {bg:'#e9eeea', fg:'#0f2a1f', ac:'#4e8a6e', soft:'#d2ddd6', mid:'#6f9a87', grid:'#dde6e0', dk:'#35604b', top:'#ffffff'}
};
let seed = 1; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const M = 'font-family="Inter Tight" font-weight="500" font-size="11"';
function art(kind, th = 'light'){
  const c = PAL[th]; seed = kind.length * 977 + 13; let s = '';
  const svg = body => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="${c.bg}"/>${body}</svg>`;
  switch (kind){
  case 'network': {
    const pts = [[200,150,12]];
    for (let i = 0; i < 40; i++){ const a = rnd()*6.283, r = 38 + rnd()*108; pts.push([200 + Math.cos(a)*r*1.45, 150 + Math.sin(a)*r*.9, 2.4 + rnd()*4.2]); }
    pts.forEach((p, i) => { if (!i) return;
      if (i < 18 || rnd() < .25) s += `<line x1="200" y1="150" x2="${p[0]}" y2="${p[1]}" stroke="${c.ac}" stroke-opacity=".5"/>`;
      const j = 1 + Math.floor(rnd()*40); s += `<line x1="${p[0]}" y1="${p[1]}" x2="${pts[j][0]}" y2="${pts[j][1]}" stroke="${c.mid}" stroke-opacity=".35"/>`; });
    pts.forEach((p, i) => s += `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${i ? (i % 4 ? c.fg : c.ac) : c.ac}" fill-opacity="${i ? .85 : 1}"/>`);
    s += `<circle cx="200" cy="150" r="22" fill="none" stroke="${c.ac}" stroke-opacity=".4"/><text x="226" y="132" ${M} fill="${c.fg}">TLR2 · 42</text>`;
    return svg(s);
  }
  case 'degree': {
    [['TLR2',42],['TLR1',18],['TLR6',16],['MYD88',15],['CD14',12],['IL10',11],['TIRAP',10]].forEach(([n, v], i) => { const y = 34 + i*36;
      s += `<text x="22" y="${y+12}" ${M} fill="${c.mid}">${n}</text><rect x="84" y="${y}" width="${v/42*250}" height="16" rx="3" fill="${i ? c.soft : c.ac}"/><text x="${92 + v/42*250}" y="${y+12}" ${M} fill="${c.fg}">${v}</text>`; });
    return svg(s);
  }
  case 'confidence': {
    [6,9,8,12,11,16,15,21,28,44,86,118].forEach((v, i) => { const h = v/118*190, x = 34 + i*28;
      s += `<rect x="${x}" y="${250-h}" width="22" height="${h}" rx="2" fill="${i >= 10 ? c.ac : c.soft}"/>`; });
    s += `<line x1="30" y1="250" x2="376" y2="250" stroke="${c.fg}" stroke-opacity=".5"/><line x1="311" y1="40" x2="311" y2="250" stroke="${c.fg}" stroke-dasharray="4 4"/><text x="250" y="36" ${M} fill="${c.fg}">≥ 0.90 · 47%</text><text x="30" y="272" ${M} fill="${c.mid}">0.40</text><text x="346" y="272" ${M} fill="${c.mid}">1.00</text>`;
    return svg(s);
  }
  case 'factory': {
    const iso = (x, y) => [200 + (x - y)*27, 128 + (x + y)*13.5];
    const fl = [iso(-4,-4), iso(4,-4), iso(4,4), iso(-4,4)].map(p => p.join(',')).join(' ');
    s += `<polygon points="${fl}" fill="${c.soft}"/>`;
    for (let i = -4; i <= 4; i++){ const a = iso(i,-4), b = iso(i,4), d = iso(-4,i), e = iso(4,i);
      s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c.bg}" stroke-opacity=".6"/><line x1="${d[0]}" y1="${d[1]}" x2="${e[0]}" y2="${e[1]}" stroke="${c.bg}" stroke-opacity=".6"/>`; }
    const box = (x, y, h) => { const [a0,a1] = iso(x,y), [b0,b1] = iso(x+1.6,y), [c0,c1] = iso(x+1.6,y+1.6), [d0,d1] = iso(x,y+1.6);
      return `<polygon points="${a0},${a1-h} ${b0},${b1-h} ${c0},${c1-h} ${d0},${d1-h}" fill="${c.top}"/><polygon points="${d0},${d1-h} ${c0},${c1-h} ${c0},${c1} ${d0},${d1}" fill="${c.ac}"/><polygon points="${c0},${c1-h} ${b0},${b1-h} ${b0},${b1} ${c0},${c1}" fill="${c.dk}"/>`; };
    [[-3,-3,40],[0,-3,62],[2.2,-.6,34],[-3,.6,52],[.6,1.8,28]].forEach(([x,y,h]) => s += box(x, y, h));
    [[-2.2,-2.2,40,'71°'],[.8,-2.2,62,'OK'],[-2.2,1.4,52,'!']].forEach(([x,y,h,l]) => { const p = iso(x,y);
      s += `<path d="M${p[0]-9} ${p[1]-h-22} q9 -9 18 0 M${p[0]-15} ${p[1]-h-28} q15 -15 30 0" fill="none" stroke="${c.ac}" stroke-width="2" stroke-linecap="round"/><circle cx="${p[0]}" cy="${p[1]-h-13}" r="4" fill="${c.ac}"/><text x="${p[0]}" y="${p[1]-h-44}" text-anchor="middle" ${M} fill="${c.fg}">${l}</text>`; });
    return svg(`<g transform="translate(48 60) scale(.76)">${s}</g>`);
  }
  case 'sensors': {
    ['TEMP °C 71.4','VIB mm/s 2.8','OUT u/h 412'].forEach((l, i) => { const y = 22 + i*88; seed = 31 + i*7;
      let d = ''; for (let k = 0; k <= 20; k++) d += `${k ? 'L' : 'M'}${30 + k*10} ${y + 50 - rnd()*26 - (i === 0 ? k : 0)}`;
      s += `<rect x="16" y="${y}" width="236" height="76" rx="8" fill="${c.grid}"/><text x="30" y="${y+20}" ${M} fill="${c.mid}">${l}</text><path d="${d}" fill="none" stroke="${i ? c.fg : c.ac}" stroke-width="2"/>`; });
    s += `<circle cx="324" cy="150" r="52" fill="none" stroke="${c.soft}" stroke-width="12"/><circle cx="324" cy="150" r="52" fill="none" stroke="${c.ac}" stroke-width="12" stroke-dasharray="${.87*327} 400" transform="rotate(-90 324 150)" stroke-linecap="round"/><text x="324" y="156" text-anchor="middle" font-family="Fraunces" font-size="26" fill="${c.fg}">87%</text><text x="324" y="226" text-anchor="middle" ${M} fill="${c.mid}">OEE</text>`;
    return svg(s);
  }
  case 'town': {
    for (let i = 0; i < 34; i++){ const x = rnd()*390, y = rnd()*290; s += `<rect x="${x}" y="${y}" width="${10 + rnd()*20}" height="${8 + rnd()*14}" rx="2" fill="${i % 3 ? c.grid : c.soft}"/>`; }
    const road = (d, w) => s += `<path d="${d}" stroke="${c.soft}" stroke-width="${w}" fill="none"/><path d="${d}" stroke="${c.mid}" stroke-opacity=".6" stroke-dasharray="5 6" fill="none"/>`;
    road('M-10 190 C120 168 210 214 410 158', 16); road('M150 -10 C172 120 128 200 182 310', 12); road('M292 -10 C280 90 322 200 300 310', 9);
    [[80,120],[232,238],[338,92],[206,104]].forEach(([x,y], i) => {
      s += `<circle cx="${x}" cy="${y}" r="22" fill="${c.ac}" fill-opacity=".16"/><path d="M${x} ${y+12} l-9 -14 a10.5 10.5 0 1 1 18 0z" fill="${i % 2 ? c.fg : c.ac}"/><text x="${x}" y="${y-2}" ${M} font-size="9" text-anchor="middle" fill="${c.bg}">P${i+1}</text>`; });
    [[40,183],[120,176],[262,190],[352,166],[164,60]].forEach(([x,y]) => s += `<rect x="${x}" y="${y}" width="9" height="5" rx="1.5" fill="${c.fg}"/>`);
    return svg(s);
  }
  case 'battery': {
    s += `<rect x="30" y="40" width="340" height="190" fill="${c.grid}"/><line x1="30" y1="86" x2="370" y2="86" stroke="${c.fg}" stroke-dasharray="4 4"/><text x="300" y="78" ${M} fill="${c.fg}">45 °C</text>`;
    [[c.ac, 0],[c.fg, 1],[c.mid, 2]].forEach(([col, k]) => { seed = 50 + k*17; let d = '';
      for (let i = 0; i <= 34; i++) d += `${i ? 'L' : 'M'}${30 + i*10} ${200 - k*24 - rnd()*18 - (k === 0 ? i*2.6 : 0)}`;
      s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${k ? 1.5 : 2.4}"/>`; });
    ['EV-04 92%','EV-11 64%','EV-17 38%'].forEach((l, i) => s += `<text x="${30 + i*118}" y="262" ${M} fill="${i ? c.mid : c.ac}">${l}</text>`);
    return svg(s);
  }
  case 'forecast': {
    s += `<path d="M220 140 L260 118 L300 126 L340 96 L380 104 L380 172 L340 168 L300 182 L260 170 L220 140Z" fill="${c.soft}"/>`;
    let d = 'M20 200'; for (let i = 1; i <= 10; i++) d += ` L${20 + i*20} ${200 - i*5 - rnd()*34}`;
    s += `<path d="${d} L220 140" fill="none" stroke="${c.fg}" stroke-width="2.4"/><path d="M220 140 L260 144 L300 154 L340 132 L380 138" fill="none" stroke="${c.ac}" stroke-width="2.4" stroke-dasharray="6 5"/><line x1="220" y1="40" x2="220" y2="260" stroke="${c.mid}" stroke-opacity=".5"/><text x="228" y="56" ${M} fill="${c.ac}">forecast</text>`;
    return svg(s);
  }
  case 'clusters': {
    [[110,110,c.ac],[280,96,c.fg],[200,210,c.mid]].forEach(([x,y,col], j) => { seed = 7 + j*31;
      for (let i = 0; i < 22; i++) s += `<circle cx="${x + (rnd()-.5)*110}" cy="${y + (rnd()-.5)*76}" r="4" fill="${col}" fill-opacity=".85"/>`;
      s += `<path d="M${x-7} ${y} h14 M${x} ${y-7} v14" stroke="${c.bg}" stroke-width="5"/><path d="M${x-7} ${y} h14 M${x} ${y-7} v14" stroke="${col}" stroke-width="2"/>`; });
    return svg(s);
  }
  case 'scrape': {
    s += `<rect x="22" y="40" width="160" height="220" rx="8" fill="${c.grid}"/>`;
    for (let i = 0; i < 8; i++) s += `<rect x="38" y="${62 + i*24}" width="${60 + rnd()*70}" height="8" rx="4" fill="${i % 3 ? c.soft : c.ac}"/>`;
    s += `<path d="M196 150 h34 m-10 -10 l10 10 l-10 10" stroke="${c.fg}" stroke-width="2" fill="none"/>`;
    for (let r = 0; r < 7; r++) for (let k = 0; k < 3; k++) s += `<rect x="${244 + k*46}" y="${54 + r*28}" width="40" height="20" rx="3" fill="${r ? c.grid : c.ac}"/>`;
    return svg(s);
  }
  case 'sql': {
    ['SELECT plant,','  AVG(temp) AS t','FROM readings','WHERE ts > now()-1h','GROUP BY plant;'].forEach((l, i) => s += `<text x="26" y="${54 + i*22}" ${M} font-size="12.5" fill="${i % 2 ? c.mid : c.fg}">${l.replace(/(SELECT|FROM|WHERE|GROUP BY|AS)/g, `<tspan fill="${c.ac}">$1</tspan>`)}</text>`);
    [70,52,88,40].forEach((v, i) => s += `<rect x="26" y="${176 + i*22}" width="${v*3.4}" height="14" rx="3" fill="${i === 2 ? c.ac : c.soft}"/>`);
    return svg(s);
  }
  case 'bars': {
    [40,62,48,80,56,96,72,118,90,150].forEach((v, i) => s += `<rect x="${32 + i*34}" y="${246 - v*1.3}" width="22" height="${v*1.3}" rx="3" fill="${i === 9 ? c.ac : c.soft}"/>`);
    s += `<line x1="24" y1="246" x2="380" y2="246" stroke="${c.fg}" stroke-opacity=".5"/>`;
    return svg(s);
  }
  case 'heat': {
    for (let r = 0; r < 7; r++) for (let k = 0; k < 12; k++){ const v = clamp(.15 + Math.sin(k/2 + r)*.3 + rnd()*.5, .08, 1);
      s += `<rect x="${30 + k*29}" y="${36 + r*32}" width="25" height="28" rx="3" fill="${c.ac}" fill-opacity="${v.toFixed(2)}"/>`; }
    return svg(s);
  }
  }
  return svg('');
}
const win = (kind, pal = 'light') => `<div class="win">${art(kind, pal)}</div>`;
const ARROW = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 11 11 3M4.5 3H11v6.5"/></svg>';

/* ============ language ============ */
let lang;
try { lang = localStorage.getItem('lang'); } catch(e) {}
if (!T[lang]) lang = (navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
/* on touch screens a text can have its own wording (key + '.touch') */
const t = k => (!fine && T[lang][k + '.touch']) || (T[lang][k] ?? T.en[k] ?? k);
const pt = p => p[lang] || p.en;

function applyTexts(){ setTimeout(buildUses);
  document.documentElement.lang = lang;
  $$('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  $('#lang').setAttribute('aria-label', t('lang.label'));
  $('#tag').textContent = t('ui.project');
  $$('[data-i18n-label]').forEach(el => el.setAttribute('aria-label', t(el.dataset.i18nLabel)));
  buildIntro(); buildRows(); buildGraph(); buildSkills(); buildTalk(); buildPass(); buildAtlas(); pcWatch(); buildProud(); if (GL.c) globeBuild(); requestAnimationFrame(atLinks); endSig = null;
  $('#graph').dataset.title = t('at.enter'); requestAnimationFrame(segsMove);
  rollify();
}
/* button labels roll up on hover: the text is doubled inside a clipped box */
function rollify(root = document){
  $$('.btn > span:first-child, .tk-close > span, .cs-close > span', root).forEach(sp => {
    if (sp.querySelector('.rl')) return; const tx = sp.textContent;
    sp.innerHTML = `<span class="rl"><span>${esc(tx)}</span><span aria-hidden="true">${esc(tx)}</span></span>`; });
}

/* ============ builds ============ */
const TONE_OF = {coral: 'peach', amber: 'cream', mint: 'mintl'};
const short = p => pt(p).short || pt(p).title;
const status = p => t({live: 'ui.live', next: 'ui.next', free: 'ui.free'}[p.status] || 'ui.wip');
const yr = p => p.year ? ' · ' + p.year : '';
const FIG = {tlr2: 'network', factory: 'iso', garages: 'map'};
/* every project in a card or a row: its region, its question and its tools. A free spot can't be opened */
function buildRows(){
  const free = p => p.status === 'free', rn = p => regOf(p)[lang] || regOf(p).en, role = p => free(p) ? '' : ' tabindex="0" role="button"';
  $('#pcs').innerHTML = P.map((p, i) => `<li class="pc${free(p) ? ' free' : ''}" data-id="${p.id}"${role(p)} style="${vars(p)}"><div class="pc-win">${free(p) ? `<b>${pad(i + 1)}</b>` : art(p.shots[0], th(p).art)}</div>
      <div class="pc-meta"><span class="n">${pad(i + 1)} · ${esc(rn(p))}</span><span class="st">${esc(status(p))}${yr(p)}</span></div><h3>${esc(short(p))}${p.featured ? `<sup>${esc(t('ui.feat'))}</sup>` : ''}</h3><p>${esc(free(p) ? pt(p).a : pt(p).q)}</p>
      <div class="pills">${p.tags.slice(0, 4).map(x => `<span>${esc(x)}</span>`).join('')}</div></li>`).join('');
  $('#rows').innerHTML = P.map((p, i) => `<li class="row${free(p) ? ' free' : ''}" data-id="${p.id}"${role(p)} style="${vars(p)}">
      <span class="n">${pad(i + 1)}</span><span class="r-th">${free(p) ? '' : art(p.shots[0], th(p).art)}</span><h3>${esc(pt(p).title)}${p.featured ? `<sup>${esc(t('ui.feat'))}</sup>` : ''}</h3>
      <div class="pills">${p.tags.map(x => `<span>${esc(x)}</span>`).join('')}</div>
      <span class="y">${p.year}</span><span class="st">${esc(status(p))}</span></li>`).join('');
}
const FEAT = () => P.filter(p => p.featured);
/* a swipe on touch screens */
function swipe(el, fn){ let x0 = null, y0 = 0;
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse'){ x0 = e.clientX; y0 = e.clientY; } });
  el.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) fn(dx < 0 ? 1 : -1); });
}

/* segmented switches (skills mode, map filter) share a sliding pill */
function segMove(seg){ const b = seg.querySelector('button.on'), ind = seg.querySelector('.seg-ind'); if (!b || !b.offsetWidth) return;
  ind.style.width = b.offsetWidth + 'px'; ind.style.transform = `translateX(${b.offsetLeft - 4}px)`; }
const segsMove = () => $$('.seg').forEach(segMove);

/* ============ a wheel that turns with time ============
   It moves on by itself every `wait` ms and never touches the scroll. `to` can grow without end (the wheel is round);
   `f` is where it really is and `i` the item in front. Until somebody moves it, a little hand shows how: it takes the
   rim and drags it to the next one. */
function wheel(el, count, wait, paused){
  const S = {f: 0, to: 0, off: 0, i: 0, near: false, pinned: false, moved: false, held: false, used: false, t: 0, demo: 0, wait,
    read(dt){
      const r = el.getBoundingClientRect(), H = innerHeight, n = count(); S.near = r.bottom > -40 && r.top < H + 40; S.pinned = r.top < H * .4 && r.bottom > H * .6;
      S.demo = 0;
      if (reduce || !S.pinned) S.t = Math.min(S.t, 0);
      else if (!S.held && !paused()){ S.t += Math.min(dt, 100); if (S.t >= wait){ S.t = 0; S.off = 0; S.to++; } }
      if (!S.used && !reduce && !S.held){ S.demo = clamp((S.t - wait + DEMO) / DEMO, 0, 1); S.off = smooth(.3, 1, S.demo); }
      const to = S.to + S.off; S.f = reduce ? Math.round(to) : S.f + (to - S.f) * (1 - Math.exp(-dt / 150)); S.i = ((Math.round(S.f) % n) + n) % n; return S.near; },
    /* somebody took over: no more hand, and it waits longer before it goes on alone */
    use(){ S.used = true; S.off = 0; S.t = -wait; },
    /* to item i, the short way round */
    go(i){ const n = count(), c = Math.round(S.to); let d = (((i - c) % n) + n) % n; if (d > n / 2) d -= n; S.use(); S.to = c + d; },
    step(d){ S.use(); S.to = Math.round(S.to) + d; },
    gap(k){ const n = count(); let d = (((k - S.f) % n) + n) % n; return d > n / 2 ? d - n : d; },
    hand(box, dir, unit){ let d = null;
      box.addEventListener('pointerdown', e => { if (e.button) return; d = {x: e.clientX, y: e.clientY, moved: false}; S.moved = false; });
      box.addEventListener('pointermove', e => { if (!d) return; const v = dir() === 'x' ? e.clientX - d.x : e.clientY - d.y; if (!d.moved && Math.abs(v) > 6){ d.moved = S.moved = S.held = true; S.use(); box.setPointerCapture?.(e.pointerId); box.classList.add('grab'); } if (d.moved) S.off = -v / unit(); });
      const up = () => { if (!d) return; box.classList.remove('grab'); if (d.moved){ const o = S.off; S.held = false; S.use(); S.to = Math.round(S.to) + (Math.abs(o) > .15 && Math.abs(o) < .5 ? Math.sign(o) : Math.round(o)); setTimeout(() => { S.moved = false; }, 30); } d = null; };
      box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); }};
  return S;
}
const DEMO = 1700;

/* ============ skills: a dial with every skill on its rim, and a working example of the one it points at ============ */
const SK = {s: wheel($('#skills'), () => D.length, 7500, () => SK.over || caseOpen || talkOpen || mapOpen || document.hidden || $('.dl-panel').contains(document.activeElement)), over: false, i: -1, demo: null, t: 0, vals: {}};
function buildSkills(){
  const w = $('#dlNames'), go = $('#dlGo');
  w.innerHTML = D.map((d, i) => `<button type="button" data-i="${i}"><b>${pad(i + 1)}</b><span>${esc(pt(d).t)}</span></button>`).join(''); SK.names = [...w.children];
  go.innerHTML = D.map((d, i) => `<li><button type="button" data-i="${i}" aria-label="${esc(pt(d).t)}"><b>${i + 1}</b><span>${esc(pt(d).t)}</span><i><s></s></i></button></li>`).join(''); SK.go = $$('button', go);
  if (!$('#dlRim').children.length) $('#dlRim').innerHTML = Array.from({length: 144}, (_, k) => `<path d="M${k % 6 ? 486 : 472} 0H497" transform="rotate(${k * 2.5})"/>`).join('');
  const k = SK.i < 0 ? 0 : SK.i; SK.i = -1; setSkill(k, false);
}
function setSkill(i, anim = true){
  if (i === SK.i) return; SK.i = i; const d = D[i], x = pt(d), L = lang === 'es' ? 1 : 0; $('#skills').style.setProperty('--now', i);
  [SK.names, SK.go].forEach(l => l.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-current', k === i); }));
  SK.demo = window.DEMOS[d.art](L); const c = SK.demo.ctl; if (SK.vals[d.art] != null){ c.val = SK.vals[d.art]; SK.demo.set(c.val); }
  $('#dlName').textContent = x.t; $('#dlWhat').textContent = x.p;
  $('#dlHow').innerHTML = ['in', 'do', 'out'].map((k, j) => `<li><b>${esc(t('dl.' + k))}</b><p>${esc(x.s[j])}</p></li>`).join('');
  $('#dlTools').innerHTML = d.tools.split(' · ').map(x => `<span>${esc(x)}</span>`).join(''); $('#dlWhere').innerHTML = whereHTML(d);
  $('#dlCtl').innerHTML = c.type === 'range' ? `<label><span>${esc(c.label)}</span><output>${c.val}${c.unit}</output><input type="range" min="${c.min}" max="${c.max}" value="${c.val}"></label>` : `<span class="dl-lab">${esc(c.label)}</span><div class="dl-opts" role="group">${c.opts.map((o, k) => `<button type="button" data-v="${k}" class="${k === +c.val ? 'on' : ''}">${esc(o)}</button>`).join('')}</div>`;
  rangeFill(); $('#dlFig').textContent = `Fig. ${pad(i + 1)} · ${SK.demo.hint || t('dl.fake')}`; $('#dlSay').textContent = SK.demo.say();
  if (!anim || reduce) return;
  gsap.fromTo('#dlCv', {clipPath: 'inset(0 100% 0 0)'}, {clipPath: 'inset(0 0% 0 0)', duration: .8, ease: 'expo.out', clearProps: 'clipPath'});
  gsap.fromTo(['#dlName', '#dlWhat', '#dlSay', '#dlCtl', ...$('#dlHow').children, '#dlFoot'], {x: 26, opacity: 0}, {x: 0, opacity: 1, duration: .6, ease: 'expo.out', stagger: .03, overwrite: true, clearProps: 'transform,opacity'});
}
function rangeFill(){ const r = $('#dlCtl input'); if (r) r.style.setProperty('--v', (r.value - r.min) / (r.max - r.min)); }
function skSet(v){ const c = SK.demo.ctl; SK.vals[D[SK.i].art] = v; SK.demo.set(v); $('#dlSay').textContent = SK.demo.say(); const o = $('#dlCtl output'); if (o) o.textContent = v + c.unit; rangeFill(); }
$('#dlCtl').addEventListener('input', e => skSet(+e.target.value));
$('#dlCtl').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; $$('#dlCtl [data-v]').forEach(x => x.classList.toggle('on', x === b)); skSet(+b.dataset.v); });
{ const cv = $('#dlCv'), at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  cv.addEventListener('pointermove', e => SK.demo?.point?.(...at(e)), {passive: true}); cv.addEventListener('pointerleave', () => SK.demo?.point?.(-9, -9));
  cv.addEventListener('click', e => { if (SK.demo?.tap){ SK.demo.tap(...at(e)); $('#dlSay').textContent = SK.demo.say(); } }); }
$('#dlNames').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !SK.s.moved) SK.s.go(+b.dataset.i); });
/* straight to any of them: rest the mouse on its name, or click it */
{ let tm; const go = $('#dlGo'), at = e => e.target.closest('button');
  go.addEventListener('click', e => { const b = at(e); clearTimeout(tm); if (b) SK.s.go(+b.dataset.i); });
  if (fine) go.addEventListener('pointerover', e => { const b = at(e); clearTimeout(tm); if (b && +b.dataset.i !== SK.i) tm = setTimeout(() => SK.s.go(+b.dataset.i), 140); });
  go.addEventListener('pointerleave', () => clearTimeout(tm)); }
/* it waits while you read or play with the example */
if (fine) ['pointerenter', 'pointerleave'].forEach(k => $('.dl-panel').addEventListener(k, () => { SK.over = k === 'pointerenter'; }));
$('.dl-panel').addEventListener('pointerdown', () => { SK.s.use(); SK.s.t = -15000; });
SK.s.hand($('#dlWheel'), () => mobile() ? 'x' : 'y', () => mobile() ? innerWidth * .5 : 90);
addEventListener('keydown', e => {
  const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (!d || talkOpen || caseOpen || busy || mapOpen || e.target.closest?.('input, textarea, select')) return;
  const S = SK.s.pinned ? SK.s : null; if (!S || !/Left|Right/.test(e.key) && !e.target.closest?.('#dlNames')) return; e.preventDefault(); S.step(d);
});
function skillsFrame(time, dt){
  const S = SK.s; if (!S.read(dt)) return; if (S.i !== SK.i) setSkill(S.i); const W = innerWidth, mob = mobile();
  SK.names.forEach((b, k) => { const d = S.gap(k), a = Math.abs(d);
    if (mob) b.style.transform = `translate(-50%,-50%) translate(${(d * W * .74).toFixed(1)}px,${(d * d * 10).toFixed(1)}px) rotate(${(d * 5).toFixed(2)}deg) scale(${(1 - Math.min(a, 1) * .42).toFixed(3)})`;
    else b.style.transform = `rotate(${(d * 13.5).toFixed(2)}deg) translateX(var(--rim)) scale(${(1 - Math.min(a, 1) * .46).toFixed(3)})`;
    b.style.opacity = clamp(1.05 - a * (mob ? .5 : .24), 0, 1).toFixed(3); b.style.visibility = a > 3.9 ? 'hidden' : ''; });
  SK.go.forEach((b, k) => { b.querySelector('s').style.transform = `scaleX(${k !== S.i ? 0 : reduce || S.t < 0 ? 1 : (S.t / S.wait).toFixed(3)})`; });
  /* the hand: it comes in, takes the rim and pulls; on phones it slides sideways */
  { const p = S.demo, q = smooth(.3, 1, p), a = 22 - q * 13.5, hd = $('#dlHand'); hd.style.opacity = (smooth(0, .18, p) * (1 - smooth(.93, 1, p))).toFixed(3); hd.classList.toggle('down', p > .24 && p < .93);
    if (p) hd.style.transform = mob ? `translate(${(W * (.5 + .16 - q * .32)).toFixed(1)}px,${innerHeight < 520 ? 24 : 40}px)` : `rotate(${a.toFixed(2)}deg) translateX(var(--R)) rotate(${(-a).toFixed(2)}deg)`; }
  $('#dlRim').style.transform = `rotate(${(-S.f * 13.5).toFixed(2)}deg)`;
  const cv = $('#dlCv'), w = cv.clientWidth, h = cv.clientHeight, r = Math.min(devicePixelRatio || 1, 2); if (!w || !h || caseOpen || talkOpen || mapOpen) return;
  if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)){ cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
  const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); SK.demo.draw(g, w, h, time);
  if (SK.demo.living && time - SK.t > .5){ SK.t = time; const s = SK.demo.say(); if ($('#dlSay').textContent !== s) $('#dlSay').textContent = s; }
}
/* where a skill was used: projects, class and work */
function whereHTML(d){
  const ps = (d.proj || []).map(id => P.find(p => p.id === id)).concat(P.filter(p => (p.skills || []).includes(d.art))).filter((p, i, l) => p && l.indexOf(p) === i), cls = d.cls || [];
  return `<small>${esc(t('sk.where'))}</small>${ps.map(p => `<button type="button" data-open="${p.id}" style="${vars(p)}"><i></i>${esc(short(p))}<em>${esc(status(p))}</em></button>`).join('')}${cls.map(c => `<span>${esc(pt(c))}</span>`).join('')}`;
}

addEventListener('keydown', e => {
  const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (d && mapOpen && GL.mode === 'proud' && !talkOpen && !caseOpen && !busy && !e.target.closest?.('input, textarea')){ e.preventDefault(); prGo(PR.i + d); }
});

const TOOLS = [['tg.code', ['Python', 'R', 'SQL', 'Jupyter', 'requests']], ['tg.ml', ['NetworkX', 'PyTorch', 'PyTorch Geometric', 'scikit-learn', 'statsmodels']], ['tg.vis', ['D3.js', 'HTML', 'CSS', 'Bootstrap']], ['tg.biz', ['SAP', 'Monte Carlo']]];
const VIDEOS = [['en', 'videos/intro-en.mp4'], ['es', 'videos/intro-es.mp4']];
let vidLang = 'en';
function buildTalk(){
  $('#tkTools').innerHTML = TOOLS.map(([k, xs]) => `<div class="tg"><small>${esc(t(k))}</small><div class="pills">${xs.map(x => `<span>${esc(x)}</span>`).join('')}</div></div>`).join('');
  const box = $('#tkVids');
  if (!box.children.length) box.innerHTML = VIDEOS.map(([l]) => `<div class="vd missing${l === vidLang ? ' on' : ''}" data-l="${l}"><video controls playsinline preload="none"></video><div class="vd-ph"><b>${l.toUpperCase()}</b><i class="vd-play"></i><span></span></div></div>`).join('');
  $$('.vd-ph span', box).forEach(x => x.textContent = t('vid.soon'));
  buildWay(); buildRoute(); requestAnimationFrame(moveTab);
}

$('#cform').addEventListener('input', e => { const l = e.target.closest('label'); if (l) l.classList.toggle('filled', !!e.target.value); });
/* contact form: ready, waiting for the address it will send to */
const CONTACT_EMAIL = '';
$('#cform').addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, note = $('#cfNote');
  if (!CONTACT_EMAIL){ note.textContent = t('f.soon'); gsap.fromTo(note, {opacity: 0, y: 10}, {opacity: 1, y: 0, duration: .5}); return; }
  const body = `${f.msg.value}\n\n${f.name.value}${f.org.value ? ' · ' + f.org.value : ''}\n${f.email.value}`;
  location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Portfolio · ' + (f.name.value || ''))}&body=${encodeURIComponent(body)}`;
});

function moveTab(){
  const b = $(`#tkTabs button[data-l="${vidLang}"]`), ind = $('.tk-ind'); if (!b || !b.offsetWidth) return;
  $$('#tkTabs button').forEach(x => x.classList.toggle('on', x === b));
  ind.style.width = b.offsetWidth + 'px'; ind.style.transform = `translateX(${b.offsetLeft - 5}px)`;
}
$('#tkTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.dataset.l === vidLang) return;
  vidLang = b.dataset.l; moveTab();
  const vids = $$('.vd'), on = vids.find(v => v.dataset.l === vidLang), off = vids.find(v => v !== on);
  try { off.querySelector('video').pause(); } catch(err) {}
  on.classList.add('on');
  gsap.fromTo(on, {clipPath: 'inset(0 0 0 100%)'}, {clipPath: 'inset(0 0 0 0%)', duration: .8, ease: 'expo.inOut', onComplete: () => { off.classList.remove('on'); gsap.set(on, {clearProps: 'clipPath'}); }});
  gsap.fromTo(on.querySelectorAll('.vd-play, .vd-ph span'), {y: 24, opacity: 0}, {y: 0, opacity: 1, duration: .8, ease: 'expo.out', stagger: .06, delay: .35});
});
/* ============ smooth scroll ============ */
let lenis = null;
if (!reduce && window.Lenis){
  lenis = new Lenis({lerp: .1, smoothWheel: true, wheelMultiplier: .9});
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollTo = (y, immediate) => lenis ? lenis.scrollTo(y, {immediate, force: true}) : window.scrollTo(0, typeof y === 'number' ? y : y.getBoundingClientRect().top + scrollY);

/* curtain: blueprint panel that covers a jump or a language change */
function curtain(label, mid){
  const run = () => { try { mid(); } catch(err) { console.error(err); } };
  if (reduce){ run(); return; }
  busy = true; $('#curtainT').textContent = label;
  gsap.killTweensOf(['#curtain', '#curtainT']);
  gsap.set('#curtain', {y: 0, yPercent: 100}); gsap.set('#curtainT', {yPercent: 60, opacity: 0});
  gsap.to('#curtainT', {yPercent: 0, opacity: 1, duration: .5, ease: 'expo.out', delay: .45});
  gsap.to('#curtain', {yPercent: 0, duration: .65, ease: 'expo.inOut', onComplete: () => {
    run();
    setTimeout(() => {
      gsap.to('#curtainT', {yPercent: -60, opacity: 0, duration: .35, ease: 'power2.in'});
      gsap.to('#curtain', {yPercent: -100, duration: .75, ease: 'expo.inOut', delay: .2, onComplete: () => { busy = false; gsap.set('#curtain', {yPercent: 100}); }});
    }, 350);
  }});
}
/* travel: the page steps back into a card on the blueprint, flies to the section, then steps in again */
function go(sec){
  if (mapOpen) return closeAtlas(() => jump(sec));
  if (talkOpen) return closeTalk(() => jump(sec));
  if (caseOpen) return closeCase(() => jump(sec));
  jump(sec);
}
function jump(sec){
  const y = () => sec.id === 'top' ? 0 : sec.offsetTop;
  if (reduce || !lenis){ scrollTo(sec.id === 'top' ? 0 : sec, true); return; }
  /* with the lines: the page travels there at a steady pace, so on the way you see every shape the lines take */
  if (FM.on) return fmTrip(sec, y);
  busy = true; navHover = false; nav.classList.add('hide');
  const main = $('main'), secs = $$('[data-name]'), i = secs.indexOf(sec);
  let trip = $('#trip'); if (!trip){ document.body.insertAdjacentHTML('beforeend', '<div id="trip" aria-hidden="true"><b></b><span></span></div>'); trip = $('#trip'); gsap.set(trip, {xPercent: -50, yPercent: 180, visibility: 'visible'}); }
  trip.querySelector('b').textContent = `${pad(i + 1)} / ${pad(secs.length)}`; trip.querySelector('span').textContent = t(sec.dataset.name || 's.top');
  const o = {s: 1};
  const root = document.documentElement;
  const paint = () => { const k = clamp((1 - o.s) / .22, 0, 1); main.style.transformOrigin = `50% ${scrollY + vh / 2}px`; main.style.transform = o.s < 1 ? `scale(${o.s})` : ''; root.style.setProperty('--g', (k * 14).toFixed(1) + 'px'); root.style.setProperty('--r', (k * 30).toFixed(1) + 'px'); };
  gsap.ticker.add(paint);
  const dist = Math.abs(y() - scrollY), dur = clamp(.7 + dist / vh * .12, .8, 1.7);
  document.documentElement.classList.add('travel');
  gsap.timeline({onComplete: () => { gsap.ticker.remove(paint); o.s = 1; paint(); document.documentElement.classList.remove('travel'); busy = false; nav.classList.remove('hide'); }})
    .to(o, {s: .78, duration: .55, ease: 'power3.inOut'})
    .to(trip, {yPercent: 0, duration: .6, ease: 'expo.out'}, .25)
    .add(() => lenis.scrollTo(y(), {duration: dur, easing: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, force: true, lock: true}), .45)
    .to(o, {s: 1, duration: .6, ease: 'power3.inOut'}, .45 + dur)
    .to(trip, {yPercent: 180, duration: .5, ease: 'power3.in'}, .3 + dur);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const target = document.querySelector(a.getAttribute('href')); if (!target) return;
  e.preventDefault(); if (busy) return;
  go(target.closest('[data-name]') || target);
});

/* nav hides going down, comes back going up */
const nav = $('#nav');
let lastY = 0, velocity = 0;
let navHover = false, navTO;
const touch = !fine;
const onScroll = y => {
  if (touch){ nav.classList.toggle('hide', y > lastY + 2 && y > 300 && !caseOpen && !busy); if (y < lastY - 2) nav.classList.remove('hide'); }
  else if (!busy) nav.classList.toggle('hide', y > vh * .6 && !navHover);
  document.body.classList.toggle('nav-away', nav.classList.contains('hide') && !touch);
  lastY = y;
};
if (fine){
  const showNav = () => { clearTimeout(navTO); navHover = true; nav.classList.remove('hide'); document.body.classList.remove('nav-away'); };
  const hideNav = () => { navTO = setTimeout(() => { navHover = false; onScroll(scrollY); }, 450); };
  $('#navZone').addEventListener('pointerenter', showNav);
  nav.addEventListener('pointerenter', showNav);
  nav.addEventListener('pointerleave', hideNav);
}
if (lenis) lenis.on('scroll', e => { onScroll(e.scroll); velocity = e.velocity; });
else addEventListener('scroll', () => { velocity = (scrollY - lastY) * .6; onScroll(scrollY); }, {passive: true});

let pillSec = null, pillBack = null;
const ACC = {atlas: ['#b4694f', '#fff'], top: ['#3f56c7', '#fff'], work: ['#b4694f', '#fff'], index: ['#b48a45', '#23252b'], skills: ['#4e8a6e', '#fff'], about: ['#23252b', '#fff'], contact: ['#3f56c7', '#fff']};
function placeInd(a, sec){
  const ind = $('.pill-ind'), pill = $('.pill');
  if (!a){ ind.style.opacity = 0; return; }
  const [bg, fg] = ACC[sec] || ACC.about;
  pill.style.setProperty('--ind', bg); pill.style.setProperty('--indf', fg);
  ind.style.opacity = 1; ind.style.width = a.offsetWidth + 'px'; ind.style.transform = `translateX(${a.offsetLeft}px)`;
}
function movePill(sec){
  if (sec !== 'about') pillBack = sec;
  pillSec = sec;
  const a = sec && $(`.pill [data-sec="${sec}"]`);
  $$('.pill [data-sec]').forEach(x => x.classList.toggle('on', x === a));
  placeInd(a, sec);
}
if (fine){
  $$('.pill [data-sec]').forEach(a => a.addEventListener('pointerenter', () => { placeInd(a, a.dataset.sec); $$('.pill [data-sec]').forEach(x => x.classList.toggle('on', x === a)); }));
  $('.pill').addEventListener('pointerleave', () => movePill(pillSec));
}
const clock = () => { try { $('#clock').textContent = new Intl.DateTimeFormat('en-GB', {hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid'}).format(new Date()); } catch(e) {} };
clock(); setInterval(clock, 20000);

/* ============ hero: dimension lines, a detail callout and a crosshair ============ */
const NS = 'http://www.w3.org/2000/svg';
let dimsDirty = true;
function heroDims(animate){
  const svg = $('#dims'), card = $('#heroCard'); if (!svg) return;
  const cr = card.getBoundingClientRect(), k = cr.width / card.offsetWidth || 1;
  const rel = r => ({l: (r.left - cr.left) / k, t: (r.top - cr.top) / k, r: (r.right - cr.left) / k, b: (r.bottom - cr.top) / k});
  /* lines give the height (they never move), their text gives the width (it only slides up while it appears) */
  const spans = $$('#heroTitle .ln').map(ln => { const a = rel(ln.getBoundingClientRect()), b = rel(ln.firstElementChild.getBoundingClientRect()); return {l: b.l, r: b.r, t: a.t, b: a.b}; });
  const L = Math.min(...spans.map(s => s.l)), R = Math.max(...spans.map(s => s.r)), Tp = spans[0].t, B = spans[spans.length - 1].b;
  const emx = rel($('#heroEm').getBoundingClientRect()), eml = rel($('#heroEm').closest('.ln').getBoundingClientRect());
  const em = {l: emx.l, r: emx.r, t: eml.t, b: eml.b}, W = card.offsetWidth, m = mobile();
  const el = (tag, at, cls) => { const n = document.createElementNS(NS, tag); for (const a in at) n.setAttribute(a, at[a]); if (cls) n.setAttribute('class', cls); svg.appendChild(n); return n; };
  svg.innerHTML = '';
  const draw = [];
  /* width, above the title */
  const y0 = Tp - (m ? 22 : 34);
  el('line', {x1: L, y1: Tp - 6, x2: L, y2: y0 - 10}, 'ext'); el('line', {x1: R, y1: Tp - 6, x2: R, y2: y0 - 10}, 'ext');
  draw.push(el('line', {x1: L, y1: y0, x2: R, y2: y0}));
  [L, R].forEach(x => el('line', {x1: x - 5, y1: y0 + 5, x2: x + 5, y2: y0 - 5}));
  const wl = `${Math.round(R - L)} px`, tw = wl.length * 7.4 + 16;
  el('rect', {x: (L + R) / 2 - tw / 2, y: y0 - 9, width: tw, height: 18});
  el('text', {x: (L + R) / 2, y: y0 + 4, 'text-anchor': 'middle'}).textContent = wl;
  /* height, left of the title */
  if (!m){
    const x0 = L - 40;
    el('line', {x1: L - 8, y1: Tp, x2: x0 - 10, y2: Tp}, 'ext'); el('line', {x1: L - 8, y1: B, x2: x0 - 10, y2: B}, 'ext');
    draw.push(el('line', {x1: x0, y1: Tp, x2: x0, y2: B}));
    [Tp, B].forEach(y => el('line', {x1: x0 - 5, y1: y + 5, x2: x0 + 5, y2: y - 5}));
    const hl = `${Math.round(B - Tp)} px`, th2 = hl.length * 7.4 + 16, cy = (Tp + B) / 2;
    el('rect', {x: x0 - 9, y: cy - th2 / 2, width: 18, height: th2});
    el('text', {x: x0 + 4, y: cy, 'text-anchor': 'middle', transform: `rotate(-90 ${x0 + 4} ${cy})`}).textContent = hl;
  }
  /* detail A: a dashed ring round the key word and a leader to its note */
  const cx = (em.l + em.r) / 2, cy = (em.t + em.b) / 2 + 2, rx = (em.r - em.l) / 2 + (m ? 10 : 18), ry = (em.b - em.t) / 2 - 2;
  draw.push(el('ellipse', {cx, cy, rx, ry, pathLength: 1}, 'ring'));
  const sx = cx + rx * Math.cos(-.3), sy = cy + ry * Math.sin(-.3);
  const ex = sx + 34, ey = Math.max(sy - 18, em.t + 16), lab = t('hero.det'), lw = lab.length * 7.2 + 40;
  if (ex + lw < W - 30){
    el('circle', {cx: sx, cy: sy, r: 3}, 'lead-dot');
    draw.push(el('path', {d: `M${sx} ${sy}L${ex} ${ey}H${ex + 24}`, pathLength: 1}));
    el('circle', {cx: ex + 36, cy: ey, r: 12}, 'tag');
    el('text', {x: ex + 36, y: ey + 5, 'text-anchor': 'middle'}, 'tagt').textContent = 'A';
    el('text', {x: ex + 56, y: ey + 4}).textContent = lab;
  }
  if (animate && !reduce){
    gsap.from(svg.querySelectorAll('text, rect, circle, .ext'), {opacity: 0, duration: .8, ease: 'power2.out', stagger: .03, delay: .5});
    draw.forEach((n, i) => { if (n.tagName === 'line'){ const x2 = +n.getAttribute('x2'), y2 = +n.getAttribute('y2');
        gsap.from(n, {attr: {x2: n.getAttribute('x1'), y2: n.getAttribute('y1')}, duration: 1.1, ease: 'expo.inOut', delay: .2 + i * .12}); }
      else gsap.fromTo(n, {strokeDasharray: 1, strokeDashoffset: 1}, {strokeDashoffset: 0, duration: 1.2, ease: 'expo.inOut', delay: .5 + i * .12, clearProps: n.classList.contains('ring') ? '' : 'strokeDasharray'}); });
  }
  if (!animate) $$('.ring', svg).forEach(r => { r.style.strokeDasharray = ''; });
}
/* crosshair that reads out where the pointer is on the sheet, in grid cells */
if (fine){
  const xh = $('#xh'), hh = $('.xh-h'), hv = $('.xh-v'), xt = $('#xhT');
  addEventListener('pointermove', e => {
    const on = scrollY < vh * .4 && !caseOpen && !talkOpen && e.target.closest && e.target.closest('#top');
    xh.classList.toggle('on', !!on); if (!on) return;
    const x = e.clientX, y = e.clientY;
    hh.style.transform = `translateY(${y}px)`; hv.style.transform = `translateX(${x}px)`;
    xt.style.transform = `translate(${x + 12}px,${y + 12}px)`;
    xt.textContent = `X ${String(Math.round(x / 24)).padStart(3, '0')} · Y ${String(Math.round(y / 24)).padStart(3, '0')}`;
  }, {passive: true});
}

/* ============ blueprint notes that follow the scroll ============
   Like detail A on the cover: as each part comes in, a dashed ring is drawn round its key word
   with a lettered callout (B, C, D...), and figures get dimension lines with their size. */
const notesEl = $('#notes');
let NOTES = [];
function buildNotes(){
  notesEl.innerHTML = ''; let letter = 1;
  NOTES = $$('[data-note]').map(el => {
    const g = document.createElementNS(NS, 'g'); notesEl.appendChild(g); g.style.display = 'none';
    const mk = (tag, cls) => { const n = document.createElementNS(NS, tag); if (cls) n.setAttribute('class', cls); g.appendChild(n); return n; };
    const o = {el, g, type: el.dataset.note};
    if (o.type === 'ring'){
      o.ring = mk('ellipse', 'n-ring'); o.ring.setAttribute('pathLength', 1);
      o.lead = mk('path', 'n-lead'); o.lead.setAttribute('pathLength', 1);
      o.dot = mk('circle', 'n-dot'); o.tag = mk('circle', 'n-tag'); o.tl = mk('text', 'n-tl'); o.tx = mk('text', 'n-tx');
      o.dot.setAttribute('r', 3); o.tag.setAttribute('r', 12); o.tl.setAttribute('text-anchor', 'middle');
      o.tl.textContent = String.fromCharCode(65 + letter++); o.tx.textContent = t(el.dataset.nt || '');
    } else {
      o.top = mk('path', 'n-dim'); o.top.setAttribute('pathLength', 1); o.side = mk('path', 'n-dim'); o.side.setAttribute('pathLength', 1);
      o.tbg = mk('rect', 'n-bg'); o.tt = mk('text', 'n-tx'); o.sbg = mk('rect', 'n-bg'); o.st = mk('text', 'n-tx');
      o.tt.setAttribute('text-anchor', 'middle'); o.st.setAttribute('text-anchor', 'middle');
    }
    return o;
  });
}
const sa = (n, a) => { for (const k in a) n.setAttribute(k, typeof a[k] === 'number' ? a[k].toFixed(1) : a[k]); };
function notesFrame(){
  const W = innerWidth, H = innerHeight;
  NOTES.forEach(o => {
    const inA = atlasEl.contains(o.el), full = document.documentElement.classList.contains('mapfull');
    if (inA !== mapOpen || talkOpen || caseOpen || full || busy){ o.g.style.display = 'none'; return; }
    const r = o.el.getBoundingClientRect();
    if (!r.width || r.bottom < -60 || r.top > H + 60){ o.g.style.display = 'none'; return; }
    o.g.style.display = ''; o.g.style.color = getComputedStyle(o.el).color;
    const k = Math.min(clamp((H * .92 - r.top) / (H * .4), 0, 1), clamp((r.bottom - H * .06) / (H * .2), 0, 1));
    if (o.type === 'ring'){
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2 + 2, rx = r.width / 2 + 22, ry = Math.max(18, r.height / 2 - 2);
      sa(o.ring, {cx, cy, rx, ry}); o.ring.style.strokeDashoffset = 1 - smooth(0, .55, k);
      const right = cx + rx + 260 < W, a = right ? -.75 : Math.PI + .75;
      const sx = cx + rx * Math.cos(a), sy = cy + ry * Math.sin(a), ex = sx + (right ? 1 : -1) * 54, ey = sy - 52, hx = ex + (right ? 24 : -24);
      sa(o.dot, {cx: sx, cy: sy}); sa(o.lead, {d: `M${sx.toFixed(1)} ${sy.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}H${hx.toFixed(1)}`});
      o.lead.style.strokeDashoffset = 1 - smooth(.45, .8, k);
      const tx = hx + (right ? 12 : -12); sa(o.tag, {cx: tx, cy: ey}); sa(o.tl, {x: tx, y: ey + 5});
      sa(o.tx, {x: tx + (right ? 20 : -20), y: ey + 4, 'text-anchor': right ? 'start' : 'end'});
      const f = smooth(.7, 1, k); [o.dot, o.tag, o.tl, o.tx].forEach(n => n.style.opacity = f);
    } else {
      const y0 = r.top - 24, x0 = r.left - 26, f = smooth(0, .6, k);
      sa(o.top, {d: `M${r.left} ${y0}H${r.right}M${r.left - 5} ${y0 + 5}l10 -10M${r.right - 5} ${y0 + 5}l10 -10`}); o.top.style.strokeDashoffset = 1 - f;
      sa(o.side, {d: `M${x0} ${r.top}V${r.bottom}M${x0 - 5} ${r.top + 5}l10 -10M${x0 - 5} ${r.bottom + 5}l10 -10`}); o.side.style.strokeDashoffset = 1 - f;
      const wl = `${Math.round(r.width)} px`, hl = `${Math.round(r.height)} px`, tw = wl.length * 7.2 + 14, th2 = hl.length * 7.2 + 14, my = (r.top + r.bottom) / 2;
      sa(o.tbg, {x: (r.left + r.right) / 2 - tw / 2, y: y0 - 9, width: tw, height: 18}); sa(o.tt, {x: (r.left + r.right) / 2, y: y0 + 4}); o.tt.textContent = wl;
      sa(o.sbg, {x: x0 - 9, y: my - th2 / 2, width: 18, height: th2}); sa(o.st, {x: x0 + 4, y: my, transform: `rotate(-90 ${(x0 + 4).toFixed(1)} ${my.toFixed(1)})`}); o.st.textContent = hl;
      const g2 = smooth(.6, 1, k); [o.tbg, o.tt, o.sbg, o.st].forEach(n => n.style.opacity = g2);
    }
  });
}

/* ============ who I am and how I work: one yellow line that goes from left to right as you scroll ============
   First it says who I am and what there is to see, then it goes through six stations. At each one it turns into what happens there:
   a question, a team, a table, whatever shape is needed, a second look and an answer. */
const TH = {X0: 2800, SW: 1400, N: 6, A: 1.5, T: 1460, pts: [], orn: [], u: 1, p: 0, cam: 0};
TH.F0 = 60 / TH.X0; /* where the line is when the part starts: the end of the cover's line */
const PEOPLE = [92, 180, 268, 356];
(() => {
  const st = [], add = X => { const a = []; let c = null;
    const o = {a, M(x, y){ c = [x, y]; a.push([x + X, y]); return o; }, L(x, y){ const [p, q] = c, m = Math.max(2, Math.ceil(Math.hypot(x - p, y - q) / 8)); for (let i = 1; i <= m; i++) a.push([p + (x - p) * i / m + X, q + (y - q) * i / m]); c = [x, y]; return o; },
      C(b, d, e, f, x, y){ const [p, q] = c; for (let i = 1; i <= 28; i++){ const t = i / 28, s = 1 - t; a.push([s * s * s * p + 3 * s * s * t * b + 3 * s * t * t * e + t * t * t * x + X, s * s * s * q + 3 * s * s * t * d + 3 * s * t * t * f + t * t * t * y]); } c = [x, y]; return o; },
      A(cx, cy, r0, r1, a0, a1){ const m = Math.ceil(Math.abs(a1 - a0) / .12); for (let i = 1; i <= m; i++){ const t = i / m, w = a0 + (a1 - a0) * t, r = r0 + (r1 - r0) * t; c = [cx + Math.cos(w) * r, cy + Math.sin(w) * r]; a.push([c[0] + X, c[1]]); } return o; }}; st.push(a); return o; };
  const X = i => TH.X0 + i * TH.SW, PI = Math.PI;
  /* the mountains at home, three stops for the three things to see, and on to the first step */
  /* who I am: loose data that settles into one calm line, three ticks for the three things to see, and on to the first step */
  { const s = add(0).M(-90, 300).L(60, 300); for (let x = 78; x <= 620; x += 18){ const a = 64 * (1 - (x - 60) / 560) ** 1.6; s.L(x, 300 - a * (Math.sin(x * .071) * .6 + Math.sin(x * .193 + 1) * .4)); } s.L(1180, 300).C(1300, 300, 1320, 215, 1420, 215).C(1520, 215, 1540, 300, 1660, 300).L(1760, 300); }
  /* 1 · the question: one point that matters */
  add(X(0)).M(0, 300).L(150, 300).C(232, 300, 250, 120, 330, 120).C(410, 120, 428, 300, 510, 300).L(740, 300);
  /* 2 · the team: my line, with the others beside it */
  add(X(1)).M(0, 300).L(90, 300).C(220, 300, 200, PEOPLE[1], 350, PEOPLE[1]).C(500, PEOPLE[1], 480, 300, 610, 300).L(740, 300);
  /* 3 · the data: the line runs under the table while it puts itself in order */
  add(X(2)).M(0, 300).L(740, 300);
  /* 4 · adapting: the same line in three different frames */
  add(X(3)).M(0, 300).L(110, 300).L(110, 262).L(150, 262).L(150, 222).L(190, 222).L(190, 182).L(250, 182).L(250, 300).L(296, 300).C(340, 300, 345, 160, 370, 160).C(395, 160, 400, 300, 444, 300).L(486, 300).L(565, 150).L(634, 300).L(740, 300);
  /* 5 · a second look: a measured line with its margin of error */
  { const s = add(X(4)).M(0, 300).L(110, 300); for (let x = 120; x <= 620; x += 10) s.L(x, 300 - Math.sin((x - 110) / 510 * Math.PI) * (70 + Math.sin(x * .06) * 18)); s.L(740, 300); }
  /* 6 · the answer: the line becomes the top of a chart */
  add(X(5)).M(0, 300).L(90, 300).C(130, 300, 140, 250, 185, 250).C(230, 250, 235, 282, 275, 270).C(320, 255, 325, 185, 370, 185).C(415, 185, 420, 212, 455, 195).C(500, 170, 520, 90, 590, 80);
  TH.st = st.map(a => { const l = [0]; for (let i = 1; i < a.length; i++) l.push(l[i - 1] + Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1])); return {a, l, len: l[l.length - 1]}; });
  /* the middle of the bundle at any x: one height per two units, read from the shapes above */
  const D = 2, n = Math.ceil((TH.X0 + TH.N * TH.SW + 100) / D) + 1, a = new Float32Array(n).fill(300);
  TH.st.forEach(q => { for (let j = 1; j < q.a.length; j++){ const [xa, ya] = q.a[j - 1], [xb, yb] = q.a[j];
    if (xb === xa){ const k = Math.round((xb + 100) / D); if (k >= 0 && k < n) a[k] = yb; continue; }
    const lo = Math.ceil((Math.min(xa, xb) + 100) / D), hi = Math.floor((Math.max(xa, xb) + 100) / D);
    for (let k = Math.max(lo, 0); k <= Math.min(hi, n - 1); k++){ const x = k * D - 100; a[k] = ya + (yb - ya) * (x - xa) / (xb - xa); } } });
  TH.cy = a;
})();
const cyAt = x => { const a = TH.cy, k = (x + 100) / 2, i = Math.floor(k); if (i < 0) return a[0]; if (i >= a.length - 1) return a[a.length - 1]; return a[i] + (a[i + 1] - a[i]) * (k - i); };
/* how far each line of the bundle sits from its middle, step by step */
function thOff(i, x){
  const kk = flK(i), SP = FL.SP, X0 = TH.X0, SW = TH.SW;
  if (x < X0){ const tg = x < 60 ? 0 : Math.sin(Math.PI * clamp((x - 60) / 640, 0, 1)) ** 1.5 * 74; return kk * SP + flN(i, x) * tg; }
  const s = Math.floor((x - X0) / SW); if (s > 5) return 0; const lx = x - X0 - s * SW, u = lx / SW;
  if (s === 0) return kk * SP * (1 - Math.exp(-(((lx - 330) / 80) ** 2)));
  if (s === 1){ const w = lx < 90 || lx > 610 ? 0 : Math.sin(Math.PI * (lx - 90) / 520) ** 2, lane = i % 4, jj = Math.floor(i / 4); return kk * SP * (1 - w) + w * ((lane - 1.5) * 40 + (jj - 3.5) * 1.8); }
  if (s === 2){ const e = smooth(0, .1, u) * (1 - smooth(.35, .8, u)); return kk * SP * (1 + 1.5 * e) + flN(i, x * 1.6) * 46 * e; }
  if (s === 4){ const w = Math.sin(Math.PI * clamp((lx - 110) / 510, 0, 1)); return kk * SP * (1 + 1.25 * w); }
  if (s === 5) return kk * SP * (1 - smooth(.2, .78, u));
  return kk * SP;
}
function buildIntro(){
  const w = $('#thText'), see = [1, 2, 3].map(k => { const [a, b] = [['button type="button" data-th', 'button'], ['a href="#index"', 'a'], ['a href="#skills"', 'a']][k - 1]; return `<li><${a}><i>${k}</i><b>${esc(t('yo.v' + k))}</b><small>${esc(t('yo.v' + k + 'p').replace('{n}', D.length))}</small></${b}></li>`; }).join('');
  w.innerHTML = `<div class="th-in"><div><p class="kick"><span class="ul">${esc(t('yo.k'))}</span></p><h2>${esc(t('yo.t1'))} <em>${esc(t('yo.t2'))}</em></h2><p class="th-lead">${esc(t('yo.p'))}</p></div><div><p class="kick"><span class="ul">${esc(t('yo.v'))}</span></p><ol class="th-ver">${see}</ol></div></div>` +
    `<div class="th-t0"><p class="kick"><span class="ul">${esc(t('intro.k'))}</span></p><h2>${esc(t('th.t1'))} <em>${esc(t('th.t2'))}</em></h2><p>${esc(t('th.p'))}</p></div>` +
    [1, 2, 3, 4, 5, 6].map(thArticle).join('');
  $('#thNav').innerHTML = [1, 2, 3, 4, 5, 6].map(k => `<li><button type="button" data-k="${k}"><span>${esc(t('th.n' + k))}</span><i><s></s></i></button></li>`).join(''); threadFit();
}
function threadFit(){
  const pin = $('#thPin'), m = mobile(), H = pin.clientHeight, h = H - (m ? 60 : 68), u = TH.u = m ? Math.min(h / 640, innerWidth / 640) : h / 760; TH.off = m ? 60 + Math.max(0, (h - 360 * u - 330) * .3) : 68; pin.style.setProperty('--u', u); pin.style.setProperty('--off', TH.off + 'px');
  TH.w = TH.X0 + TH.N * TH.SW; $('#intro').style.height = Math.round(innerHeight + Math.max(TH.w * u - innerWidth * .5, 900) * (m ? .9 : .66)) + 'px'; $('#thText .th-in').style.left = 60 * u + 'px'; $('#thText .th-t0').style.left = TH.T * u + 'px';
  $$('#thText article').forEach((a, i) => { a.style.left = (TH.X0 + i * TH.SW + 60) * u + 'px'; a.style.marginTop = ''; });
  $('#thText .th-t0').style.marginTop = '';
}
const thStep = p => { const a = TH.A, tot = a + TH.N, x = p * tot; return x < a ? [0, x / a] : [Math.min(1 + Math.floor(x - a), TH.N), x - a >= TH.N ? 1 : (x - a) % 1]; };
function threadGo(k){ const s = $('#intro'), y = scrollY + s.getBoundingClientRect().top + (s.offsetHeight - innerHeight) * (TH.A + k - 1 + (mobile() ? .6 : .5)) / (TH.A + TH.N); lenis ? lenis.scrollTo(y, {duration: 1.3, force: true}) : window.scrollTo(0, y); }
$('#thNav').addEventListener('click', e => { const b = e.target.closest('button'); if (b) threadGo(+b.dataset.k); });
$('#thText').addEventListener('click', e => { if (e.target.closest('[data-th]')) threadGo(1); });
function threadFrame(time, dt){
  const s = $('#intro'), r = s.getBoundingClientRect(), H = innerHeight, W = innerWidth; if (r.bottom < -40 || r.top > H + 40 || mapOpen) return;
  const want = clamp(-r.top / Math.max(r.height - H, 1), 0, 1); TH.p += (want - TH.p) * (reduce ? 1 : 1 - Math.exp(-dt / 110)); const [k, f0] = thStep(TH.p), pre = reduce ? 1 : smooth(.1, .95, 1 - r.top / H), f = k ? clamp(f0 / .9, 0, 1) : 150 / TH.st[0].len + (1 - 150 / TH.st[0].len) * f0, u = TH.u, mob = mobile(), off = TH.off;
  const at = k === 0 ? f * TH.X0 : TH.X0 + (k - 1 + f) * TH.SW, mid = i => (i ? TH.X0 + (i - .5) * TH.SW : 1430) * u - W / 2, hello = 345 * u - W / 2, cam = TH.cam = mob ? (k ? mid(k - 1) + (mid(k) - mid(k - 1)) * smooth(0, .22, f) : hello + (mid(0) - hello) * smooth(.56, .74, f)) : thCam(k, f, u, W);
  $('#thText').style.transform = mob ? 'none' : `translate3d(${(-cam).toFixed(1)}px,${(-(TH.camY || 0)).toFixed(1)}px,0)`; const t0 = $('#thText .th-t0'); t0.classList.toggle('on', k > 0 || f > .62); t0.classList.toggle('off', mob && (k > 0 || f < .65)); $('#thText .th-in').classList.toggle('off', mob && (k > 0 || f >= .65));
  $$('#thText article').forEach((a, i) => a.classList.toggle('on', i + 1 < k || i + 1 === k && f > .06)); $$('#thText article').forEach((a, i) => a.classList.toggle('off', mob && i + 1 !== k));
  $('#thNav').classList.toggle('off', mob && !k); $$('#thNav button').forEach((b, i) => { b.classList.toggle('on', i + 1 === k); b.querySelector('s').style.transform = `scaleX(${i + 1 < k ? 1 : i + 1 === k ? f.toFixed(3) : 0})`; });
  const cv = $('#thCv'), d = Math.min(devicePixelRatio || 1, 2), h = cv.clientHeight; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(h * d)){ cv.width = Math.round(W * d); cv.height = Math.round(h * d); }
  const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, h); g.setTransform(d * u, 0, 0, d * u, -cam * d, off * d); g.lineJoin = g.lineCap = 'round';
  const x0 = cam / u - 60, x1 = (cam + W) / u + 60, fk = i => k > i ? 1 : k === i ? f : 0, INK = '#23252b', ACC = '#3f56c7', MUTE = '#8d9099', TERR = '#b4694f', hp = 1 / u, N = FL.N, B = FL.B, SP = FL.SP;
  const on = i => { const X = TH.X0 + (i - 1) * TH.SW; return fk(i) > 0 && X < x1 && X + TH.SW > x0 ? X : null; }, dot = (x, y, R, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(R, 0), 0, 6.283); g.fill(); }, st = (c, w) => { g.strokeStyle = c; g.lineWidth = w; };
  const txt = (s, x, y, al = 'center', sz = 13) => { g.font = `500 ${sz * hp}px "Inter Tight", sans-serif`; g.textAlign = al; g.fillStyle = MUTE; g.fillText(s, x, y); }, ring = (x, y, R, c) => { st(c, 1.2 * hp); g.beginPath(); g.arc(x, y, R, 0, 6.283); g.stroke(); };
  const dash = (pts, c, a = 1) => { g.globalAlpha = a; st(c, hp); g.setLineDash([3 * hp, 5 * hp]); g.beginPath(); pts.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; };
  let X;
  /* 1 · the question: every line goes through one point, marked with its guides */
  if ((X = on(1)) != null){ const z = smooth(.5, .7, fk(1)); if (z > 0){ dash([[X + 130, 120], [X + 330, 120], [X + 330, 340]], INK, .4 * z); g.globalAlpha = z; ring(X + 330, 120, 8 * hp, ACC); txt('?', X + 330, 100, 'center', 15); g.globalAlpha = 1; } }
  /* 4 · adapting: three small frames, each with its own scale */
  if ((X = on(4)) != null){ const v = fk(4); [[86, 274, 'th.m1'], [280, 462, 'th.m2'], [468, 652, 'th.m3']].forEach(([a, b, key], i) => { const z = smooth(.02 + i * .24, .14 + i * .24, v); if (!z) return; g.globalAlpha = .28 * z; st(INK, hp); g.strokeRect(X + a, 100, b - a, 245); for (let q = 1; q < 6; q++){ g.beginPath(); g.moveTo(X + a + (b - a) * q / 6, 345); g.lineTo(X + a + (b - a) * q / 6, 338); g.stroke(); } g.globalAlpha = z; txt(t(key), X + (a + b) / 2, 368); g.globalAlpha = 1; }); }
  /* 5 · a second look: the bundle opens into its margin of error */
  if ((X = on(5)) != null){ const z = smooth(.25, .5, fk(5)); if (z > 0){ g.globalAlpha = z; txt(t('th.m4') + ' × 2', X + 365, 105); g.globalAlpha = 1; } }
  /* 6 · the answer: bars on a clean axis under the line */
  if ((X = on(6)) != null){ const v = fk(6); [[130, 30], [200, 46], [270, 36], [340, 100], [410, 104], [480, 130], [550, 196]].forEach(([x, hh], i) => { const z = smooth(.16 + i * .1, .34 + i * .1, v); if (!z) return; const top = 352 - (hh + 40) * z; g.fillStyle = '#23252b10'; g.fillRect(X + x - 18, top, 36, 352 - top); g.globalAlpha = .38; st(INK, hp); g.strokeRect(X + x - 18, top, 36, 352 - top); g.globalAlpha = 1; });
    g.globalAlpha = .6; st(INK, hp); g.beginPath(); g.moveTo(X + 90, 352); g.lineTo(X + 90 + 520 * smooth(.05, .5, v), 352); g.stroke(); g.globalAlpha = 1;
    const z = smooth(.9, 1, v); if (z > 0){ dash([[X + 590, 80], [X + 640, 80]], INK, .45 * z); g.globalAlpha = z; ring(X + 590, 80, 9 * hp, ACC); txt(t('th.n6'), X + 650, 84, 'left', 14); g.globalAlpha = 1; } }
  /* until the part is in place, the bundle is drawn by the cover (seamFrame) */
  if (r.top > .5) return;
  /* the bundle: fine lines from the top of the part, round the corner and on to where you are */
  const xe = Math.min(at, TH.X0 + 5 * TH.SW + 590), xs = Math.max(x0, 60), yOf = (i, x) => cyAt(x) + thOff(i, x), lead = i => { const o = flK(i) * SP; g.moveTo(-4000, 300 + o); g.lineTo(60, 300 + o); };
  const one = i => { if (xs <= 60) lead(i); else g.moveTo(xs, yOf(i, xs)); for (let x = xs; ; x += 5){ if (x > xe) x = xe; g.lineTo(x, yOf(i, x)); if (x >= xe) break; } };
  if (xe > xs || xs <= 60){
    st(rgba(INK, .2), hp); g.beginPath(); for (let i = 0; i < N; i++) if (i !== B) one(i); g.stroke();
    st(ACC, 1.7 * hp); g.beginPath(); one(B); g.stroke();
    /* records travel along every line; in the data step the bad ones fall out */
    const Lr = xe - 60, ds = TH.X0 + 2 * TH.SW; if (Lr > 60){ for (let i = 0; i < N; i++) for (let jj = 0; jj < 2; jj++){ const tt = FL.t[i], s = (time * tt.v * 75 + (jj ? tt.o2 : tt.o) * Lr) % Lr, xr = 60 + s; if (xr < x0 || xr > x1) continue;
        let y = yOf(i, xr), al = (i === B ? 1 : .55) * smooth(0, 30, s) * (1 - smooth(Lr - 30, Lr, s)), col = i === B ? ACC : INK;
        if (tt.bad && i !== B && xr > ds + 200 && xr < ds + TH.SW){ const z = (xr - ds - 200) / 300; y += z * z * 150; al *= 1 - smooth(.6, 1, z); col = TERR; }
        g.globalAlpha = al; dot(xr, y, (i === B ? 2.4 : 1.7) * hp, col); } g.globalAlpha = 1; }
    /* the front of the bundle: a thin cursor across it */
    if (!(k === 6 && f > .97)){ const ya = Math.min(yOf(0, xe), yOf(N - 1, xe)) - 10, yb = Math.max(yOf(0, xe), yOf(N - 1, xe)) + 10; g.globalAlpha = .4; st(INK, hp); g.beginPath(); g.moveTo(xe, ya); g.lineTo(xe, yb); g.stroke(); g.globalAlpha = 1; }
  }
  /* the three things to see: a tick and a number above the bundle */
  if (x0 < 1200) [735, 890, 1045].forEach((x, i) => { const z = k === 0 ? smooth(x - 30, x + 20, xe) : 1; if (!z) return; g.globalAlpha = z; st(INK, 1.1 * hp); g.beginPath(); g.moveTo(x, 252); g.lineTo(x, 348); g.stroke(); txt(pad(i + 1), x, 240, 'center', 12); g.globalAlpha = 1; });
}

/* ============ the line outside its part ============
   On the cover it comes in from the right and goes round the key word. As you go down the loop comes undone and the
   line slides to where "how I work" starts, so that part just carries it on. At the end of that part it leaves the
   chart and winds itself round the planet of projects like a ball of thread, and then the planet appears. */
const SEAM = {c: null, x: null, t0: null, first: null, on: false};
const hexMix = (a, b, k) => { const p = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * clamp(k, 0, 1)))})`; };
/* where the line of "how I work" starts and ends on the screen, when that part is in place */
function threadEnds(){ const W = innerWidth, u = TH.u, mob = mobile(), c0 = mob ? 345 * u - W / 2 : 0, c1 = mob ? (TH.X0 + 5.5 * TH.SW) * u - W / 2 : clamp(TH.w * u - W * .6, 0, Math.max(0, TH.w * u - W * .72));
  return {l: 40 * u - c0, a: [60 * u - c0, TH.off + 300 * u], b: [(TH.X0 + 5 * TH.SW + 590) * u - c1, TH.off + 80 * u]}; }
/* a line given by its points, cut into n pieces of the same length */
function resample(pts, n){ const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const o = [], T = L[L.length - 1] || 1; let k = 1; for (let i = 0; i < n; i++){ const w = T * i / (n - 1); while (k < L.length - 1 && L[k] < w) k++; const f = clamp((w - L[k - 1]) / ((L[k] - L[k - 1]) || 1), 0, 1); o.push([pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f]); } return o; }
const bezTo = (pts, P0, P1, P2, P3, n) => { for (let i = pts.length ? 1 : 0; i <= n; i++){ const t = i / n, s = 1 - t; pts.push([0, 1].map(k => s * s * s * P0[k] + 3 * s * s * t * P1[k] + 3 * s * t * t * P2[k] + t * t * t * P3[k])); } };
function seamFrame(time){
  if (!SEAM.c){ const c = SEAM.c = document.createElement('canvas'); c.id = 'seam'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); SEAM.x = c.getContext('2d'); }
  if (SEAM.first == null) SEAM.first = time; if (SEAM.t0 == null && time - SEAM.first > 3) SEAM.t0 = time;
  const c = SEAM.c, x = SEAM.x, W = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, 2), u = TH.u;
  if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)){ c.width = Math.round(W * d); c.height = Math.round(H * d); SEAM.on = true; }
  x.setTransform(d, 0, 0, d, 0, 0); if (SEAM.on){ x.clearRect(0, 0, W, H); SEAM.on = false; }
  if (mapOpen || document.documentElement.matches('.talking, .casing, .travel') || !TH.off) return;
  if (FM.on) return;
  const it = $('#intro').getBoundingClientRect(), ix = $('#index').getBoundingClientRect(), E = threadEnds(), YEL = '#3f56c7';
  const head = (p, r, inner, col, a) => { if (r <= .5 || a <= 0) return; x.globalAlpha = a; x.fillStyle = col; x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fill(); x.globalAlpha = 1; };
  x.lineCap = x.lineJoin = 'round';
  /* 1 · the cover: the bundle comes in loose from the right, under the title, with records running along it.
     As you go down it goes on to the left edge and down to where "how I work" picks it up, settling as it goes. */
  const lns = $$('#heroTitle .ln');
  if (it.top > .5 && it.top < H * 2 && lns.length && SLIDE.on){
    const mob = mobile(), p1 = SLIDE.p[1] || 0;
    if (!SLIDE.c1 || p1 === 0){
      const tb = lns[lns.length - 1].getBoundingClientRect().bottom, tbk = $('#tblock').getBoundingClientRect(), lim = (tbk.top || H) - (mob ? 40 : 60);
      const yb = Math.max(tb + 30, Math.min(tb + (mob ? 46 : 64), lim)), F = mob ? [W * .7, Math.min(yb + (lim - yb) * .55, H * .86)] : [W * .8, H * .44], pts = [];
      /* out of a line of the grid: straight and tight first, then loose */
      pts.push([-40, yb]); for (let i = 1; i <= 60; i++){ const t = i / 60; pts.push([-40 + (W * (mob ? .3 : .6) + 40) * t, yb + Math.sin(t * Math.PI * 2) * (mob ? 5 : 9) * smooth(.2, .6, t)]); }
      const xs = W * (mob ? .3 : .6);
      if (mob) bezTo(pts, [xs, yb], [xs + W * .2, yb], [F[0] - W * .14, F[1]], F, 30); else bezTo(pts, [xs, yb], [W * .76, yb], [F[0], yb - H * .12], F, 30);
      bezTo(pts, F, mob ? [F[0] + W * .1, F[1]] : [F[0], F[1] - H * .16], mob ? [W * .95, F[1] - 30] : [F[0] + W * .08, H * .12], mob ? [W + 60, F[1] - 50] : [W + 60, H * .1], 24);
      const P = flPath(resample(pts, 280)); let zF = 0; for (let i = 0; i < P.pts.length; i++) if (Math.hypot(P.pts[i][0] - F[0], P.pts[i][1] - F[1]) < Math.hypot(P.pts[zF][0] - F[0], P.pts[zF][1] - F[1])) zF = i;
      SLIDE.c1 = {F, pts: P.pts, zF: P.L[zF] / P.len, W, H};
    }
    const C1 = SLIDE.c1, F = C1.F, sc = 1 + 2.2 * p1 * p1;
    /* the camera going into the lines: everything grows round the point where they open */
    const P = flPath(sc === 1 ? C1.pts : C1.pts.map(q => [F[0] + (q[0] - F[0]) * sc, F[1] + (q[1] - F[1]) * sc]));
    const g = reduce ? 1 : SEAM.t0 == null ? 0 : clamp((time - SEAM.t0) / 2.2, 0, 1), gg = 1 - Math.pow(1 - g, 3), want = P.len * gg;
    if (g > 0 && p1 < 1){ flDraw(x, P, want, (i, s2) => { const z = s2 / P.len, open = smooth(.08, C1.zF, z);
        return sc * (flK(i) * FL.SP * u * (1 + (mob ? 1.2 : 2) * open) + flN(i, s2 / Math.max(u, .4)) * (mob ? 10 : 22) * open); }, time, {speed: 80, cursor: false, a: 1 - smooth(.45, .85, p1)}); SEAM.on = true; }
  }
  /* 2 · from the end of "how I work": the line winds round the planet, then the planet takes its place */
  if (ix.top < H && ix.top > -H * .3 && GL.c && !mapOpen && GL.cam.r > 4){
    const t2 = clamp((H - ix.top) / (H * .7), 0, 1), al = 1 - clamp((H * .12 - ix.top) / (H * .3), 0, 1);
    if (t2 > 0 && al > 0){
      const cv = $('#thCv').getBoundingClientRect(), S = [E.b[0], cv.top + E.b[1]], R = 1.04, TURNS = 6, M = 260, sp = [];
      for (let i = 0; i <= M; i++){ const s = i / M, f = Math.PI * (.04 + .92 * s), lo = TURNS * Math.PI * 2 * s; sp.push(globeProject([Math.sin(f) * Math.cos(lo) * R, -Math.cos(f) * R, Math.sin(f) * Math.sin(lo) * R])); }
      const A = sp[0], lead = [], mob = mobile();
      /* on a phone the words fill the width: the line goes along the right edge until it is under them */
      { const d = Math.max(70, Math.abs(A[0] - S[0]) * .45); bezTo(lead, S, [S[0] + d, S[1]], [A[0] - d, A[1]], A, 40); }
      /* every line of the bundle opens out of the answer and goes round the planet a little apart from the next */
      const sph = (s, df) => { const f = Math.PI * (.04 + .92 * s) + df, lo = TURNS * Math.PI * 2 * s; return globeProject([Math.sin(f) * Math.cos(lo) * R, -Math.cos(f) * R, Math.sin(f) * Math.sin(lo) * R]); };
      const LP = flPath(resample(lead, 60)), wl = clamp(t2 / .3, 0, 1), m = Math.round(clamp((t2 - .3) / .7, 0, 1) * M), fr = new Path2D(), bk = new Path2D(), af = new Path2D(), ab = new Path2D();
      for (let i = 0; i < FL.N; i++){ const kk = flK(i), o = kk * FL.SP, df = kk * .02, acc = i === FL.B, F = acc ? af : fr, Bk = acc ? ab : bk; let prev = null;
        for (let k2 = 0; k2 < LP.pts.length; k2++){ if (LP.L[k2] > LP.len * wl) break; const oo = o * smooth(0, .6, LP.L[k2] / LP.len), p = [LP.pts[k2][0] + LP.nx[k2] * oo, LP.pts[k2][1] + LP.ny[k2] * oo]; prev ? F.lineTo(p[0], p[1]) : F.moveTo(p[0], p[1]); prev = p; }
        if (prev) for (let j2 = 0; j2 <= m; j2++){ const q = sph(j2 / M, df), P2 = q[2] < 0 ? Bk : F; P2.moveTo(prev[0], prev[1]); P2.lineTo(q[0], q[1]); prev = q; } }
      x.globalAlpha = al; x.lineWidth = 1; x.strokeStyle = rgba(FLC.ink, .06); x.stroke(bk); x.strokeStyle = rgba(FLC.ink, .22); x.stroke(fr);
      x.lineWidth = 1.6; x.strokeStyle = rgba(FLC.acc, .25); x.stroke(ab); x.strokeStyle = FLC.acc; x.stroke(af); x.globalAlpha = 1; SEAM.on = true;
    }
  }
}

/* ============ the flow: one bundle of fine lines of data that runs through the whole page ============
   It comes in loose on the cover, settles as it goes down, takes the shape of each step of "how I work",
   and at the end comes back to meet the button of "shall we talk?". Small records travel along every line. */
const FL = (() => { let sd = 11; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647, N = 30;
  return {N, B: 14, SP: 2.4, t: Array.from({length: N}, () => ({a: .006 + r() * .018, b: .017 + r() * .03, p: r() * 6.28, q: r() * 6.28, v: .55 + r() * .9, o: r(), o2: r(), bad: r() < .14}))}; })();
const flN = (i, s) => { const t = FL.t[i]; return Math.sin(s * t.a + t.p) * .62 + Math.sin(s * t.b + t.q) * .38; };
const flK = i => i - (FL.N - 1) / 2;
const FLC = {ink: '#23252b', acc: '#3f56c7', terr: '#b4694f'};
/* a line given by points: lengths and the side each point faces, to lay the bundle along it */
function flPath(pts){ const L = [0], nx = [], ny = [];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  for (let i = 0; i < pts.length; i++){ const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; nx.push(-dy / l); ny.push(dx / l); }
  return {pts, L, nx, ny, len: L[L.length - 1]}; }
/* draws the bundle along a path up to a length; off(i, s, k) says how far each line sits from the middle */
function flDraw(x, P, upTo, off, time, opt = {}){
  const N = FL.N, B = FL.B, pts = P.pts, L = P.L, n = pts.length, lw = opt.lw || 1, rec = opt.rec !== false;
  let last = 0; while (last < n - 1 && L[last + 1] <= upTo) last++;
  if (last < 1 && upTo <= 0) return;
  const at = (i, k) => { const o = off(i, L[k], k); return [pts[k][0] + P.nx[k] * o, pts[k][1] + P.ny[k] * o]; };
  const end = (i) => { if (last >= n - 1) return at(i, n - 1); const f = (upTo - L[last]) / ((L[last + 1] - L[last]) || 1), a = at(i, last), b = at(i, last + 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  x.lineCap = x.lineJoin = 'round';
  x.globalAlpha = opt.a == null ? 1 : opt.a; x.strokeStyle = rgba(FLC.ink, .2); x.lineWidth = lw; x.beginPath();
  for (let i = 0; i < N; i++){ if (i === B) continue; for (let k = 0; k <= last; k++){ const p = at(i, k); k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } const e = end(i); x.lineTo(e[0], e[1]); }
  x.stroke(); x.strokeStyle = FLC.acc; x.lineWidth = lw * 1.7; x.beginPath(); for (let k = 0; k <= last; k++){ const p = at(B, k); k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } { const e = end(B); x.lineTo(e[0], e[1]); } x.stroke();
  /* records: they run from the start towards the front of the bundle */
  if (rec && upTo > 40){ for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++){ const t = FL.t[i], s = ((time * t.v * (opt.speed || 90) + (j ? t.o2 : t.o) * upTo) % upTo + upTo) % upTo;
      let k = 0; while (k < last && L[k + 1] < s) k++; const f = (s - L[k]) / ((L[Math.min(k + 1, n - 1)] - L[k]) || 1), a = at(i, k), b = at(i, Math.min(k + 1, n - 1)), p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], fade = smooth(0, 30, s) * (1 - smooth(upTo - 30, upTo, s));
      x.globalAlpha = (opt.a == null ? 1 : opt.a) * fade * (i === B ? 1 : .55); x.fillStyle = i === B ? FLC.acc : FLC.ink; x.beginPath(); x.arc(p[0], p[1], (i === B ? 2.2 : 1.5) * (opt.dot || 1), 0, 7); x.fill(); } }
  x.globalAlpha = 1;
  /* the front of the bundle: a thin cursor across it */
  if (opt.cursor && last < n - 1){ const a = end(0), b = end(N - 1); x.strokeStyle = rgba(FLC.ink, .35); x.lineWidth = 1; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
}
/* ============ "shall we talk?": the bundle comes down one last time and goes into the round button ============ */
const CTF = {c: null, x: null};
function contactFrame(time){
  const sec = $('#contact'); if (!sec || FM.on) return;
  if (!CTF.c){ const c = CTF.c = document.createElement('canvas'); c.className = 'ct-flow'; c.setAttribute('aria-hidden', 'true'); sec.prepend(c); CTF.x = c.getContext('2d'); }
  const H = innerHeight, W = innerWidth, top = natTop(sec); if (top > H * 1.6 || top + sec.offsetHeight < 0 || mapOpen) return;
  const c = CTF.c, x = CTF.x, d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
  if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)){ c.width = Math.round(w * d); c.height = Math.round(h * d); }
  x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
  const go = $('#contact .ct-go').getBoundingClientRect(), cr = c.getBoundingClientRect(), z = cr.width / w || 1, bx = (go.left + go.width / 2 - cr.left) / z, by = (go.top + go.height / 2 - cr.top) / z, R = go.width / 2 / z, mob = W < 900; if (go.width < 4) return;
  const v = reduce ? 1 : SLIDE.on ? smooth(.6, 1, SLIDE.p[4] || 0) : smooth(H * .75, 0, top), spread = mob ? .8 : 2;
  const off = P => (i, s) => { const u = s / P.len, k = flK(i); return k * spread * (1 + 3 * (1 - smooth(0, .6, u))) * (1 - smooth(.72, 1, u)) + flN(i, s * 1.4) * (mob ? 10 : 26) * (1 - smooth(.15, .65, u)); };
  /* from the corners on the right, where the rim of the wheel went out, to the side of the button */
  const ends = mob ? [[w + 30, -30]] : [[w + 30, -30], [w + 30, h + 30]];
  ends.forEach(([sx, sy], j) => { const pts = []; bezTo(pts, [sx, sy], [sx - (sx - bx) * .2, sy + (by - sy) * .55], [bx + R * (mob ? 2.5 : 5), by], [bx + R * 1.08, by], 90);
    const P = flPath(pts); flDraw(x, P, P.len * v, off(P), time + j * 7, {speed: 70, cursor: false}); });
  sec.classList.toggle('flow-in', v > .98);
}

/* ============ the camera: how one part becomes the next ============
   the page still scrolls down, but between parts it is a camera that moves:
   1 · it dives into the bundle of lines on the cover and comes out in "how I work"
   2 · it follows the bundle as it curls into the planet
   3 · the planet becomes the dial, and the skills come in from the side
   4 · the wheel rolls, the camera follows it and goes into it, and inside is "shall we talk?" */
const SLIDE = {on: !reduce, seams: null, bg: '', p: [0, 0, 0, 0, 0], tx: [0, 0, 0, 0, 0], ty: [0, 0, 0, 0, 0], c1: null};
const natTop = el => el.offsetTop - scrollY;
function slideSet(el, t){
  const st = el.style, tr = t.tx || t.ty ? `${(t.tx || 0).toFixed(1)}px ${(t.ty || 0).toFixed(1)}px` : '', sc = t.s != null && Math.abs(t.s - 1) > 1e-4 ? t.s.toFixed(4) : '',
    op = t.o != null && t.o < .999 ? Math.max(0, t.o).toFixed(3) : '', og = sc ? t.org || '' : '', pe = t.o != null && t.o < .4 ? 'none' : '';
  if (st.translate !== tr) st.translate = tr; if (st.scale !== sc) st.scale = sc; if (st.opacity !== op) st.opacity = op; if (st.transformOrigin !== og) st.transformOrigin = og; if (st.pointerEvents !== pe) st.pointerEvents = pe;
}
const mixHex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
function slideFrame(){
  if (!SLIDE.on) return;
  if (!SLIDE.seams) SLIDE.seams = [['#top', '#heroCard'], ['#intro', '#thPin'], ['#index', '#index .wrap'], ['#skills', '#skills .dl-stage'], ['#contact', '#contact']]
    .map(([s, e]) => ({sec: $(s), el: $(e)}));
  const W = innerWidth, H = innerHeight, S = SLIDE.seams, T = S.map(() => ({})), LEN = [0, H, H, H, H * 1.6];
  let bg = null;
  for (let k = 1; k < S.length; k++){
    const top = natTop(S[k].sec), p = clamp((LEN[k] - top) / LEN[k], 0, 1); SLIDE.p[k] = p;
    if (p <= 0 || p >= 1) continue;
    const e = p * p * (3 - 2 * p), A = T[k - 1], B = T[k];
    /* the part that is leaving stays where it was; the one coming is held at the top */
    A.ty = Math.max(0, H - top); B.ty = -top;
    if (k === 3){
      /* the planet lets go of its lines, they gather into the wheel; the skills open from where the planet was, and their content waits */
      const c = GL.cam && GL.cam.r > 4 ? GL.cam : {x: W * .7, y: H * .55, r: Math.min(W, H) * .3}, R = c.r * 1.06 + Math.hypot(W, H) * smooth(.15, .85, p);
      A.hole = [c.x, c.y, R, 0]; B.hole = [c.x, c.y, R, 1];
    } else if (k === 1){
      /* a curtain of lines sweeps from right to left: the next part is behind it, and both drift a little the same way */
      A.tx = -e * W * .1; B.tx = (1 - e) * W * .1; A.cut = [e, -1]; B.cut = [e, 1]; SLIDE.ce = e;
    } else if (k === 2 && FM.on){
      /* from the answer to the planet there is no cut: the page simply goes on down, and the planet forms below */
      A.ty = 0; B.ty = 0;
    } else if (k === 2){
      /* the planet opens like an iris and the map of projects is inside it */
      const wr = S[2].el.getBoundingClientRect(), m = fmCamAt(W, H, Math.min(W, H)), cx = wr.left + m.dx, cy = m.y, R = m.r * 1.06 + Math.hypot(W, H) * smooth(.2, .95, p);
      A.hole = [cx, cy, R, 0]; B.hole = [cx, cy, R, 1];
    } else {
      /* the wheel comes to the middle and grows; "shall we talk?" is inside it */
      const Sm = Math.min(W, H), g = smooth(.35, .8, p), R = Sm * (W < 900 ? .3 : .25) + (Math.hypot(W, H) * .62 - Sm * .2) * g, Rc = p > .3 ? R - Sm * .05 : 0;
      /* the wheel turns to face you before it opens, so the opening is exactly its inner edge */
      SLIDE.irisR = R; SLIDE.irisG = g; SLIDE.irisT = 1 - smooth(.08, .3, p); A.hole = [W / 2, H / 2, Rc, 0]; B.hole = [W / 2, H / 2, Rc, 1];
    }
    const a = TONES[S[k - 1].sec.dataset.tone], b = TONES[S[k].sec.dataset.tone];
    if (a && b) bg = mixHex(a[0], b[0], e);
  }
  { const tn = $('#thNav'), g = FM.on && (SLIDE.p[2] || 0) > .02; if (tn.classList.contains('gone') !== g) tn.classList.toggle('gone', g); }
  /* the last step leaves upwards with the page, but fades before it can reach the bar at the top */
  if (FM.on){ const o = 1 - smooth(.0, .3, SLIDE.p[2] || 0), tt = $('#thText'), s = o > .999 ? '' : o.toFixed(3); if (tt.style.opacity !== s) tt.style.opacity = s; }
  { const sk = $('#skills'), w = (SLIDE.p[3] || 0) > 0 && SLIDE.p[3] < .995; if (sk.classList.contains('fm-wait') !== w) sk.classList.toggle('fm-wait', w); }
  S.forEach((s, i) => { SLIDE.tx[i] = T[i].tx || 0; SLIDE.ty[i] = T[i].ty || 0; slideSet(s.el, T[i]);
    let cp = ''; const q = T[i];
    if (q.cut || q.hole && q.hole[2] > .5){ const r = s.el.getBoundingClientRect();
      cp = q.cut ? fmPoly(q.cut[0], q.cut[1], r.left, r.top) : q.hole[3] ? `circle(${q.hole[2].toFixed(1)}px at ${(q.hole[0] - r.left).toFixed(1)}px ${(q.hole[1] - r.top).toFixed(1)}px)` : fmHole(q.hole[0] - r.left, q.hole[1] - r.top, q.hole[2]); }
    else if (q.hole) cp = q.hole[3] ? 'circle(0px at 50% 50%)' : '';
    if (s.el.style.clipPath !== cp) s.el.style.clipPath = cp; });
  /* the colour of the page goes from one to the other with the camera, never all at once */
  if (bg){ SLIDE.bg = bg; gsap.killTweensOf(document.documentElement); document.documentElement.style.setProperty('--bg', bg); }
  else if (SLIDE.bg){ SLIDE.bg = ''; setTone(tone, true); }
}

/* ============ the shape: one surface of fine lines behind the whole page ============
   It never breaks and never leaves. On the cover it is a sheet that waves under the title. In "how I work"
   it is a long ribbon that weaves above and below each idea, nearer or further away, and bends in its own
   way for each one. At the answer it wraps round into the planet. Between parts it is a curtain: the lines
   gather into a band that sweeps across, and the next part is behind it. The planet opens like an iris onto
   the map; the wheel opens onto "shall we talk?". The map, the card about me and the projects come in
   behind the same curtain, and the menu travels with it. */
const FM = {on: !reduce, c: null, x: null, N: 46, M: 160, roll: 0, ov: {name: null, p: 0}, last: 0, cw: 0, te: 0, cur: false};
const fmRX = (p, a) => [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)];
const fmRY = (p, a) => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)];
const fmNz = (u, v) => Math.sin(u * 23 + v * 9) * .5 + Math.sin(u * 41 - v * 17 + 2) * .3 + Math.sin(u * 7 + v * 31 + 4) * .2;
const fmIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
function fmTorus(R0, r, ph, ps, ax, ay){ const c = Math.cos(ps); return fmRX(fmRY([(R0 + r * c) * Math.cos(ph), (R0 + r * c) * Math.sin(ph), r * Math.sin(ps)], ay), ax); }
function fmBall(R, u, v, spin, tilt){ const lon = u * Math.PI * 2 + spin, lat = (v - .5) * Math.PI * .94; return fmRX([R * Math.cos(lat) * Math.cos(lon), R * Math.sin(lat), R * Math.cos(lat) * Math.sin(lon)], tilt); }
const fmMix = (A, B, k) => k <= 0 ? A : k >= 1 ? B : {c: [A.c[0] + (B.c[0] - A.c[0]) * k, A.c[1] + (B.c[1] - A.c[1]) * k], f: (u, v) => { const a = A.f(u, v), b = B.f(u, v); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }};
/* the edge of the curtain: e = 0 is just off the right side, e = 1 just off the left */
const fmEdge = (y, e, W, H) => W * (1.12 - 1.24 * e) + Math.sin(y / H * Math.PI * 1.3 + e * 2.5) * W * .045;
/* what is on one side of the curtain, in the element's own coordinates (side -1: left of it, 1: right of it) */
function fmPoly(e, side, ox, oy){ const W = innerWidth, H = innerHeight, pts = [];
  for (let i = 0; i <= 24; i++){ const y = -20 + (H + 40) * i / 24; pts.push(`${(fmEdge(y, e, W, H) - ox).toFixed(1)}px ${(y - oy).toFixed(1)}px`); }
  const X = (side < 0 ? -W * 2 : W * 3) - ox; return `polygon(${X.toFixed(0)}px ${(-H * 2 - oy).toFixed(0)}px, ${pts.join(', ')}, ${X.toFixed(0)}px ${(H * 3 - oy).toFixed(0)}px)`; }
/* the same curtain lying down: it rises (dir 1) or falls (dir -1) across the page */
const fmEdgeV = (x, e, W, H, dir) => (dir > 0 ? H * (1.12 - 1.24 * e) : H * (-.12 + 1.24 * e)) + Math.sin(x / W * Math.PI * 1.3 + e * 2.5) * H * .05;
function fmPolyV(e, dir, side, ox, oy){ const W = innerWidth, H = innerHeight, pts = [];
  for (let i = 0; i <= 24; i++){ const x = -20 + (W + 40) * i / 24; pts.push(`${(x - ox).toFixed(1)}px ${(fmEdgeV(x, e, W, H, dir) - oy).toFixed(1)}px`); }
  const Y = (side < 0 ? -H * 2 : H * 3) - oy; return `polygon(${(-W * 2 - ox).toFixed(0)}px ${Y.toFixed(0)}px, ${pts.join(', ')}, ${(W * 3 - ox).toFixed(0)}px ${Y.toFixed(0)}px)`; }
const fmHole = (cx, cy, R) => `path(evenodd, "M-99999 -99999H99999V99999H-99999Z M${(cx - R).toFixed(1)} ${cy.toFixed(1)}a${R.toFixed(1)} ${R.toFixed(1)} 0 1 0 ${(2 * R).toFixed(1)} 0a${R.toFixed(1)} ${R.toFixed(1)} 0 1 0 ${(-2 * R).toFixed(1)} 0Z")`;
/* what each idea of "how I work" does to the ribbon, and how near it comes to you there */
const FM_IDEAS = [
  ['#thText .th-in > div:first-child', 'twist', -.22],  /* who I am: one slow turn, close to you */
  ['#thText .th-in > div:last-child', 'three', .05],    /* what you'll see: three crests, one for each part */
  ['#thText .th-t0', 'open', .18],                      /* from the question to the answer: narrow, then wide */
  ['#thText article:nth-of-type(1)', 'pinch', -.12],    /* 01 the question: everything gathers into one point */
  ['#thText article:nth-of-type(2)', 'fan', .1],        /* 02 we share the work: it opens out and closes again */
  ['#thText article:nth-of-type(3)', 'order', .25],     /* 03 the data: tangled, then in order */
  ['#thText article:nth-of-type(4)', 'swing', -.25],    /* 04 I adapt: it swings round a bend towards you */
  ['#thText article:nth-of-type(5)', 'damp', 0],        /* 05 I try to prove myself wrong: it shakes and settles */
  ['#thText article:nth-of-type(6)', 'coil', 0]         /* 06 the answer: it wraps into the planet in the space beside */
];
const FMS = {
  sheet(t, W, H, S, mob){
    const card = $('#heroCard').getBoundingClientRect(), lns = $$('#heroTitle .ln'), tb = lns.length ? lns[lns.length - 1].getBoundingClientRect().bottom - card.top : H * .6, tk = $('#tblock').getBoundingClientRect(), tbk = (tk.top || H) - card.top;
    const yb = mob ? Math.min(tb + (tbk - tb) * .5, H * .78) : clamp(tb + 70, H * .74, tbk - 30), cy = H * .5;
    return {c: [W * .5, cy], f: (u, v) => { const x = (u - .5) * W * 1.3, rise = mob ? 0 : smooth(.68, 1, u) * (yb - H * .38), wv = Math.sin(u * 5.2 + v * 2.2 + t * .5) * H * .035 * (.4 + u);
      const y = yb - cy - rise + (v - .5) * H * (mob ? .1 : .13) * (1 + .6 * smooth(.6, 1, u)) + wv, z = Math.cos(u * 3.6 - v * 3 + t * .35) * S * .14 + (v - .5) * S * .42; return fmRX([x, y, z], -.4); }};
  },
  ribbon(t, W, H, S, mob){
    const st = typeof thStep === 'function' ? thStep(TH.p || 0) : [0, 0], cpos = st[0] ? st[0] + st[1] : st[1] * .999;
    const at = [.2, .5, .85, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5];
    const ideas = FM_IDEAS.map(([sel, kind, dz], i) => { const el = $(sel); if (!el) return null;
      if (mob) return {kind, l: W * .06, w: W * .88, a: clamp(1 - Math.abs(cpos - at[i]) * 1.4, 0, 1), cx: W * .5, ry: H * .2, rz: 0};
      const r = el.getBoundingClientRect(); if (!r.width) return null;
      /* the ribbon passes above words that sit low, and below words that sit high */
      const ry = H * .15;
      return {kind, l: r.left, w: Math.min(r.width, W * .9), a: 1, r, cx: r.left + Math.min(r.width, W * .9) / 2, ry, rz: dz * S}; }).filter(Boolean);
    /* the pages of this part: under each one the path runs low, between two it climbs and crosses over */
    const pans = mob ? [] : ['#thText .th-in', '#thText .th-t0', ...[1, 2, 3, 4, 5, 6].map(i => `#thText article:nth-of-type(${i})`)].map(s => $(s)).filter(Boolean).map(e => e.getBoundingClientRect()).filter(r => r.width);
    const x0 = -W * .1, xw = W * 1.2, coil = ideas.find(d => d.kind === 'coil');
    const C = null;
    return {c: [W * .5, H * .5], f: (u, v) => {
      const X = x0 + u * xw;
      /* where the ribbon is at this point: a smooth weave between the ideas around it */
      let sw = 0, sy = 0, sz = 0; for (const d of ideas){ const q = 1 / Math.pow((X - d.cx) * (X - d.cx) + W * W * .012, 2); sw += q; sy += q * d.ry; sz += q * d.rz; }
      let y0 = sw ? sy / sw : H * .3, z0 = sw ? sz / sw : 0;
      if (pans.length){ const u0 = TH.u || 1, pw = TH.pw || THP.PW, ps = ((X + (TH.cam || 0)) / u0 - 60 - pw / 2) / THP.GAP;
        /* the way: under each step it runs level, between two it goes down to the next one */
        y0 = H * .86 + thRoad(ps, .3, .7) * H - (TH.camY || 0) + $('#thPin').getBoundingClientRect().top; z0 = 0; }
      let w = S * .07, tw = X / W * Math.PI * 1.6 + t * .2, y = Math.sin(X / W * 4 + t * .3) * S * .018, z = 0;
      for (const d of ideas){ if (!d.a) continue; const s = (X - d.l) / d.w, g = .75 * d.a * smooth(-.25, .08, s) * (1 - smooth(.92, 1.25, s)); if (g < .001) continue; const sc = clamp(s, 0, 1);
        switch (d.kind){
          case 'twist': tw += g * Math.PI * sc; w *= 1 + .35 * g * Math.sin(sc * Math.PI); break;
          case 'three': y -= g * Math.pow(Math.abs(Math.sin(sc * Math.PI * 3)), 1.5) * S * .06; break;
          case 'open': w *= 1 + g * (sc * 1.5 - .55); break;
          case 'pinch': w *= 1 - .93 * g * Math.exp(-Math.pow((sc - .45) / .14, 2)); break;
          case 'fan': w *= 1 + 1.7 * g * Math.pow(Math.sin(sc * Math.PI), 2); tw -= g * .9 * Math.sin(sc * Math.PI); break;
          case 'order': y += g * fmNz(u * 3, v) * S * .07 * Math.pow(1 - sc, 1.6); z += g * fmNz(v * 2, u * 5) * S * .06 * Math.pow(1 - sc, 1.6); break;
          case 'swing': y += g * Math.sin(sc * Math.PI * 2) * S * .09; z -= g * (1 - Math.cos(sc * Math.PI * 2)) * S * .1; break;
          case 'damp': y += g * Math.sin(sc * Math.PI * 7) * Math.exp(-3.2 * sc) * S * .1 * smooth(0, .08, sc); break;
        } }
      let p = fmRX([X - W * .5, y0 - H * .5 + Math.cos(tw) * (v - .5) * w + y, z0 + Math.sin(tw) * (v - .5) * w * 1.4 + z], -.2);
      /* past the answer the ribbon goes down into the empty space and wraps round: these are the first parallels of the planet */
      if (C && X > C.xs){ const s = clamp((X - C.xs) / (x0 + xw - C.xs), 0, 1), k = smooth(0, .22, s), b = fmBall(C.R, s * 1.12 - .62, .5 + (v - .5) * smooth(0, .5, s), t * .16, .38);
        p = [p[0] + (C.x - W * .5 + b[0] - p[0]) * k, p[1] + (C.y - H * .5 + b[1] - p[1]) * k, p[2] + (b[2] - p[2]) * k]; }
      return p; }};
  },
  /* the band of the curtain: the lines stand up and sweep across with its edge */
  curtain(t, W, H, S, mob, e){
    return {c: [W * .5, H * .5], f: (u, v) => { const y = -H * .14 + u * H * 1.28, tw = u * Math.PI * 2.2 + t * .3, w = S * (mob ? .17 : .14) * (1 + .35 * Math.sin(u * Math.PI * 3 + t * .4));
      return [fmEdge(y, e, W, H) - W * .5 + Math.cos(tw) * (v - .5) * w * .9, y - H * .5, Math.sin(tw) * (v - .5) * w * 1.4]; }};
  },
  curtainV(t, W, H, S, mob, e, dir){
    return {c: [W * .5, H * .5], f: (u, v) => { const x = -W * .14 + u * W * 1.28, tw = u * Math.PI * 2.2 + t * .3, w = S * (mob ? .17 : .14) * (1 + .35 * Math.sin(u * Math.PI * 3 + t * .4));
      return [x - W * .5, fmEdgeV(x, e, W, H, dir) - H * .5 + Math.cos(tw) * (v - .5) * w * .9, Math.sin(tw) * (v - .5) * w * 1.4]; }};
  },
  sphere(t, W, H, S){
    /* the planet where it will settle; once it is there it follows the planet itself */
    const wr = $('#index .wrap').getBoundingClientRect(), live = (SLIDE.p[2] || 0) > .999 && GL.cam && GL.cam.r > 4;
    if (live) FM.cam = {dx: GL.cam.x - wr.left, y: GL.cam.y, r: GL.cam.r};
    const m = fmCamAt(W, H, S), c = live ? GL.cam : {x: wr.left + m.dx, y: wr.top + m.y, r: m.r};
    fmNear(c); return {c: [c.x, c.y], orb: c, f: (u, v) => fmGlobe(c.r * 1.04, c, u, v)};
  },
  dial(t, W, H, S, mob){
    /* the ring sits inside the names of the dial, never under them */
    const st = $('#skills').getBoundingClientRect(), d = !mob && dialAt(st.top), D = d && d.r > 20 ? d : {x: W * .5, y: H * 1.68, r: H * .66};
    return {c: [D.x, D.y], f: (u, v) => fmTorus(D.r * .955, Math.min(S * .024, D.r * .038), (u - .5) * Math.PI * 2 + t * .04 + FM.roll, v * Math.PI * 2, 0, .15)};
  },
  /* the wheel in the middle; as it grows it faces you, and "shall we talk?" is inside it */
  iris(t, W, H, S, mob){ const R = SLIDE.irisR || S * (mob ? .3 : .25), g = SLIDE.irisG || 0;
    return {c: [W * .5, H * .5], f: (u, v) => fmTorus(R, S * .05, u * Math.PI * 2 + t * .2 + FM.roll, v * Math.PI * 2 + t * .5, .3 * (1 - g) * (SLIDE.irisT ?? 1), .5 * (1 - g) * (SLIDE.irisT ?? 1))};
  },
  halo(t, W, H, S, mob){
    const go = $('#contact .ct-go').getBoundingClientRect(), r = Math.max(go.width / 2, 20);
    return {c: [go.left + go.width / 2, go.top + go.height / 2], f: (u, v) => fmTorus(r + (mob ? 7 : 16), mob ? 3.5 : 6, u * Math.PI * 2 + t * .35, v * Math.PI * 2 + t * .8, .25, .55)};
  },
  /* the map: the planet of lines is the planet of the map; at its end it closes into the ring of the dial */
  map(t, W, H, S){
    const c = GL.cam && GL.cam.r > 4 ? GL.cam : {x: W * .5, y: H * .5, r: S * .35}, ball = {c: [c.x, c.y], orb: GL.mode === 'ret' ? null : c, f: (u, v) => fmGlobe(c.r * 1.04, c, u, v)}; fmNear(c);
    if (GL.mode !== 'ret') return ball;
    return fmMix(ball, {c: [c.x, c.y], f: (u, v) => fmTorus(c.r * .955, Math.min(S * .024, c.r * .038), (u - .5) * Math.PI * 2 + t * .04, v * Math.PI * 2, 0, .15)}, smooth(0, .12, GL.k));
  },
  /* the card about me or a project: the lines lie down as a sheet under it */
  rest(t, W, H, S, mob){ return {c: [W - (mob ? 10 : 22), H * .5], f: (u, v) => { const y = (u - .5) * H * 1.2, tw = u * Math.PI * 3 + t * .25, w = mob ? 10 : 18; return [Math.cos(tw) * (v - .5) * w, y, Math.sin(tw) * (v - .5) * w * 1.4]; }}; }
};
const fmCamAt = (W, H, S) => FM.cam || (W < 900 ? {dx: W * .5, y: H * .74, r: S * .3} : {dx: W * .7, y: H * .55, r: S * .3});
/* the card about me or a project comes in behind the curtain, and leaves behind it again */
function fmCurtain(el, open, then){
  gsap.killTweensOf(el); const o = {q: 0}; FM.cur = true; FM.vd = 1;
  const set = () => { const e = fmIO(o.q), ee = open ? e : 1 - e, r = el.getBoundingClientRect(); FM.te = ee; FM.cw = smooth(0, .3, o.q) * (1 - smooth(.62, 1, o.q)); el.style.clipPath = fmPolyV(ee, 1, 1, r.left, r.top); };
  set(); gsap.to(o, {q: 1, duration: open ? 1.2 : 1, ease: 'none', onUpdate: set, onComplete: () => { el.style.clipPath = ''; FM.cur = false; FM.cw = 0; FM.vd = 0; then && then(); }});
}
/* the menu: the curtain sweeps over the page, the page is now where you asked, and it sweeps on to show it */
function fmTrip(sec, y){
  const num = $(`#nav [data-sec="${sec.id}"] sup`), to = y();
  fmSweep(`<b>${num ? num.textContent : ''}</b><span>${esc(t(sec.dataset.name || 's.top'))}</span>`, to >= scrollY ? 1 : -1, () => lenis ? lenis.scrollTo(y(), {immediate: true, force: true}) : window.scrollTo(0, y()));
}
/* the band of lines rises over the page if you go down it (falls if you go up), the page changes behind it, and it goes back to show it */
function fmSweep(html, dir, mid, done, first){
  busy = true; navHover = false; nav.classList.add('hide');
  const main = $('main'), root = document.documentElement, o = {q: 0}, side = dir > 0 ? -1 : 1; let jumped = false;
  let lab = $('.fm-trip'); if (!lab){ lab = document.createElement('div'); lab.className = 'fm-trip'; lab.setAttribute('aria-hidden', 'true'); document.body.appendChild(lab); }
  lab.innerHTML = html; root.classList.add('fm-tripping'); FM.cur = true; FM.vd = dir;
  const set = () => { const q = o.q, r = main.getBoundingClientRect();
    if (q < 1){ const e = fmIO(q) * .93, el = first || main, rr = first ? first.getBoundingClientRect() : r; FM.te = e; FM.cw = smooth(0, .45, q); el.style.clipPath = fmPolyV(e, dir, side, rr.left, rr.top); }
    else { if (!jumped){ jumped = true; if (first) first.style.clipPath = ''; mid && mid(); } const e = (1 - fmIO(q - 1)) * .93; FM.te = e; FM.cw = 1 - smooth(.55, 1, q - 1); main.style.clipPath = fmPolyV(e, dir, side, r.left, r.top); }
    const l = smooth(.55, .85, q) * (1 - smooth(1.15, 1.45, q)); lab.style.opacity = l.toFixed(3); lab.style.translate = `0 ${((1 - q) * 50 * dir).toFixed(1)}px`; };
  set(); gsap.to(o, {q: 2, duration: 2.1, ease: 'none', onUpdate: set, onComplete: () => { main.style.clipPath = ''; lab.style.opacity = '0'; FM.cw = 0; FM.cur = false; FM.vd = 0; busy = false; nav.classList.remove('hide'); root.classList.remove('fm-tripping'); done && done(); }});
}
function formaFrame(time){
  if (!FM.on) return;
  if (!FM.c){ const c = FM.c = document.createElement('canvas'); c.className = 'forma'; c.setAttribute('aria-hidden', 'true'); document.body.prepend(c); FM.x = c.getContext('2d'); }
  const c = FM.c, x = FM.x, W = innerWidth, H = innerHeight, S = Math.min(W, H), d = Math.min(devicePixelRatio || 1, 2), mob = W < 900, sy = scrollY, t = time, root = document.documentElement;
  const dt = clamp(t - (FM.last || t), 0, .1); FM.last = t;
  if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)){ c.width = Math.round(W * d); c.height = Math.round(H * d); }
  /* over the map or a card the shape changes for them, in time rather than with the scroll, and comes back when they close */
  const want = mapOpen ? 'map' : talkOpen || caseOpen ? 'rest' : null, O = FM.ov;
  if (want && want !== O.name && O.p < .02) O.name = want;
  O.p = clamp(O.p + (want && want === O.name ? dt / (want === 'map' ? .8 : 1.2) : -dt / 1), 0, 1); if (!O.p && !want) O.name = null;
  /* the map: first the lines make the planet, then its projects and skills come onto it */
  if (GL.c){ const v = O.name === 'map' ? smooth(.6, 1, O.p).toFixed(3) : want === 'map' ? '0' : ''; if (GL.c.style.opacity !== v) GL.c.style.opacity = v; }
  const zi = FM.cur && (talkOpen || caseOpen || O.name === 'rest') ? '151' : FM.cur ? '3' : O.name ? (O.name === 'map' ? '139' : '150') : '';
  if (c.style.zIndex !== zi) c.style.zIndex = zi;
  root.classList.toggle('bare', !!(talkOpen || caseOpen) && $('main').style.visibility === 'hidden');
  x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
  /* where each shape is on the way down */
  const it = $('#intro'), ix = $('#index'), sk = $('#skills'), ct = $('#contact');
  const y1 = it.offsetTop, y2 = it.offsetTop + it.offsetHeight - H, y3 = ix.offsetTop, y3b = ix.offsetTop + ix.offsetHeight - H, y4 = sk.offsetTop, y6 = ct.offsetTop, L4 = H * 1.6, y4s = y6 - L4;
  /* the wheel turns by how far it goes, like something that rolls */
  FM.roll = Math.max(0, sy - y4s) / (S * .25);
  const K = [[0, 'sheet'], [Math.max(0, y1 - H), 'sheet'], [y1 - H * .72, 'curtain'], [y1 - H * .28, 'curtain'], [y1, 'ribbon'], [y2, 'ribbon'], [y3, 'sphere'], [y3b, 'sphere'],
    [y4 - H * .12, 'dial'], [y4, 'dial'], [y4s, 'dial'], [y4s + L4 * .35, 'iris'], [y4s + L4 * .8, 'iris'], [y6, 'halo']];
  let k = 0; while (k < K.length - 2 && sy >= K[k + 1][0]) k++;
  const f = clamp((sy - K[k][0]) / Math.max(K[k + 1][0] - K[k][0], 1), 0, 1), se = SLIDE.ce || 0;
  const A = FMS[K[k][1]](t, W, H, S, mob, se), B = K[k][1] === K[k + 1][1] ? A : FMS[K[k + 1][1]](t, W, H, S, mob, se);
  const ovK = O.name ? fmIO(O.p) : 0, OV = ovK ? FMS[O.name](t, W, H, S, mob) : null, dim = (1 - ovK * (O.name === 'rest' ? .45 : 0)) * (K[k][1] === 'ribbon' && K[k + 1][1] === 'ribbon' ? .7 : 1);
  const CV = FM.cw > .001 ? (FM.vd ? FMS.curtainV(t, W, H, S, mob, FM.te, FM.vd) : FMS.curtain(t, W, H, S, mob, FM.te)) : null;
  const N = FM.N, M = mob ? 120 : FM.M, F = S * 1.7, NB = 14, bk = Array.from({length: NB}, () => []);
  /* the lines follow your hand: the whole shape leans a little towards the pointer, and the lines near it move aside */
  /* (only the free shapes lean: the planet, the wheel and the ring stay true to what they hold) */
  const fr = ['sheet', 'ribbon', 'curtain'], lean = fr.includes(K[k][1]) && fr.includes(K[k + 1][1]) && !ovK ? 1 : 0; FM.lk = (FM.lk || 0) + (lean - (FM.lk || 0)) * .08;
  const hand = !mob && FM.px > -1e3; FM.ax = (FM.ax || 0) + ((hand ? (FM.py / H - .5) * -.22 : 0) - (FM.ax || 0)) * .05; FM.ay = (FM.ay || 0) + ((hand ? (FM.px / W - .5) * .3 : 0) - (FM.ay || 0)) * .05;
  const mv = Math.hypot(FM.px - (FM.lpx ?? FM.px), FM.py - (FM.lpy ?? FM.py)); FM.lpx = FM.px; FM.lpy = FM.py; FM.pa = clamp((FM.pa || 0) * .94 + mv * .02, 0, 1);
  const cA = Math.cos(FM.ax * FM.lk), sA = Math.sin(FM.ax * FM.lk), cB = Math.cos(FM.ay * FM.lk), sB = Math.sin(FM.ay * FM.lk), PR = Math.min(W, H) * .17, PU = Math.min(W, H) * .035 * (.35 + .65 * FM.pa);
  for (let i = 0; i < N; i++){
    const v = i / (N - 1), ti = A === B ? 0 : smooth(v * .25, .75 + v * .25, f), oi = ovK ? smooth(v * .2, .8 + v * .2, ovK) : 0, ci = CV ? smooth(v * .15, .85 + v * .15, FM.cw) : 0; let prev = null;
    let cx = A.c[0] + (B.c[0] - A.c[0]) * ti, cy = A.c[1] + (B.c[1] - A.c[1]) * ti;
    if (oi){ cx += (OV.c[0] - cx) * oi; cy += (OV.c[1] - cy) * oi; } if (ci){ cx += (CV.c[0] - cx) * ci; cy += (CV.c[1] - cy) * ci; }
    for (let j = 0; j < M; j++){
      const u = j / (M - 1), a = A.f(u, v), b = A === B ? a : B.f(u, v);
      let px = a[0] + (b[0] - a[0]) * ti, py = a[1] + (b[1] - a[1]) * ti, pz = a[2] + (b[2] - a[2]) * ti;
      if (oi){ const o = OV.f(u, v); px += (o[0] - px) * oi; py += (o[1] - py) * oi; pz += (o[2] - pz) * oi; }
      if (ci){ const o = CV.f(u, v); px += (o[0] - px) * ci; py += (o[1] - py) * ci; pz += (o[2] - pz) * ci; }
      { const x1 = px * cB + pz * sB, z1 = -px * sB + pz * cB, y1 = py * cA - z1 * sA; pz = py * sA + z1 * cA; px = x1; py = y1; }
      const s = F / (F + Math.max(pz, -F * .7)); let qx = cx + px * s, qy = cy + py * s;
      if (hand){ const dx = qx - FM.px, dy = qy - FM.py, d = Math.hypot(dx, dy); if (d < PR && d > .1){ const k = (1 - d / PR) ** 2 * PU; qx += dx / d * k; qy += dy / d * k; } }
      if (prev){ const zz = (prev[2] + pz) / 2, n = clamp(Math.floor((zz / (S * .32) + 1) * NB / 2), 0, NB - 1); bk[n].push(prev[0], prev[1], qx, qy); }
      prev = [qx, qy, pz];
    }
  }
  /* near lines are darker and a little thicker, far ones fade into the paper: many small steps, so no bands show */
  for (let n = 0; n < NB; n++){ const L = bk[n]; if (!L.length) continue; const q = 1 - n / (NB - 1);
    x.strokeStyle = `rgba(35,37,43,${((.06 + .36 * q * q) * dim).toFixed(3)})`; x.lineWidth = .55 + .6 * q; x.beginPath(); for (let m = 0; m < L.length; m += 4){ x.moveTo(L[m], L[m + 1]); x.lineTo(L[m + 2], L[m + 3]); } x.stroke(); }
  let ow = 0, ob = null; const take = (sh, w) => { if (sh && sh.orb && w > ow){ ow = w; ob = sh.orb; } };
  take(A, A === B ? 1 : 1 - f); if (A !== B) take(B, f); if (OV) take(OV, ovK); if (ovK && !(OV && OV.orb)) ow *= 1 - ovK; ow *= 1 - (FM.cw || 0);
  ct.classList.toggle('flow-in', sy > y6 - H * .12);
}
/* the planet's own ring: a band of fine lines tilted round it, passing behind and in front */
function fmOrbit(x, o, a, t, S, F){
  const R = o.r * 1.42, n = 12, M = 150, fr = [], bk = [];
  for (let i = 0; i < n; i++){ const v = i / (n - 1); let prev = null;
    for (let j = 0; j < M; j++){ const ph = j / (M - 1) * Math.PI * 2 + t * .06, rr = R + (v - .5) * o.r * .16, p = fmRX(fmRY([Math.cos(ph) * rr, Math.sin(ph) * rr * .02, Math.sin(ph) * rr], .35), .32), s = F / (F + p[2]), q = [o.x + p[0] * s, o.y + p[1] * s, p[2]];
      if (prev){ const hid = (prev[2] + q[2]) / 2 > 0 && Math.hypot((prev[0] + q[0]) / 2 - o.x, (prev[1] + q[1]) / 2 - o.y) < o.r * 1.04; (hid ? bk : fr).push(prev[0], prev[1], q[0], q[1]); }
      prev = q; } }
  [[fr, .3], [bk, .06]].forEach(([L, al]) => { x.strokeStyle = `rgba(35,37,43,${(al * a).toFixed(3)})`; x.lineWidth = .7; x.beginPath(); for (let m = 0; m < L.length; m += 4){ x.moveTo(L[m], L[m + 1]); x.lineTo(L[m + 2], L[m + 3]); } x.stroke(); });
}
/* back from the map: first the wheel settles, then the skills come in round it */
function fmLand(){ const s = $('#skills'); s.classList.remove('fm-landed'); s.classList.add('fm-land'); setTimeout(() => { s.classList.add('fm-landed'); s.classList.remove('fm-land'); }, 650); setTimeout(() => s.classList.remove('fm-landed'), 2200); }
/* the card about me: the sheet of facts can be used straight away, it no longer turns */
new MutationObserver(() => { const b = $('#psBack'); if (b && FM.on) b.inert = false; }).observe(document.documentElement, {attributes: true, attributeFilter: ['class']});

/* ============ what I use, and where ============
   Each skill is a line of three fine strands across the projects you choose. Where I used it in a project
   (the projects each skill lists) the line bends in full; where a project still on the way is planned with
   one of the skill's own tools, it bends dashed. On the right, its tools and where else I used it.
   Only real data: the skills' own lists of projects and tools, and the projects' own tools. */
const UW = {sel: null};
function buildUses(){
  const sec = $('#work'); if (!sec) return;
  let w = sec.querySelector('.uw');
  if (!w){ w = document.createElement('div'); w.className = 'uw'; sec.appendChild(w); sec.classList.add('uses'); }
  const all = P.filter(p => p.status !== 'free'), tx = o => o[lang] || o.es || o.en;
  const tl = d => d.tools.split('·').map(s => s.trim().toLowerCase()).filter(s => s && s !== 'python');
  const used = (d, p) => d.proj.includes(p.id), plan = (d, p) => !used(d, p) && p.status === 'next' && p.tags.some(x => tl(d).includes(x.toLowerCase()));
  /* to start with: on a phone only the projects where something was used, elsewhere all of them */
  if (!UW.sel) UW.sel = new Set(all.filter(p => innerWidth >= 900 || D.some(d => used(d, p))).map(p => p.id));
  const cols = all.filter(p => UW.sel.has(p.id)), n = cols.length, X = c => n < 2 ? 500 : 70 + c * 860 / (n - 1);
  const track = d => { let out = '';
    cols.forEach((p, c) => { out += `<line class="uw-g" x1="${X(c)}" y1="0" x2="${X(c)}" y2="64"/>`; });
    for (const dash of [0, 1]){ if (dash && !cols.some(p => plan(d, p))) continue;
      for (let k = 0; k < (dash ? 1 : 3); k++){ const b = 36 + (k - 1) * 3.2, pts = [];
        for (let x = 0; x <= 1000; x += 6){ let y = b + Math.sin(x / 95 + k * 1.7) * 1.1;
          cols.forEach((p, c) => { if (dash ? plan(d, p) : used(d, p)) y -= (25 - k * 4) * Math.exp(-Math.pow((x - X(c) - (k - 1) * 6) / Math.min(44, 300 / n), 2)); });
          pts.push(`${x} ${y.toFixed(1)}`); }
        out += `<path class="${dash ? 'uw-plan' : ''}" pathLength="1" d="M${pts.join('L')}"/>`; } }
    return `<svg viewBox="0 0 1000 64" preserveAspectRatio="none" aria-hidden="true">${out}</svg>`; };
  const pick = `<div class="uw-pick" role="group" aria-label="${esc(t('uw.pick'))}"><span>${esc(t('uw.pick'))}</span>${all.map(p => `<button type="button" class="uw-chip${UW.sel.has(p.id) ? ' on' : ''}" data-pick="${p.id}" aria-pressed="${UW.sel.has(p.id)}">${esc(pt(p).short || pt(p).title)}</button>`).join('')}
    <button type="button" class="uw-all" data-pick="*">${esc(t(UW.sel.size === all.length ? 'uw.few' : 'uw.all'))}</button><p class="uw-key"><i></i>${esc(t('uw.used'))}<i class="d"></i>${esc(t('uw.planned'))}</p></div>`;
  const head = `<div class="uw-row uw-head"><span></span><div class="uw-track">${cols.map((p, c) => `<button type="button" class="uw-col" data-open="${p.id}" data-c="${p.id}" style="left:${X(c) / 10}%"><b>${esc(pt(p).short || pt(p).title)}</b><small>${esc(status(p))}${yr(p)}</small></button>`).join('')}</div><span class="uw-nh">${esc(t('uw.else'))}</span></div>`;
  const rows = D.map((d, i) => { const o = tx(d), on = cols.filter(p => used(d, p) || plan(d, p)).map(p => p.id);
    return `<div class="uw-row" data-p="${on.join(' ')}" style="--i:${i}"><p class="uw-l"><i>${pad(i + 1)}</i>${esc(o.t)}</p><div class="uw-track">${track(d)}</div>
      <p class="uw-n"><span>${esc(d.tools)}</span>${d.cls.map(c => `<em>${esc(tx(c))}</em>`).join('')}</p></div>`; }).join('');
  w.innerHTML = pick + `<div class="uw-grid${n > 6 ? ' many' : ''}">` + head + rows + `</div>`;
  /* choosing projects: one press adds or takes one away; the last one always stays */
  w.onclick = e => { const b = e.target.closest('[data-pick]'); if (!b) return; const id = b.dataset.pick;
    if (id === '*') UW.sel = new Set(UW.sel.size === all.length ? all.filter(p => D.some(d => used(d, p))).map(p => p.id) : all.map(p => p.id));
    else if (UW.sel.has(id)){ if (UW.sel.size > 1) UW.sel.delete(id); } else UW.sel.add(id);
    buildUses(); w.classList.add('in'); };
  /* pointing at a project lights the skills that pass through it; pointing at a skill lights its line */
  w.onpointerover = e => { const c = e.target.closest('.uw-col'), r = e.target.closest('.uw-row:not(.uw-head)');
    w.classList.toggle('dim', !!(c || r)); $$('.uw-row', w).forEach(x => x.classList.toggle('hit', c ? (x.dataset.p || '').split(' ').includes(c.dataset.c) : x === r));
    $$('.uw-col', w).forEach(x => x.classList.toggle('hit', c ? x === c : !!r && (r.dataset.p || '').split(' ').includes(x.dataset.c))); };
  w.onpointerleave = () => { w.classList.remove('dim'); $$('.hit', w).forEach(x => x.classList.remove('hit')); };
  /* the lines draw themselves the first time you reach them */
  if (!w.dataset.io){ w.dataset.io = 1;
    if (reduce || !('IntersectionObserver' in window)) w.classList.add('in');
    else { const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting){ w.classList.add('in'); io.disconnect(); } }), {root: $('#atlas'), threshold: .2}); io.observe(w); } }
}


/* ============ how I work: each step is a whole page ============
   On the left the step and its title; on the right what I do, and what it looked like in practice.
   Everything in "in practice" is real: the TLR2 network (its question, its team, its sources, its numbers,
   its answer) and my own way here (camp monitor, Fagor Ederlan). */
const THP = {PW: 1150, GAP: 1400, YO: [0, .62, .05, .78, 1.45, .85, 1.5, .9, 1.45]};
/* where the way is (in screen heights, going down) at a place along it; sharp = the way itself, soft = the eye following it */
const thRoad = (pos, a, b) => { const Y = THP.YO, j = clamp(Math.floor(pos), 0, Y.length - 2), fr = clamp(pos - j, 0, 1); return Y[j] + (Y[j + 1] - Y[j]) * smooth(a, b, fr); };
function thArticle(k){
  const P = (window.PROJECTS || []).find(p => p.id === 'tlr2'), o = P ? pt(P) : null, nm = o ? (o.short || o.title) : '';
  const fig = i => o && o.figs && o.figs[i] ? `<p class="th-fig"><b>${esc(o.figs[i][0])}</b><span>${esc(o.figs[i][1])}</span></p>` : '';
  const say = s => `<small>${esc(s)}</small>`;
  let x = '';
  if (k === 1) x = (o ? `<blockquote>${esc(o.q)}</blockquote>` : '') + say(t('th.e1'));
  if (k === 2) x = (o && o.meta ? `<ul class="th-meta">${o.meta.map(m => `<li>${esc(m)}</li>`).join('')}</ul>` : '') + say(t('th.e2'));
  if (k === 3) x = fig(0) + (o && o.steps && o.steps[0] ? `<p class="th-src">${esc(o.steps[0][1])}</p>` : '') + say(t('th.e3'));
  if (k === 4) x = `<ol class="th-way">${[['24 · 25', 2], ['2026', 4]].map(([y, i]) => `<li><time>${y}</time><b>${esc(t('wy.h' + i))}</b><span>${esc(t('wy.p' + i))}</span></li>`).join('')}</ol>`;
  if (k === 5) x = fig(1) + say(t('th.e5'));
  if (k === 6) x = (o ? `<p class="th-src">${esc(o.a)}</p>` : '') + say(t('th.e6')) + (P ? `<button type="button" class="th-open" data-open="${P.id}">${esc(t('work.open'))} · ${esc(nm)} <span aria-hidden="true">↗</span></button>` : '');
  return `<article data-k="${k}"><div class="th-l"><b>${pad(k)}</b><p class="th-n">${esc(t('th.n' + k))}</p><h3>${esc(t('th.h' + k))}</h3></div>
    <div class="th-r"><p>${esc(t('th.p' + k))}</p><div class="th-x"><p class="th-xk">${esc(t('th.x'))}${k === 4 ? '' : ' · ' + esc(nm)}</p>${x}</div></div></article>`;
}
$('#thText').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openCase(b.dataset.open, e); });
/* the way goes on without stopping: as you scroll you travel along it, each step its own whole screen;
   near things pass faster than far ones (the numbers far behind, the words in the middle, the notes close) */
function thCam(k, f, u, W){
  const pw = Math.min(THP.PW, W * .9 / u), pos = k === 0 ? f * 1.5 : k + .5 + f, cam = (60 + pos * THP.GAP + pw / 2) * u - W / 2;
  /* each step sits a little further down the way: the eye goes along it, across and down */
  const H = innerHeight; TH.pw = pw; TH.camY = thRoad(pos, .15, .85) * H;
  ['#thText .th-in', '#thText .th-t0', ...[1, 2, 3, 4, 5, 6].map(i => `#thText article:nth-of-type(${i})`)].forEach((s, j) => { const e = $(s); if (e) e.style.setProperty('--wy', (THP.YO[j] * H).toFixed(1) + 'px'); });
  thDepth(W); return cam;
}
function thDepth(W){
  const L = [['.th-l>b', .16], ['.th-n', .08], ['h3', .04], ['.th-r>p', .06], ['.th-x', .12]];
  $$('#thText article').forEach(a => { const r = a.getBoundingClientRect(), d = clamp((r.left + r.width / 2 - W / 2) / W, -1.2, 1.2);
    L.forEach(([s, k]) => { const e = a.querySelector(s); if (e) e.style.transform = `translate3d(${(d * W * k).toFixed(1)}px,0,0)`; }); });
  [['#thText .th-in>div:first-child', -.04], ['#thText .th-in>div:last-child', .1], ['#thText .th-t0 h2', -.05], ['#thText .th-t0>p:last-child', .08]].forEach(([s, k]) => { const e = $(s); if (!e) return;
    const r = e.parentElement.getBoundingClientRect(), d = clamp((r.left + r.width / 2 - W / 2) / W, -1.2, 1.2); e.style.transform = `translate3d(${(d * W * k).toFixed(1)}px,0,0)`; });
}
/* ============ the planet in your hand ============
   Its lines turn with the planet itself (the same turn as its beacons), you can spin it with the mouse,
   and the lines lift gently where the pointer passes over them. */
FM.px = -1e4; FM.py = -1e4; FM.pk = 0;
addEventListener('pointermove', e => { FM.px = e.clientX; FM.py = e.clientY; }, {passive: true});
function fmGlobe(R, c, u, v){
  const g = GL.cam || {yaw: 0, pitch: -.3}, lon = u * Math.PI * 2, lat = (v - .5) * Math.PI * .94;
  let x = Math.cos(lat) * Math.cos(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.sin(lon);
  const cy = Math.cos(g.yaw), sy = Math.sin(g.yaw), cp = Math.cos(g.pitch), sp = Math.sin(g.pitch);
  const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
  let b = 1; if (FM.pk > .01){ const mx = (FM.px - c.x) / c.r, my = (FM.py - c.y) / c.r, d2 = mx * mx + my * my;
    if (d2 < 1.6){ const mz = Math.sqrt(Math.max(0, 1 - Math.min(d2, 1))), q = (x1 - mx) ** 2 + (y1 - my) ** 2 + (z2 - mz) ** 2; b += .05 * FM.pk * Math.exp(-q / .08); } }
  return [x1 * R * b, y1 * R * b, -z2 * R * b];
}
function fmNear(c){ const near = Math.hypot(FM.px - c.x, FM.py - c.y) < c.r * 1.25 ? 1 : 0; FM.pk += (near - FM.pk) * .08; }
(() => {
  const g = $('#graph'); if (!g) return; let d = null;
  g.addEventListener('pointerdown', e => { if (mapOpen || e.pointerType !== 'mouse' || e.button || !GL.cam || Math.hypot(e.clientX - GL.cam.x, e.clientY - GL.cam.y) > GL.cam.r * 1.1) return;
    d = {x: e.clientX, y: e.clientY, yaw: GL.cam.yaw, pitch: GL.cam.pitch, lx: e.clientX, moved: false}; });
  addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.abs(dx) + Math.abs(dy) > 12){ d.moved = true; GL.drag = d; GL.look = null; g.style.cursor = 'grabbing'; }
    if (d.moved){ GL.cam.yaw = d.yaw + dx * .006; GL.cam.pitch = clamp(d.pitch - dy * .005, -1.45, 1.45); GL.spin = (e.clientX - d.lx) * .0006; d.lx = e.clientX; } }, {passive: true});
  addEventListener('pointerup', () => { if (!d) return; if (d.moved){ GL.dragEnd = performance.now(); GL.drag = null; g.style.cursor = ''; } d = null; });
  $('#index .wrap').addEventListener('click', e => { if (performance.now() - (GL.dragEnd || 0) < 350){ e.stopPropagation(); e.preventDefault(); } }, true);
})();

/* ============ the scroll never stays half way ============
   While you scroll it runs free. When you stop in the middle of a change (between two parts, between two
   steps of "how I work", in front of the planet) it carries on to the nearest place where things are whole:
   forward if you were going forward and had gone some way, otherwise back. Where there is simply text to
   read, it leaves you where you are. */
const SEAT = {last: 0, y: 0, dir: 1, held: false, go: false};
function seatZones(){
  const H = innerHeight, it = $('#intro'), ix = $('#index'), sk = $('#skills'), ct = $('#contact'); if (!it || !ix || !sk || !ct) return [];
  const y1 = it.offsetTop, y2 = y1 + it.offsetHeight - H, y3 = ix.offsetTop, y3b = y3 + ix.offsetHeight - H, y4 = sk.offsetTop, y6 = ct.offsetTop, y4s = y6 - H * 1.6;
  const tot = TH.A + TH.N, at = (k, f) => y1 + (k === 0 ? f * TH.A : TH.A + k - 1 + f) / tot * (y2 - y1), m = mobile();
  const pts = [Math.max(0, y1 - H), y1, at(0, m ? .85 : 2 / 3)]; for (let k = 1; k <= TH.N; k++) pts.push(at(k, m ? .6 : .5)); pts.push(y2);
  const z = []; for (let i = 1; i < pts.length; i++) if (pts[i] - pts[i - 1] > 4) z.push([pts[i - 1], pts[i]]);
  [[y2, y3], [y3, y3b], [y3b, y4], [y4s, y6]].forEach(([a, b]) => { if (b - a > 4) z.push([a, b]); });
  return z;
}
function seatFrame(){
  if (!lenis || reduce || SEAT.held || SEAT.go || mapOpen || talkOpen || caseOpen || busy || document.documentElement.matches('.fm-tripping')) return;
  if (performance.now() - SEAT.last < 170 || Math.abs(lenis.velocity || 0) > .4) return;
  const y = scrollY, zone = seatZones().find(([a, b]) => y > a + 2 && y < b - 2); if (!zone) return;
  const [a, b] = zone, pr = (y - a) / (b - a), to = pr > (SEAT.dir > 0 ? .1 : .9) ? b : a, d = Math.abs(to - y);
  SEAT.go = true; lenis.scrollTo(to, {duration: clamp(d / innerHeight * 1.1, .45, 1.2), easing: x => 1 - Math.pow(1 - x, 3), onComplete: () => { SEAT.go = false; SEAT.last = performance.now(); }});
  setTimeout(() => { SEAT.go = false; }, 1500);
}
addEventListener('load', () => { if (!lenis) return; lenis.on('scroll', () => { const y = scrollY; if (Math.abs(y - SEAT.y) > .5) SEAT.dir = y > SEAT.y ? 1 : -1; SEAT.y = y; if (!SEAT.go) SEAT.last = performance.now(); });
  addEventListener('touchstart', () => { SEAT.held = true; }, {passive: true});
  addEventListener('touchend', () => { SEAT.held = false; SEAT.last = performance.now(); }, {passive: true});
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.target === document.documentElement) SEAT.held = true; });
  addEventListener('pointerup', () => { SEAT.held = false; });
  addEventListener('wheel', () => { if (SEAT.go){ SEAT.go = false; } SEAT.last = performance.now(); }, {passive: true});
  setInterval(seatFrame, 60); });
window.SEAT = SEAT;

/* ============ colour of the page: it changes softly as each part reaches the middle ============ */
const TONES = {
  blue:  ['#e4e6ea', '#23252b', '#23252b17', '#23252b08', 0],
  ink:   ['#ecebe7', '#23252b', '#23252b14', '#23252b07', 0],
  paper: ['#f5f4f1', '#23252b', '#23252b14', '#23252b07', 0],
  peach: ['#f3eeea', '#23252b', '#b4694f2e', '#b4694f11', 0],
  cream: ['#f1ece2', '#23252b', '#a07a3a29', '#a07a3a0f', 0],
  mintl: ['#e9eeea', '#23252b', '#4e8a6e29', '#4e8a6e0f', 0]
};
let tone = 'blue';
function setTone(name, now){
  if (!TONES[name] || (name === tone && !now)) return; tone = name;
  const [bg, fg, gl, gl2] = TONES[name];
  gsap.to(document.documentElement, {'--bg': bg, '--fg': fg, '--gl': gl, '--gl2': gl2, duration: now ? 0 : .9, ease: 'power2.inOut', overwrite: true});
  if (!talkOpen) nav.classList.toggle('on-blue', !!TONES[name][4]);
}

/* ============ the signature, drawn again at the end as you scroll ============ */
const NIB = -0.72, fx = v => v.toFixed(2);
function nib(p, wMax){
  const L = p.getTotalLength(), N = Math.max(80, Math.round(L / 1.6)), l = [], r = [];
  for (let i = 0; i <= N; i++){
    const s = L * i / N, q = p.getPointAtLength(s), q2 = p.getPointAtLength(Math.min(L, s + .6)), q0 = p.getPointAtLength(Math.max(0, s - .6));
    const a = Math.atan2(q2.y - q0.y, q2.x - q0.x), u = i / N;
    const taper = Math.min(1, u / .1, (1 - u) / .14) ** .7;
    const w = (.45 + wMax * Math.abs(Math.sin(a - NIB))) * (.25 + .75 * taper) / 2;
    const nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
    l.push(fx(q.x + nx) + ' ' + fx(q.y + ny)); r.push(fx(q.x - nx) + ' ' + fx(q.y - ny));
  }
  return {n: N, at: k => k < 1 ? '' : 'M' + l.slice(0, k + 1).join('L') + 'L' + r.slice(0, k + 1).reverse().join('L') + 'Z'};
}
const SIGW = [3.4, 2.2, 2.6, 2.6];
let endSig = null;
function drawEndSig(p){
  if (!endSig){ const src = $$('.end-sig .sg2'); endSig = src.map((x, i) => ({...nib(x, SIGW[i]), len: x.getTotalLength()})); }
  const inks = $$('.end-sig .ink2 path'), tot = endSig.reduce((a, s) => a + s.len, 0);
  let acc = 0;
  endSig.forEach((s, i) => { const f = clamp((p * tot - acc) / s.len, 0, 1); acc += s.len; inks[i].setAttribute('d', s.at(Math.round(f * s.n))); });
}

/* ============ scroll-driven parts (rebuilt on resize and language change) ============ */
function scenes(){
  ScrollTrigger.getAll().forEach(s => s.kill(true));
  vw = innerWidth; vh = innerHeight; threadFit();
  if (!reduce){

    gsap.from('.ix-head .split-line > span', {yPercent: 110, duration: 1.2, ease: 'expo.out', scrollTrigger: {trigger: '.ix-head', start: 'top 80%'}});
    ScrollTrigger.batch('.row', {start: 'top 92%', once: true, onEnter: els => gsap.from(els, {y: 50, opacity: 0, duration: 1, ease: 'expo.out', stagger: .07})});
    gsap.from('.skills .split-line > span', {yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: .08, scrollTrigger: {trigger: '.skills', start: 'top 70%'}});
    gsap.from('.ct-big .split-line > span', {yPercent: 110, duration: 1.3, ease: 'expo.out', scrollTrigger: {trigger: '.ct-big', start: 'top 85%'}});
    gsap.from('.ct-go', {scale: 0, rotation: -90, duration: 1, ease: 'back.out(1.7)', delay: .3, scrollTrigger: {trigger: '.ct-big', start: 'top 85%'}});
  }
  ScrollTrigger.create({trigger: '.end-sig', start: 'top 92%', end: 'bottom 45%', scrub: reduce ? false : .4, onUpdate: s => drawEndSig(s.progress), onRefresh: s => drawEndSig(reduce ? 1 : s.progress)});
  $$('[data-tone]').forEach(el => ScrollTrigger.create({trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: s => s.isActive && setTone(el.dataset.tone)}));
  ['work', 'index', 'skills'].forEach(id => ScrollTrigger.create({trigger: '#' + id, start: 'top 55%', end: 'bottom 55%', onToggle: s => s.isActive && movePill(id)}));
  ['#top', '#intro', '#contact'].forEach(id => ScrollTrigger.create({trigger: id, start: 'top 55%', end: 'bottom 55%', onToggle: s => s.isActive && movePill(null)}));
  ScrollTrigger.create({trigger: '#graph', start: 'top 85%', end: 'center 50%', scrub: reduce ? false : .6, onUpdate: s => graphProg(s.progress), onRefresh: s => graphProg(reduce ? 1 : s.progress)});
  ScrollTrigger.refresh();
  dimsDirty = true;
}

/* ============ index: the picture of the row under the pointer follows it, leaning with the speed ============ */
if (fine){
  const peek = $('#peek'), px = gsap.quickTo(peek, 'x', {duration: .5, ease: 'power3'}), py = gsap.quickTo(peek, 'y', {duration: .5, ease: 'power3'});
  let cur = null, lx = 0;
  addEventListener('pointermove', e => {
    px(e.clientX - 150); py(e.clientY - 94);
    if (cur) gsap.to(peek, {rotation: clamp((e.clientX - lx) * .6, -12, 12), duration: .5, ease: 'power3', overwrite: 'auto'});
    lx = e.clientX;
  }, {passive: true});
  document.addEventListener('pointerover', e => {
    const row = null;
    if (row === cur) return; cur = row;
    if (row){ const p = P.find(x => x.id === row.dataset.id); peek.innerHTML = art(p.shots[1] || p.deck[1], th(p).art); }
    gsap.to(peek, {opacity: row ? 1 : 0, scale: row ? 1 : .6, duration: .4, ease: 'power3.out'});
  });
}

/* ============ overlays: case study and "about me" ============ */
const caseEl = $('#case'), caseBody = $('#caseBody'), talkEl = $('#talk');
let lastFocus = null, origin = [vw / 2, vh / 2], talkOpen = false, tOrigin = [vw / 2, vh / 2];
function caseHTML(id){
  const i = P.findIndex(p => p.id === id), p = P[i], d = pt(p), s = p.shots, a = th(p).art;
  return `<div style="${vars(p)}"><header class="cs-hero"><div class="wrap">
    <div class="cs-top lab"><span>${pad(i+1)} · ${d.meta.map(esc).join(' · ')}</span><span>${esc(d.type)}</span></div>
    <h2 id="caseTitle">${esc(d.title)}</h2><p class="sub">${esc(d.sub)}</p><div style="height:60px"></div></div></header>
    <article class="cs wrap">
    ${p.demo ? `<div class="cs-live"><div class="cs-bar"><i></i><i></i><i></i><span>${esc((p.link || '').replace(/^https?:\/\//, '').replace(/\/$/, ''))}</span><em>${lang === 'es' ? 'Funciona aquí mismo: pruébala' : 'It works right here: try it'}</em><a href="${esc(p.demo)}" target="_blank" rel="noopener">${lang === 'es' ? 'Abrir en otra pestaña' : 'Open in a new tab'} ${ARROW}</a></div><iframe src="${esc(p.demo)}" title="${esc(d.title)}" loading="lazy"></iframe></div>` : `<div class="cs-shots${s.length < 3 ? ' one' : ''}">${s.map(k => win(k, a)).join('')}</div>`}
    <div class="cs-intro"><span class="lab" style="color:var(--fa)">${lang === 'es' ? 'El proyecto' : 'The project'}</span><p>${esc(d.intro)}</p></div>
    ${d.figs.length ? `<div class="figs">${d.figs.map(([v, l]) => `<div><b data-to="${esc(v)}">${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div>` : ''}
    <ol class="steps">${d.steps.map(([h, x]) => `<li><h4>${esc(h)}</h4><p>${esc(x)}</p></li>`).join('')}</ol>
    <div class="tagrow">${p.tags.map(x => `<span>${esc(x)}</span>`).join('')}</div>
    ${p.link ? `<div class="cs-links"><a class="btn btn-blue btn-big" href="${esc(p.link)}" target="_blank" rel="noopener">${esc(d.cta)} ${ARROW}</a>${p.code ? `<a class="btn btn-ink btn-big" href="${esc(p.code)}" target="_blank" rel="noopener">${esc(d.cta2)} ${ARROW}</a>` : ''}</div>` : ''}
  </article></div>`;
}
const lock = on => { if (on){ lenis?.stop(); document.documentElement.style.overflow = 'hidden'; } else if (!caseOpen && !talkOpen && !mapOpen){ lenis?.start(); document.documentElement.style.overflow = ''; } };
function openCase(id, e){
  if (!P.some(p => p.id === id && p.status !== 'free')) return;
  document.documentElement.classList.add('casing'); caseOpen = id; lastFocus = document.activeElement; hideTag();
  origin = e && e.clientX ? [e.clientX, e.clientY] : [vw / 2, vh / 2];
  caseBody.innerHTML = caseHTML(id); rollify(caseBody);
  { const lv = caseBody.querySelector('.cs-live'); if (lv){ const P0 = P.find(q => q.id === id); fetch(P0.demo, {method: 'HEAD'}).then(r => { if (!r.ok) throw 0; }).catch(() => { if (!lv.isConnected) return; const a = th(P0).art; lv.outerHTML = `<div class="cs-shots${P0.shots.length < 3 ? ' one' : ''}">${P0.shots.map(k => win(k, a)).join('')}</div>`; }); } } caseEl.hidden = false; caseEl.scrollTop = 0; lock(true);
  $('#caseClose').focus({preventScroll: true, focusVisible: false});
  if (reduce) return;
  slideIn(caseEl, () => { if (caseOpen) $('main').style.visibility = 'hidden'; });
  gsap.from(caseBody.querySelectorAll('.cs-top, .cs-hero h2, .cs-hero .sub, .cs-shots .win, .cs-intro, .figs > div, .steps li, .tagrow, .cs-links'), {y: 50, opacity: 0, duration: 1, ease: 'expo.out', stagger: .05, delay: .4});
  caseBody.querySelectorAll('.figs b').forEach(b => { const to = parseFloat(b.dataset.to); if (!isFinite(to)) return; const o = {v: 0};
    gsap.to(o, {v: to, duration: 1.8, delay: .6, ease: 'expo.out', onUpdate: () => b.textContent = Math.round(o.v)}); });
}
/* panels rise like a card over the page and drop away again */
function slideIn(el, then){
  if (FM.on) return fmCurtain(el, true, then);
  gsap.killTweensOf(el);
  gsap.fromTo(el, {yPercent: 100, borderTopLeftRadius: 44, borderTopRightRadius: 44}, {yPercent: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0, duration: 1, ease: 'expo.inOut', clearProps: 'transform,borderRadius', onComplete: then});
  gsap.fromTo('main', {scale: 1}, {scale: .94, opacity: .5, transformOrigin: `50% ${scrollY + vh / 2}px`, duration: 1, ease: 'expo.inOut', clearProps: 'transform,opacity,transformOrigin'});
}
function slideOut(el, then){
  if (FM.on) return fmCurtain(el, false, then);
  gsap.killTweensOf(el); gsap.killTweensOf('main');
  gsap.fromTo('main', {scale: .94, opacity: .5, transformOrigin: `50% ${scrollY + vh / 2}px`}, {scale: 1, opacity: 1, duration: .8, ease: 'expo.inOut', clearProps: 'transform,opacity,transformOrigin'});
  gsap.to(el, {yPercent: 100, borderTopLeftRadius: 44, borderTopRightRadius: 44, duration: .75, ease: 'expo.inOut', onComplete: () => { gsap.set(el, {clearProps: 'transform,borderRadius'}); then(); }});
}
function closeCase(then){
  if (!caseOpen) return; caseOpen = null; $('main').style.visibility = ''; document.documentElement.classList.remove('casing');
  const done = () => { caseEl.hidden = true; lock(false); lastFocus?.focus?.({preventScroll: true}); typeof then === 'function' && then(); };
  if (reduce) return done();
  slideOut(caseEl, done);
}
function openTalk(e, write){
  if (talkOpen || busy) return; talkOpen = true; lastFocus = document.activeElement; hideTag();
  tOrigin = e && e.clientX ? [e.clientX, e.clientY] : [vw / 2, vh / 2];
  $$('.vd', talkEl).forEach(v => { const vid = v.querySelector('video'); if (vid.dataset.tried) return; vid.dataset.tried = 1;
    vid.addEventListener('loadedmetadata', () => v.classList.remove('missing'));
    vid.addEventListener('error', () => v.classList.add('missing'));
    vid.preload = 'metadata'; vid.src = VIDEOS.find(x => x[0] === v.dataset.l)[1]; });
  talkEl.hidden = false; talkEl.scrollTop = 0; lock(true); moveTab(); cvCheck(); HG.x = HG.y = HG.vx = HG.vy = 0; if (HG.flip) passFlip();
  passSign(1);
  document.documentElement.classList.add('talking'); clearTimeout(navTO); nav.classList.remove('hide'); nav.classList.add('on-blue'); document.body.classList.remove('nav-away');
  $('#talkClose').focus({preventScroll: true, focusVisible: false});
  movePill('about');
  setTalkPage(write ? 'write' : 'who', false);
  if (reduce) return;
  slideIn(talkEl, () => { if (talkOpen) $('main').style.visibility = 'hidden'; });
  gsap.from('.tk-h .split-line > span', {yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: .08, delay: .45});
  HG.y = -vh * .9; HG.x = 160; HG.vx = -500;
  const ink = {p: 0}; passSign(0); gsap.to(ink, {p: 1, duration: 1.5, delay: 1.1, ease: 'power1.inOut', onUpdate: () => passSign(ink.p)});
  gsap.from(talkEl.querySelectorAll('.tk-top, .tk-page:not([hidden]) .me-lead, .tk-page:not([hidden]) .me-go, .tw-p, .tw-dl div, .tw-link, .cform label, .cf-foot'), {y: 40, opacity: 0, duration: .9, ease: 'expo.out', stagger: .035, delay: .45});
}
function closeTalk(then){
  if (!talkOpen) return; talkOpen = false; vClose(); $('main').style.visibility = ''; movePill(pillBack);
  $$('video', talkEl).forEach(v => { try { v.pause(); } catch(e) {} });
  document.documentElement.classList.remove('talking'); nav.classList.toggle('on-blue', !!TONES[tone][4]);
  const done = () => { talkEl.hidden = true; lock(false); if (typeof then !== 'function') lastFocus?.focus?.({preventScroll: true}); typeof then === 'function' && then(); };
  if (reduce) return done();
  slideOut(talkEl, done);
}
$('#caseClose').addEventListener('click', () => closeCase());
$('#talkClose').addEventListener('click', () => closeTalk());
addEventListener('keydown', e => {
  if (e.key === 'Escape'){ if (caseOpen) closeCase(); else if (!$('#vModal').hidden) vClose(); else if (talkOpen) closeTalk(); else if (mapEl.classList.contains('full')) setFull(false); else if (mapOpen) closeAtlas(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.row[data-id]')){ e.preventDefault(); openCase(e.target.dataset.id); }
});
document.addEventListener('click', e => {
  const tk = e.target.closest('[data-talk]'); if (tk){ e.preventDefault(); if (mapOpen) closeAtlas(() => openTalk(null, tk.dataset.talk === 'write')); else openTalk(e, tk.dataset.talk === 'write'); return; }
  const el = e.target.closest('[data-open], .pc[data-id], .row[data-id]'); if (el) openCase(el.dataset.open || el.dataset.id, e);
});

/* ============ floating tag with the project's name ============ */
const tag = $('#tag');
const hideTag = () => gsap.to(tag, {opacity: 0, scale: .6, duration: .25, overwrite: 'auto'});
if (fine){
  const tx = gsap.quickTo(tag, 'x', {duration: .35, ease: 'power3'}), ty = gsap.quickTo(tag, 'y', {duration: .35, ease: 'power3'});
  addEventListener('pointermove', e => { tx(e.clientX + 16); ty(e.clientY + 18); }, {passive: true});
  document.addEventListener('pointerover', e => {
    const on = e.target.closest('[data-tag]'), show = on && !caseOpen && !talkOpen;
    if (show) tag.textContent = on.dataset.title || t('ui.project');
    gsap.to(tag, {opacity: show ? 1 : 0, scale: show ? 1 : .6, duration: .3, ease: 'power3.out', overwrite: 'auto'});
  });
}

/* buttons lean towards the pointer and spring back */
if (fine){
  let mag = null;
  document.addEventListener('pointermove', e => {
    const b = e.target.closest && e.target.closest('.btn, .tk-close, .ct-go, .lang');
    if (mag && mag !== b){ gsap.to(mag, {x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.4)', overwrite: 'auto'}); mag = null; }
    if (!b || b.closest('.fp-card')) return; mag = b;
    const r = b.getBoundingClientRect();
    gsap.to(b, {x: (e.clientX - r.left - r.width / 2) * .22, y: (e.clientY - r.top - r.height / 2) * .3, duration: .5, ease: 'power3.out', overwrite: 'auto'});
  }, {passive: true});
  addEventListener('scroll', () => { if (mag){ gsap.to(mag, {x: 0, y: 0, duration: .6, ease: 'power3.out', overwrite: 'auto'}); mag = null; } }, {passive: true, capture: true});
}

/* ============ project map: every project joined to the tools it was built with ============ */
const ref = p => p.id.slice(0, 3).toUpperCase() + '-' + String(p.year).slice(-2);
let GR = null, MXG = null;
/* layout and markup, shared by the map on the page and the big one on its own page */
function graphLayout(tall, big){
  const W = tall ? 1000 : 1600, H = tall ? 1250 : 1000, cx = W / 2, cy = H / 2;
  const hubs = P.map(p => ({p, soon: p.status === 'free'})), nh = hubs.length;
  const rx = tall ? W * .17 : W * .2, ry = tall ? H * .19 : H * .25, Rx = tall ? W * .31 : W * .4, Ry = tall ? H * .41 : H * .43;
  hubs.forEach((h, i) => { h.a = -Math.PI / 2 + i * Math.PI * 2 / nh; h.x = cx + Math.cos(h.a) * rx; h.y = cy + Math.sin(h.a) * ry; });
  const tools = {}; P.forEach((p, i) => p.tags.forEach(tg => (tools[tg] = tools[tg] || []).push(i)));
  const T = Object.entries(tools).map(([name, hs]) => { const vx = hs.reduce((a, i) => a + Math.cos(hubs[i].a), 0), vy = hs.reduce((a, i) => a + Math.sin(hubs[i].a), 0);
    return {name, hs, m: Math.atan2(vy, vx)}; }).sort((a, b) => a.m - b.m);
  const off = T.length ? T[0].m : 0;
  T.forEach((tl, j) => { tl.a = off + j * Math.PI * 2 / T.length; tl.x = cx + Math.cos(tl.a) * Rx; tl.y = cy + Math.sin(tl.a) * Ry; });
  const curve = (x1, y1, x2, y2, k) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1; return `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${(mx - dy * k).toFixed(1)} ${(my + dx * k).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`; };
  let svg = `<ellipse class="g-orbit" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/><ellipse class="g-orbit" cx="${cx}" cy="${cy}" rx="${Rx}" ry="${Ry}"/>`;
  hubs.forEach((h, i) => { svg += `<path class="g-e g-c${h.soon ? ' soon' : ''}" data-h="${i}" pathLength="1" d="${curve(cx, cy, h.x, h.y, .12)}"/>`; });
  T.forEach((tl, j) => tl.hs.forEach(i => { svg += `<path class="g-e g-t" data-h="${i}" data-t="${j}" pathLength="1" d="${curve(hubs[i].x, hubs[i].y, tl.x, tl.y, -.1)}"/>`; }));
  hubs.forEach((h, i) => { svg += `<circle class="g-n${h.soon ? ' soon' : ''}" data-h="${i}" cx="${h.x}" cy="${h.y}" r="${h.soon ? 6 : 9}" style="${h.p ? vars(h.p) : ''}"/>`; });
  T.forEach((tl, j) => { svg += `<circle class="g-tn" data-t="${j}" cx="${tl.x}" cy="${tl.y}" r="4"/>`; });
  svg += `<circle class="g-core" cx="${cx}" cy="${cy}" r="${tall ? 30 : 34}"/><text class="g-core-t" x="${cx}" y="${cy + 6}" text-anchor="middle">GSM</text>`;
  const pc = (x, y) => `left:${(x / W * 100).toFixed(2)}%;top:${(y / H * 100).toFixed(2)}%`;
  const lab = hubs.map((h, i) => { const side = h.x < cx - 5 ? 'l' : h.x > cx + 5 ? 'r' : 'c', up = h.y < cy ? ' up' : '';
    if (h.soon) return `<div class="g-hub soon ${side}${up}" data-h="${i}" style="${pc(h.x, h.y)}"><b>[${pad(i + 1)}] ${esc(t('gr.soon'))}</b><span>${esc(t('gr.soonp'))}</span></div>`;
    const d = pt(h.p);
    return `<button type="button" class="g-hub ${side}${up}${h.p.featured ? ' is-feat' : ''}" data-h="${i}"${big ? '' : ` data-ah="${i}"`} style="${pc(h.x, h.y)};${vars(h.p)}"><b>[${pad(i + 1)}] ${esc(short(h.p))}</b><span>REF ${ref(h.p)} · ${esc(d.type)} · ${h.p.year}</span><i>◦ ${esc(status(h.p))}${h.p.featured ? ' · ' + esc(t('ui.feat')) : ''}</i></button>`; }).join('') +
    T.map((tl, j) => `<span class="g-tool ${tl.x < cx - 5 ? 'l' : 'r'}" data-t="${j}" style="${pc(tl.x, tl.y)}"${big ? ' role="button" tabindex="0"' : ''}>${esc(tl.name)}</span>`).join('');
  return {W, H, cx, cy, hubs, T, svg, lab};
}
function placeGrHead(){ const h = $('.gr-head'), g = $('#graph'); if (h && h.parentNode === g) g.before(h); }
function buildGraph(){ placeGrHead();
  const L = graphLayout(mobile(), false);
  const S = $('#grSvg'); S.setAttribute('viewBox', `0 0 ${L.W} ${L.H}`); S.innerHTML = L.svg; $('#grLab').innerHTML = L.lab;
  $('#graph').style.aspectRatio = `${L.W} / ${L.H}`;
  GR = {...L, root: $('#graph'), p: GR ? GR.p : 0};
  graphProg(GR.p); MXG = null;
}
function graphProg(p){
  if (!GR) return; GR.p = p; const nt = GR.T.length;
  $$('#grSvg .g-c').forEach(e => { const i = +e.dataset.h, f = clamp((p - i * .04) / .32, 0, 1); e.style.strokeDashoffset = 1 - f; });
  $$('#grSvg .g-n').forEach(e => { const i = +e.dataset.h, f = clamp((p - i * .04 - .26) / .08, 0, 1); e.style.transform = `scale(${f})`; });
  $$('#grLab .g-hub').forEach(e => { const i = +e.dataset.h, f = clamp((p - i * .04 - .28) / .12, 0, 1); e.style.opacity = f; e.style.setProperty('--ty', (1 - f) * 14 + 'px'); });
  $$('#grSvg .g-t').forEach(e => { const j = +e.dataset.t, f = clamp((p - .45 - j / nt * .3) / .2, 0, 1); e.style.strokeDashoffset = 1 - f; });
  $$('#grSvg .g-tn').forEach(e => { const j = +e.dataset.t, f = clamp((p - .62 - j / nt * .3) / .06, 0, 1); e.style.transform = `scale(${f})`; });
  $$('#grLab .g-tool').forEach(e => { const j = +e.dataset.t, f = clamp((p - .62 - j / nt * .3) / .08, 0, 1); e.style.opacity = f; });
  $('#grSvg .g-core').style.transform = `scale(${clamp(p / .08, 0, 1)})`;
}
/* follow the links of a project or a tool */
function graphFocus(G, h, tt){
  if (!G) return; const root = G.root; if (h == null && tt == null){ root.classList.remove('focus'); $$('.hi', root).forEach(e => e.classList.remove('hi')); return; }
  root.classList.add('focus');
  const hs = new Set(), ts = new Set();
  if (h != null){ hs.add(h); G.T.forEach((tl, j) => tl.hs.includes(h) && ts.add(j)); }
  if (tt != null){ ts.add(tt); G.T[tt].hs.forEach(i => hs.add(i)); }
  $$('[data-h], [data-t], [data-lh]', root).forEach(e => { const eh = e.dataset.h != null ? +e.dataset.h : e.dataset.lh != null ? +e.dataset.lh : null, et = e.dataset.t != null ? +e.dataset.t : null;
    const on = e.classList.contains('g-t') ? hs.has(eh) && ts.has(et) : (eh != null ? hs.has(eh) : ts.has(et));
    e.classList.toggle('hi', on); });
}
$('#grLab').addEventListener('pointerover', e => { const a = e.target.closest('.g-hub:not(.soon)'), b = e.target.closest('.g-tool');
  if (a) graphFocus(GR, +a.dataset.h, null); else if (b) graphFocus(GR, null, +b.dataset.t); });
$('#grLab').addEventListener('pointerout', e => { if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest('.g-hub, .g-tool')) graphFocus(GR, null, null); });
/* touching the map on the page takes you to its own page, straight to the project you touched */
$('#graph').addEventListener('click', e => { const a = e.target.closest('[data-ah]'); openAtlas('full', a ? +a.dataset.ah : null, $('#graph')); });

/* ============ the map as one small planet that never goes away ============
   One object moves through everything: it sits in the page, grows into the map, slides aside to hold the list of
   projects, waits inside the ring at the end of the map and from there rolls to the left and becomes the dial of skills.
   Projects are beacons on its surface, those of the same kind close to each other; the tools they use orbit around it
   on a ring, and little packets of data run along the links. */
const GL = {c: null, x: null, nodes: [], edges: [], dots: null, cam: {x: 0, y: 0, r: 0, yaw: .5, pitch: -.32}, alpha: 0, k: 0, kTo: 0, ink: 0,
  zoom: 1, look: null, drag: null, spin: 0, hover: null, sel: null, mode: 'page', act: null, boost: 0, t: 0, dpr: 1, w: 0, h: 0, lines: [], card: {i: null, t: 0}};
const RING = 1.5, TILT = .42, CORE = .5;
/* the skills are the core of the planet: each sits inside, under the projects that use it */
function toolCore(tl, k, n, N){ const f = fib(k, n, 0, 1), s = [0, 0, 0]; tl.hs.forEach(i => { const p = N[i].p; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; });
  const l = Math.hypot(...s) || 1, d = [0, 1, 2].map(i => s[i] / l * .55 + f[i] * .45), m = Math.hypot(...d) || 1; return d.map(v => v / m * CORE); }
/* the projects are alive: they breathe a little, and rise towards your hand when it passes over them */
function hubLive(n){ if (reduce) return n.p; const q = globeProject(n.p), c = GL.cam, d = Math.hypot(q[0] - FM.px, q[1] - FM.py), b = q[2] > 0 ? .045 * (FM.pk || 0) * Math.exp(-((d / (c.r * .4)) ** 2)) : 0, v = 1 + .02 * Math.sin(GL.t * .0032 + n.h * 1.9) + b; return n.p.map(x => x * v); }
const fib = (i, n, off, sq) => { const y = (1 - 2 * (i + .5) / n) * sq, q = Math.sqrt(1 - y * y), a = i * 2.39996 + off; return [Math.cos(a) * q, y, Math.sin(a) * q]; };
/* project k of n of a region stands around the middle of that region */
function spot(ri, k, n){ const c = fib(ri, REG.length, .5, .76), l = Math.hypot(c[2], c[0]), u = [c[2] / l, 0, -c[0] / l], v = [c[1] * u[2], c[2] * u[0] - c[0] * u[2], -c[1] * u[0]], s = n > 1 ? .42 : 0, f = k / n * Math.PI * 2 + ri * .9; return c.map((q, j) => q * Math.cos(s) + (u[j] * Math.cos(f) + v[j] * Math.sin(f)) * Math.sin(s)); }
function globeBuild(){
  if (!GL.c){ GL.c = document.createElement('canvas'); GL.c.id = 'globe'; GL.c.setAttribute('aria-hidden', 'true'); document.body.appendChild(GL.c); GL.x = GL.c.getContext('2d'); }
  const L = graphLayout(false, true), N = [], E = [];
  if (!GL.dots){ const n = 1100, d = new Float32Array(n * 3); for (let i = 0; i < n; i++) d.set(fib(i, n, 0, 1), i * 3); GL.dots = d; }
  P.forEach((p, i) => { const mates = P.filter(q => regOf(q) === regOf(p)); N.push({k: 'h' + i, kind: 'hub', h: i, soon: p.status === 'free', p: spot(REG.indexOf(regOf(p)), mates.indexOf(p), mates.length), col: p.status === 'free' ? '#6b6e78' : th(p).fa, label: short(p), pr: p}); });
  /* each tool takes the place on the ring nearest to the projects that use it, then they spread out evenly */
  const ang = p => Math.atan2(p[1] * Math.sin(TILT) + p[2] * Math.cos(TILT), p[0]);
  const want = L.T.map((tl, j) => { let sx = 0, sz = 0; tl.hs.forEach(i => { const a = ang(N[i].p); sx += Math.cos(a); sz += Math.sin(a); }); return {j, a: Math.atan2(sz, sx)}; }).sort((a, b) => a.a - b.a);
  const n = want.length, a0 = n ? want[0].a : 0;
  want.forEach((w, k) => { const tl = L.T[w.j], a = a0 + k / n * Math.PI * 2, x = Math.cos(a) * RING, zz = Math.sin(a) * RING;
    N.push({k: 't' + w.j, kind: 'tool', t: w.j, p: toolCore(tl, k, n, N), col: '#23252b', label: tl.name, hs: tl.hs}); });
  const by = Object.fromEntries(N.map(n => [n.k, n]));
  L.T.forEach((tl, j) => tl.hs.forEach(i => E.push({a: by['h' + i], b: by['t' + j], col: by['h' + i].col, off: Math.random()})));
  N.forEach(n => { n.nb = new Set([n.k]); }); E.forEach(e => { e.a.nb.add(e.b.k); e.b.nb.add(e.a.k); });
  GL.nodes = N; GL.edges = E; GL.by = by; GL.L = L;
}
function globeSize(){ const d = Math.min(devicePixelRatio || 1, 2); GL.dpr = d; GL.w = innerWidth; GL.h = innerHeight; GL.c.width = GL.w * d; GL.c.height = GL.h * d; }

/* where the planet should be right now: each part has its own place, and between two parts it blends */
const lerpA = (a, b, k) => ({x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, r: a.r + (b.r - a.r) * k, a: a.a + (b.a - a.a) * k});
function globeSlot(){ const gb = $('#logoPl').getBoundingClientRect(); return {x: gb.left + gb.width / 2, y: gb.top + gb.height / 2, r: gb.width * .31, a: 0}; }
/* the dial of skills, as if its section started at `top` on the screen */
function dialAt(top){ const s = $('#skills').getBoundingClientRect(), r = $('.dl-wheel svg').getBoundingClientRect(); return r.width ? {x: r.left + r.width / 2, y: r.top - s.top + r.height / 2 + top, r: r.width / 2 * .994, a: 1} : null; }
const inOut = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2;
/* the planet on its way to the dial: first it rolls across, then it spreads out into the rim */
function toDial(from, top, k){ const d = dialAt(top); if (!d) return {...from, a: from.a * (1 - smooth(.1, .6, k))}; const e = inOut(k), o = lerpA(from, d, e); o.r = from.r + (d.r - from.r) * Math.pow(e, 1.6); o.a = Math.max(from.a, smooth(0, .1, k)); return o; }
function retP(){ const r = $('#atRet').getBoundingClientRect(); return clamp(-r.top / Math.max(r.height - innerHeight, 1), 0, 1); }
function globeAim(){
  const H = innerHeight, W = innerWidth, mob = W < 900;
  if (!mapOpen){
    GL.mode = 'page';
    const sec = $('#index').getBoundingClientRect(), wr = $('#index .wrap').getBoundingClientRect(), st = $('#skills').getBoundingClientRect(), hid = document.documentElement.matches('.talking, .casing, .travel');
    const vis = sec.bottom > -60 && sec.top < H + 60 || st.top < H && st.bottom > H * .04, pin = clamp(-sec.top / Math.max(sec.height - H, 1), 0, 1), grow = .78 + .22 * smooth(0, .3, pin);
    GL.pin = pin; GL.kTo = reduce ? 0 : clamp(1 - st.top / H, 0, 1);
    /* at the end of the skills they stay a while; then they go softly, up and out of focus, while "shall we talk?" comes up */
    const wp = clamp(-st.top / Math.max(st.height - H, 1), 0, 1), ctTop = $('#contact').getBoundingClientRect().top, gone = 0; GL.wheel = null; skillsGo(gone);
    const fade = Math.min(1 - smooth(H * .02, H * .3, sec.top), reduce ? smooth(H * .5, H * .8, sec.bottom) : 1), a = vis && !hid ? fade * (1 - gone) : 0; let o;
    if (mob && H < 520) o = {x: W * .74, y: wr.top + wr.height * .56, r: Math.min(W * .15, H * .26) * grow, a};
    /* on a phone it takes the room left under the words */
    else if (mob){ const hb = $('#index .gr-head').getBoundingClientRect().bottom, room = wr.bottom - hb; o = {x: W / 2, y: hb + room * .48, r: Math.min(W * .31, H * .22, room * .34) * grow, a}; }
    else { const left = $('#index .gr-head').getBoundingClientRect().right + 40; o = {x: left + (W - left) / 2, y: wr.top + wr.height * .53, r: Math.min(H * .34, (W - left) * .27) * grow, a}; }
    const R = GL.kTo > 0 && vis && !hid ? toDial(o, st.top, GL.kTo) : o;
    /* on a phone the dial is off to the side: once the skills are in, the planet's dots are not drawn over them */
    if (mob && SLIDE.on) R.a *= smooth(H * .35, H * .75, st.top);
    return R;
  }
  const v = $('#mxView').getBoundingClientRect(), rs = $('#retSpot').getBoundingClientRect(), rt = $('#atRet').getBoundingClientRect().top, wt = $('#work').getBoundingClientRect().top, at = $('#atAll').getBoundingClientRect().top;
  const A = {
    map: (() => { const pw = !mob && mapEl.classList.contains('sel') ? $('#mxPanel').offsetWidth + 20 : 0, w = v.width - pw;
      return {x: v.left + w / 2, y: v.top + (v.height - 70) / 2 + 0, r: Math.min(w / 1.5, v.height - 70) * (mob ? .4 : .3) * GL.zoom, a: 1}; })(),
    all: mob ? globeSlot() : {x: W * .185, y: H * .52, r: Math.min(W * .088, H * .19), a: 1}
  };
  GL.kTo = 0;
  if (rt < H){ GL.mode = 'ret'; const ring = {x: rs.left + rs.width / 2, y: rs.top + rs.height / 2, r: rs.width * .36, a: 1 - smooth(H * .35, H * .8, rt)}; GL.kTo = reduce ? 0 : clamp((retP() - .1) / .86, 0, 1); return GL.kTo > 0 ? toDial(ring, 0, GL.kTo) : ring; }
  /* during the work I'm proudest of it is out of sight */
  if (wt < H){ GL.mode = wt > H * .6 ? 'all' : 'proud'; return {...A.all, y: A.all.y + Math.min(0, wt - H) * .6, a: mob ? 0 : smooth(H * .55, H * .95, wt)}; }
  const k = smooth(0, 1, 1 - (at - H * .5) / (H * .45)); GL.mode = k > .5 ? 'all' : 'map'; return lerpA(A.map, A.all, k);
}
function globeProject(p){
  const c = GL.cam, cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  let x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy; const y = p[1] * cp - z * sp; z = p[1] * sp + z * cp;
  const f = 4 / (4 - z); return [c.x + x * f * c.r, c.y + y * f * c.r, z, f];
}
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${clamp(a, 0, 1).toFixed(3)})`; };
const lookAt = p => [Math.atan2(-p[0], p[2]), clamp(Math.atan2(p[1], Math.hypot(p[0], p[2])), -1.2, 1.2)];
/* the project card nearest the middle of the screen, unless the pointer is on one */
function globeCards(){
  GL.lines = []; if (!mapOpen || GL.mode !== 'all' || innerWidth < 900) return;
  const H = innerHeight; let best = null, bd = 1e9;
  $$('#pcs > li[data-id], #rows > li[data-id]').forEach(li => { if (!li.offsetParent) return; const r = li.getBoundingClientRect(); if (r.bottom < 40 || r.top > H - 40) return;
    const i = P.findIndex(p => p.id === li.dataset.id); if (i < 0) return; const d = Math.abs(r.top + r.height / 2 - H * .5);
    GL.lines.push({i, x: r.left, y0: r.top + 16, y1: r.bottom - 16, el: li}); if (d < bd){ bd = d; best = i; } });
  const hv = GL.hover && GL.hover[0] === 'h' ? +GL.hover.slice(1) : null;
  GL.act = hv != null && GL.lines.some(l => l.i === hv) ? hv : best;
  if (GL.card.i !== GL.act) GL.card = {i: GL.act, t: GL.t};
  GL.lines.forEach(l => l.el.classList.toggle('on-map', l.i === GL.act));
}
/* what is being pointed at: a project, a tool, or nothing */
function globeFocus(){ return GL.mode === 'all' && mapOpen ? GL.act != null ? 'h' + GL.act : null : GL.mode === 'ret' || GL.mode === 'proud' ? null : GL.sel || GL.hover; }
function globeFrame(dt){
  if (!GL.c) return;
  if (GL.w !== innerWidth || GL.h !== innerHeight) globeSize();
  GL.t += dt;
  const m = globeAim(), c = GL.cam, k = 1 - Math.exp(-dt / (GL.boost > 0 ? 120 : GL.kTo > 0 ? 60 : 160));
  GL.boost = Math.max(0, GL.boost - dt);
  if (!c.r || GL.alpha < .02 && GL.boost <= 0){ c.x = m.x; c.y = m.y; c.r = m.r; }
  c.x += (m.x - c.x) * k; c.y += (m.y - c.y) * k; c.r += (m.r - c.r) * k; GL.alpha += (m.a - GL.alpha) * k;
  GL.k += (GL.kTo - GL.k) * (reduce ? 1 : 1 - Math.exp(-dt / 60)); if (Math.abs(GL.kTo - GL.k) < .002) GL.k = GL.kTo;
  GL.ink += ((mapOpen ? smooth(.02, .2, GL.k) : tone === 'paper' ? 0 : 1) - GL.ink) * (1 - Math.exp(-dt / 160));
  dialShow(); globeCards();
  if (mapOpen && GL.mode !== 'map' && MX.sel) mxSelect(null, null);
  const fk = globeFocus(), fn = fk && GL.by[fk];
  let look = GL.look; if (mapOpen && GL.mode === 'all' && fn) look = lookAt(fn.p);
  if (GL.drag){ /* the hand leads */ }
  else if (look){ const d = Math.atan2(Math.sin(look[0] - c.yaw), Math.cos(look[0] - c.yaw)), kg = 1 - Math.exp(-dt / 300); c.yaw += d * kg; c.pitch += (look[1] - c.pitch) * kg; }
  else { if (!reduce && !GL.hover) c.yaw += dt * (.00012 + .0007 * Math.sin(Math.PI * clamp(GL.k, 0, 1))); c.yaw += GL.spin; c.pitch += (-.3 - c.pitch) * .0025; GL.spin *= .975; }
  globeDraw(); retFrame(); proudFrame(dt); v27Frame(dt);
}
/* while the planet is turning into the dial, the real dial waits for it */
let dkNow = '';
function dialShow(){ const end = !mapOpen && GL.mode === 'end' && !reduce, k = reduce || document.documentElement.matches('.travel') && !mapOpen ? 1 : mapOpen ? 0 : GL.k;
  const dk = SLIDE.on ? 1 : end ? 1 - smooth(0, .04, GL.endQ) : smooth(.9, 1, k), dp = end || SLIDE.on ? 1 : smooth(.62, .98, k), v = dk.toFixed(3) + dp.toFixed(3); if (v === dkNow) return; dkNow = v;
  const s = $('#skills').style; s.setProperty('--dk', dk.toFixed(3)); s.setProperty('--dp', dp.toFixed(3)); }
/* at the end of the skills the dial rolls to the right over them, without slipping: it turns by how far it goes over how big it is.
   What it leaves behind is wiped away. Then "shall we talk?" comes up, and the wheel rolls back in, small, to be its round button. */
const TEAL = '#3f8a88';
function rollTo(A, B, e){ const rho = B.r / A.r, r = A.r * Math.pow(rho, e), roll = Math.abs(Math.log(rho)) > 1e-3 ? (B.x - A.x) / A.r * (1 - Math.pow(rho, -e)) / Math.log(rho) : (B.x - A.x) * e / A.r;
  return {x: A.x + (B.x - A.x) * e, y: A.y + (B.y - A.y) * e, r, roll}; }
function wheelAt(p, top){
  const W = innerWidth, H = innerHeight, D = dialAt(top) || {x: -W * .15, y: H / 2, r: H * .55}, R1 = Math.min(H * .42, W * .3), o = rollTo(D, {x: W + R1 * 1.1, y: H * .5, r: R1}, p * (2 - p) * .3 + p * .7);
  return {...o, a: smooth(0, .03, p), land: 0};
}
let goneNow = '';
function skillsGo(k){ const v = k.toFixed(3); if (v === goneNow) return; goneNow = v; const el = $('#skills .dl-stage');
  el.style.opacity = k ? (1 - k).toFixed(3) : ''; el.style.translate = k ? `0 ${(-k * 60).toFixed(1)}px` : ''; el.style.pointerEvents = k > .5 ? 'none' : ''; }
function wheelDraw(x){
  const w = GL.wheel, R = w.r, dt = GL.lastT == null ? 0 : GL.t - GL.lastT; GL.lastT = GL.t;
  GL.idle = (GL.idle || 0) + dt * (.00025 + ($('#contact .ct-big').matches(':hover') ? .0018 : 0)) * smooth(.85, 1, w.land);
  const turn = w.roll + GL.idle - SK.s.f * 13.5 * Math.PI / 180, A = clamp(w.a, 0, 1), small = R < 120;
  if (A < .01 || R < 3 || w.x - R > innerWidth + 4) return;
  x.strokeStyle = rgba('#23252b', .5 * A); x.lineWidth = 1; x.beginPath(); x.arc(w.x, w.y, R, 0, 7); x.stroke();
  if (!small){ x.strokeStyle = rgba('#23252b', .16 * A); x.beginPath(); x.arc(w.x, w.y, R * .885, 0, 7); x.stroke(); }
  const n = R > 180 ? 144 : R > 60 ? 72 : 36, l1 = Math.max(2.5, R * .022), l2 = Math.max(5, R * .05);
  x.strokeStyle = rgba('#23252b', .32 * A); x.lineWidth = small ? 1 : 1.2; x.beginPath();
  for (let k = 0; k < n; k++){ const a = k / n * Math.PI * 2 + turn, long = k % (n / 24) === 0, r0 = R - (long ? l2 : l1), X = Math.cos(a), Y = Math.sin(a); x.moveTo(w.x + X * r0, w.y + Y * r0); x.lineTo(w.x + X * R, w.y + Y * R); } x.stroke();
  /* the skills keep their place on the rim, all in one colour */
  const dot = clamp(R * .018, 2.6, 9) * (small ? 1.15 : 1);
  GL.nodes.forEach(n => { if (n.kind !== 'hub' || n.h >= D.length) return; const a = SK.s.gap(n.h) * 13.5 * Math.PI / 180 + w.roll + GL.idle, X = w.x + Math.cos(a) * R, Y = w.y + Math.sin(a) * R;
    x.globalAlpha = A; x.fillStyle = TEAL; x.strokeStyle = '#f5f4f1'; x.lineWidth = small ? 1.2 : 2; x.beginPath(); x.arc(X, Y, dot, 0, 7); x.fill(); x.stroke(); x.globalAlpha = 1; });
}
function quad(a, m, b, t){ const u = 1 - t; return [0, 1, 2].map(i => u * u * a[i] + 2 * u * t * m[i] + t * t * b[i]); }
function globeDraw(){
  const x = GL.x, c = GL.cam, a0 = GL.alpha; x.setTransform(GL.dpr, 0, 0, GL.dpr, 0, 0);
  if (!mapOpen && GL.mode === 'end' && GL.wheel){ GL.clean = false; x.clearRect(0, 0, GL.w, GL.h); wheelDraw(x); return; }
  GL.lastT = null;
  if (a0 < .01 || c.r < 4){ if (!GL.clean){ x.clearRect(0, 0, GL.w, GL.h); GL.clean = true; } return; }
  GL.clean = false; x.clearRect(0, 0, GL.w, GL.h);
  const mode = mapOpen ? GL.mode : 'page', ret = mode === 'ret', K = GL.k, s = clamp(c.r / 220, .4, 1.4), R = c.r * 1.02;
  /* off: the ring of tools and its links leave first · body: the ball itself, until it is only a rim */
  const pg = FM.on, off = ret ? 0 : 1 - smooth(.02, .22, K), body = pg ? 0 : 1 - smooth(.5, .86, K), aL = a0 * off, aB = a0 * body;
  const focus = globeFocus(), on = focus && GL.by[focus] ? GL.by[focus].nb : null, Q = new Map(GL.nodes.map(n => [n.k, globeProject(n.kind === 'hub' ? hubLive(n) : n.p)]));
  /* far side of the planet: faint dots */
  const D3 = GL.dots, dz = [];
  if (body > .01){ x.fillStyle = rgba('#23252b', .1 * aB);
    for (let i = 0; i < D3.length; i += 3){ const q = globeProject([D3[i], D3[i + 1], D3[i + 2]]); if (q[2] < 0){ const z = 1.1 * s; x.fillRect(q[0] - z / 2, q[1] - z / 2, z, z); } else dz.push(q); } }
  /* the core: a small sphere of lines inside, where the skills live */
  const core = {f: [], b: []}; if (off > .01){ const CR = CORE * .97, sp = GL.t * .00006, put = pts => { for (let i = 1; i < pts.length; i++){ const p = pts[i - 1], q = pts[i]; (p[2] + q[2] >= 0 ? core.f : core.b).push(p[0], p[1], q[0], q[1]); } };
    for (let a = 1; a < 6; a++){ const la = (a / 6 - .5) * Math.PI, ln = []; for (let i = 0; i <= 48; i++){ const o = i / 48 * Math.PI * 2 + sp; ln.push(globeProject([CR * Math.cos(la) * Math.cos(o), CR * Math.sin(la), CR * Math.cos(la) * Math.sin(o)])); } put(ln); }
    for (let m = 0; m < 6; m++){ const o = m / 6 * Math.PI + sp, ln = []; for (let i = 0; i <= 48; i++){ const la = i / 48 * Math.PI * 2; ln.push(globeProject([CR * Math.cos(la) * Math.cos(o), CR * Math.sin(la), CR * Math.cos(la) * Math.sin(o)])); } put(ln); } }
  const ringPass = front => { const L = front ? core.f : core.b; if (!L.length) return; x.lineWidth = .8; x.strokeStyle = rgba('#23252b', (front ? .3 : .1) * aL); x.beginPath(); for (let i = 0; i < L.length; i += 4){ x.moveTo(L[i], L[i + 1]); x.lineTo(L[i + 2], L[i + 3]); } x.stroke(); };
  const link = (e, front) => { const p = e.a.p, q = e.b.p, mid = p.map((v, i) => (v + q[i]) / 2), l = Math.hypot(...mid) || 1, m = mid.map(v => v * .8);
    const pts = [], N = 22; for (let i = 0; i <= N; i++) pts.push(globeProject(quad(p, m, q, i / N)));
    if ((pts.reduce((s, v) => s + v[2], 0) / pts.length >= -.2) !== front) return;
    const lit = on ? on.has(e.a.k) && on.has(e.b.k) : false, al = (on ? (lit ? .85 : .05) : .2) * aL * (front ? 1 : .5);
    x.strokeStyle = rgba(lit ? e.col : '#23252b', al); x.lineWidth = lit ? 1.8 : 1; x.beginPath(); pts.forEach((v, i) => i ? x.lineTo(v[0], v[1]) : x.moveTo(v[0], v[1])); x.stroke();
    if (reduce || (on && !lit)) return;
    const pk = globeProject(quad(p, m, q, (GL.t * (lit ? .00045 : .00022) + e.off) % 1));
    x.fillStyle = rgba(lit ? e.col : '#3f56c7', (lit ? 1 : .5) * aL * (front ? 1 : .4)); x.beginPath(); x.arc(pk[0], pk[1], (lit ? 2.8 : 1.8) * Math.max(s, .7), 0, 7); x.fill(); };
  if (off > .01){ ringPass(false); GL.edges.forEach(e => link(e, false)); }
  /* the planet itself: a soft body that hides what is behind it, and the near dots */
  if (body > .01){ const g = x.createRadialGradient(c.x - R * .35, c.y - R * .4, R * .1, c.x, c.y, R);
    g.addColorStop(0, rgba('#ffffff', .92 * aB)); g.addColorStop(.75, rgba('#eef0f3', .9 * aB)); g.addColorStop(1, rgba('#e8eaee', .9 * aB));
    x.fillStyle = g; x.beginPath(); x.arc(c.x, c.y, R, 0, 7); x.fill(); x.strokeStyle = rgba('#3f56c7', .25 * aB); x.lineWidth = 1; x.stroke();
    dz.forEach(q => { const z = (1 + q[2] * .9) * s * 1.3; x.fillStyle = rgba('#3f56c7', (.12 + .5 * q[2]) * aB); x.fillRect(q[0] - z / 2, q[1] - z / 2, z, z); }); }
  if (off > .01){ ringPass(true); GL.edges.forEach(e => link(e, true)); }
  /* the ring at the end of the map; it ends up being the rim of the dial */
  if (!FM.on && (ret || K > .02)){
    const inA = ret ? 1 : smooth(.02, .3, K), w0 = smooth(.2, .95, K), r1 = c.r * (1 + (ret ? .39 : .25) * (1 - smooth(0, .9, K))), lc = '#23252b', al = inA * (ret ? 1 : 1 - smooth(.93, 1, K)) * Math.abs(GL.ink - .5) * 2 * a0;
    const circle = (r, a) => { x.strokeStyle = rgba(lc, a * al); x.beginPath(); x.arc(c.x, c.y, r, 0, 7); x.stroke(); };
    x.lineWidth = 1; circle(r1, .22 + .28 * w0); if (body < 1) circle(r1 * .885, .18 * w0);
    const turn = (1 - inOut(clamp(K, 0, 1))) * 2.4 - SK.s.f * 13.5 * Math.PI / 180; x.strokeStyle = rgba(lc, (.3 + .05 * w0) * al); x.lineWidth = 1.2; x.beginPath();
    for (let i = 0; i < 144; i++){ const a = i * Math.PI / 72 + turn, r0 = r1 * (i % 6 ? .978 : .95), X = Math.cos(a), Y = Math.sin(a); if (c.x + X * r1 < -20) continue; x.moveTo(c.x + X * r0, c.y + Y * r0); x.lineTo(c.x + X * r1, c.y + Y * r1); } x.stroke();
    if (ret){ x.strokeStyle = rgba(GL.ink > .5 ? '#3f8a88' : '#b4694f', al * (1 - smooth(.9, 1, K))); x.lineWidth = 4; x.beginPath(); x.arc(c.x, c.y, r1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * retP()); x.stroke(); }
  }
  /* beacons and tools, back to front. On the way to the dial the beacons go to its rim, one for each skill */
  const order = GL.nodes.slice().sort((a, b) => Q.get(a.k)[2] - Q.get(b.k)[2]), fly = smooth(.34, .84, K);
  order.forEach(n => { let q = Q.get(n.k); const hub = n.kind === 'hub', back = hub && q[2] < 0, dim = on && !on.has(n.k); if (!hub && off < .01) return;
    let al = (dim ? .2 : 1) * (hub ? a0 * (mapOpen ? 1 - smooth(.92, 1, K) : pg ? 1 - smooth(0, .2, K) : 1) : aL) * (back ? .25 + .75 * fly : 1);
    if (hub && FM.on && fly > 0) al *= 1 - smooth(0, .5, fly); else if (hub && fly > 0){ const g = n.h < D.length ? SK.s.gap(n.h) : 9, a = g * 13.5 * Math.PI / 180, r1 = c.r * (1 + .1 * (1 - fly)); if (Math.abs(g) > 3.9) al *= 1 - smooth(.2, .7, fly); else q = [q[0] + (c.x + Math.cos(a) * r1 - q[0]) * fly, q[1] + (c.y + Math.sin(a) * r1 - q[1]) * fly, 1, 1]; }
    const r = (hub ? n.soon ? 5 : 6.5 : 3.2) * Math.max(s, .75) * q[3];
    if (hub && !n.soon && !back && !reduce && !fly){ const ph = (GL.t * .0007 + n.h * .37) % 1; x.strokeStyle = rgba(n.col, (1 - ph) * .6 * al); x.lineWidth = 1.5; x.beginPath(); x.arc(q[0], q[1], r + ph * 16 * s, 0, 7); x.stroke(); }
    x.globalAlpha = clamp(al, 0, 1); x.fillStyle = n.soon ? '#f5f4f1' : hub && fly > 0 ? hexMix(n.col, TEAL, fly) : n.col; /* on the dial every skill has the same colour */ x.strokeStyle = n.soon ? '#a3a6ad' : '#ffffff'; x.lineWidth = n.soon ? 1.4 : 2; if (n.soon) x.setLineDash([2, 2]);
    x.beginPath(); x.arc(q[0], q[1], r, 0, 7); x.fill(); x.stroke(); x.setLineDash([]);
    if (n.k === focus){ x.strokeStyle = n.col; x.lineWidth = 1.5; x.beginPath(); x.arc(q[0], q[1], r + 6, 0, 7); x.stroke(); } x.globalAlpha = 1; });
  if (mode === 'all') loom(x, Q, a0);
  if (off > .02 && mode !== 'proud') globeNames(x, mode, Q, order, focus, on, aL);
}
/* from the beacon to its card: one thread opens into many, they weave the card's edge, and data keeps running along them */
function loom(x, Q, a0){
  const l = GL.lines.find(l => l.i === GL.act), n = l && GL.by['h' + l.i]; if (!n) return;
  const q = Q.get(n.k), T = reduce ? 9999 : GL.t - GL.card.t, N = 15, ox = GL.cam.x + GL.cam.r * 1.5;
  for (let i = 0; i < N; i++){ const v = i / (N - 1), y = l.y0 + (l.y1 - l.y0) * v, u = 1 - Math.pow(1 - clamp((T - 200 - Math.abs(v - .5) * 360) / 620, 0, 1), 3); if (u <= 0) continue;
    const wv = reduce ? 0 : Math.sin(GL.t * .0011 + i * .8) * 5, ym = q[1] + (y - q[1]) * .12 + (v - .5) * 16 + wv, B = [[q[0], q[1]], [ox, ym], [ox + (l.x - ox) * .45, y + wv * .4], [l.x, y]];
    const at = t => { const m = 1 - t; return [0, 1].map(k => m * m * m * B[0][k] + 3 * m * m * t * B[1][k] + 3 * m * t * t * B[2][k] + t * t * t * B[3][k]); };
    x.strokeStyle = rgba(n.col, (.3 + .45 * (1 - Math.abs(v - .5) * 2)) * a0); x.lineWidth = 1.1; x.beginPath(); for (let j = 0; j <= 22; j++){ const p = at(j / 22 * u); j ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.stroke();
    x.fillStyle = rgba(n.col, a0); if (u >= 1) x.fillRect(l.x - 2, y - 3, 4, 6);
    if (!reduce){ const p = at(u < 1 ? u : (GL.t * .00034 * (1 + (i * 7 % 5) * .12) + i * .383) % 1); x.beginPath(); x.arc(p[0], p[1], u < 1 ? 2.6 : 2, 0, 7); x.fill(); } }
}
/* names: the one in hand, the ones joined to it and the rest. If two would touch, only the first is written */
function globeNames(x, mode, Q, order, focus, on, a0){
  const c = GL.cam, showAll = mode !== 'all', big = c.r > 150, mob = innerWidth < 900, boxes = [];
  const keep = sel => { const el = $(sel); if (!el || !el.offsetParent && el.id !== 'mxPanel') return; const b = el.getBoundingClientRect(); if (b.width && b.height) boxes.push([b.left - 8, b.top - 8, b.width + 16, b.height + 16]); };
  keep('#nav'); if (GL.peek != null && mode === 'map') keep('#mxPeek');
  if (mode === 'page') keep('#index .gr-head');
  if (mode === 'map'){ keep('.at-side'); if (mapEl.classList.contains('sel')) keep('#mxPanel'); keep('.mx-ctl'); }
  if (mode === 'all'){ keep('#pcs'); keep('#rows'); keep('#atAll .wrap > .h2'); keep('#atAll .at-pp'); keep('#allMode'); }
  const rank = n => n.k === focus ? 0 : on && on.has(n.k) ? 1 : n.kind === 'hub' ? n.soon ? 4 : 2 : 3; x.textBaseline = 'middle';
  order.slice().sort((a, b) => rank(a) - rank(b) || Q.get(b.k)[2] - Q.get(a.k)[2]).forEach(n => { const q = Q.get(n.k), hub = n.kind === 'hub', lit = on ? on.has(n.k) : false;
    if (!hub && !(n.k === focus || lit && focus && GL.by[focus] && GL.by[focus].kind === 'hub')) return;
    if (!showAll && !lit || mob && mode === 'page' && !hub && !lit || !hub && !lit && q[2] < -.6 || hub && !lit && q[2] < -.1) return;
    const al = (on && !lit ? .2 : 1) * (hub && q[2] < 0 ? .5 : 1) * a0, right = q[0] >= c.x;
    x.textAlign = right ? 'left' : 'right';
    if (hub){ x.font = `${n.soon ? 600 : 800} ${big ? n.soon ? 13 : 15 : 12.5}px ${SANS}`; x.fillStyle = rgba(n.soon ? '#6b6e78' : '#23252b', al); }
    else { x.font = `${lit ? 600 : 500} ${big ? 12.5 : 11.5}px ${SANS}`; x.fillStyle = rgba(lit && focus ? GL.by[focus].col : '#23252b', al * (lit ? 1 : .75)); }
    const tx = q[0] + (right ? 12 : -12), ty = q[1], tw = x.measureText(n.label).width, bx = right ? tx : tx - tw, bh = hub ? 18 : 14;
    if (bx < 6 || bx + tw > innerWidth - 6 || boxes.some(b => bx < b[0] + b[2] + 6 && bx + tw + 6 > b[0] && ty - bh / 2 < b[1] + b[3] && ty + bh / 2 > b[1])) return;
    boxes.push([bx, ty - bh / 2, tw, bh]); x.lineJoin = 'round'; x.lineWidth = 4; x.strokeStyle = rgba('#f5f4f1', al * .9); x.strokeText(n.label, tx, ty); x.fillText(n.label, tx, ty); });
}
/* the node under a point, if any */
function globePick(px, py, tools){
  let best = null, bd = 18 * 18;
  GL.nodes.forEach(n => { if (n.kind !== 'hub' && !tools) return; const q = globeProject(n.p); if (n.kind === 'hub' ? q[2] < -.05 : q[2] < -.6) return; const d = (q[0] - px) ** 2 + (q[1] - py) ** 2; if (d < bd){ bd = d; best = n; } });
  return best;
}
function globeLook(k){ const n = k && GL.by && GL.by[k]; GL.look = n ? lookAt(n.p) : null; }
function globeSel(k){ GL.sel = k; globeLook(k); }
/* hands on: on the page a hover lights links; in the map you can turn it, point and pick */
(() => {
  const g = $('#graph');
  const onPlanet = e => Math.hypot(e.clientX - GL.cam.x, e.clientY - GL.cam.y) < GL.cam.r * 1.7;
  g.addEventListener('pointermove', e => { if (mapOpen) return; const n = globePick(e.clientX, e.clientY); GL.hover = n ? n.k : null; g.style.cursor = onPlanet(e) ? 'pointer' : 'default'; }, {passive: true});
  $('#index .wrap').addEventListener('click', e => { if (!mapOpen && !onPlanet(e)) e.stopPropagation(); }, true);
  g.addEventListener('pointerleave', () => { if (!mapOpen) GL.hover = null; });
  const v = $('#mxView');
  v.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); window.getSelection?.().removeAllRanges();
    GL.drag = {x: e.clientX, y: e.clientY, yaw: GL.cam.yaw, pitch: GL.cam.pitch, moved: false, lx: e.clientX}; GL.look = null; v.setPointerCapture?.(e.pointerId); });
  v.addEventListener('pointermove', e => {
    const d = GL.drag;
    if (d){ const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.abs(dx) + Math.abs(dy) > 10) d.moved = true;
      GL.cam.yaw = d.yaw + dx * .006; GL.cam.pitch = clamp(d.pitch - dy * .005, -1.45, 1.45); GL.spin = (e.clientX - d.lx) * .0006; d.lx = e.clientX; mapEl.classList.add('grab'); return; }
    const n = globePick(e.clientX, e.clientY); GL.hover = n ? n.k : null; v.style.cursor = n || GL.cam && Math.hypot(e.clientX - GL.cam.x, e.clientY - GL.cam.y) < GL.cam.r * (CORE + .08) ? 'pointer' : '';
    if (!GL.sel && n && n.kind === 'hub') mxPeek(n.h); else if (!n) mxPeek(null);
  }, {passive: true});
  const up = e => { const d = GL.drag; if (!d) return; GL.drag = null; mapEl.classList.remove('grab');
    if (d.moved) return; const n = globePick(e.clientX, e.clientY, true);
    if (!n){ const inCore = GL.cam && Math.hypot(e.clientX - GL.cam.x, e.clientY - GL.cam.y) < GL.cam.r * (CORE + .08);
      /* a click in the middle goes inside the planet, to the core; another one comes back out */
      if (inCore && GL.zoom < 1.6){ gsap.to(GL, {zoom: 2.3, duration: 1.1, ease: 'power3.inOut', overwrite: true}); return; }
      if (GL.zoom > 1.2) gsap.to(GL, {zoom: 1, duration: .9, ease: 'power3.inOut', overwrite: true}); mxSelect(null, null); return; }
    n.kind === 'hub' ? mxSelect(n.h, null) : mxSelect(null, n.t); };
  v.addEventListener('pointerup', up); v.addEventListener('pointercancel', () => { GL.drag = null; mapEl.classList.remove('grab'); });
  v.addEventListener('pointerleave', () => { if (!GL.drag){ GL.hover = null; mxPeek(null); } });
  v.addEventListener('wheel', e => { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); GL.zoom = clamp(GL.zoom * Math.exp(-e.deltaY * .002), .6, 2.4); }, {passive: false});
})();

/* ============ the map page: a bigger map you can move around, the work I'm proudest of and the skills behind it ============ */
let mapOpen = false, atPushed = false;
const MX = {s: 1, x: 0, y: 0, fit: 1, sel: null};
const atlasEl = $('#atlas'), mxView = $('#mxView'), mxWorld = $('#mxWorld'), mapEl = $('#mapx');
let lkT = 0; const mxPaint = () => { mxWorld.style.transform = `translate(${MX.x}px,${MX.y}px) scale(${MX.s})`; clearTimeout(lkT); lkT = setTimeout(() => { if (mapOpen) atLinks(); }, 120); };
function buildMap(){
  const tall = mxView.clientWidth < mxView.clientHeight * .9, L = graphLayout(tall, true);
  $('#mxSvg').setAttribute('viewBox', `0 0 ${L.W} ${L.H}`); $('#mxSvg').innerHTML = L.svg; $('#mxLab').innerHTML = L.lab;
  mxWorld.style.width = L.W + 'px'; mxWorld.style.height = L.H + 'px';
  MXG = {...L, root: mapEl, tall};
  $('#atLegend').innerHTML = REG.map(r => { const l = P.map((p, i) => [p, i]).filter(([p]) => regOf(p) === r); return l.length ? `<section><h3>${esc(r[lang] || r.en)}</h3><ol>${l.map(([p, i]) => `<li><button type="button" class="lg${p.status === 'free' ? ' soon' : ''}" data-lh="${i}" style="${vars(p)}"><i></i><b>${esc(short(p))}</b><span>${esc(status(p))}</span></button></li>`).join('')}</ol></section>` : ''; }).join('');
  $('#atTools').innerHTML = `<span class="ul">${esc(t('at.toolsh'))}</span><div class="lg-tools">${L.T.map((tl, j) => `<button type="button" data-t="${j}">${esc(tl.name)}<sup>${tl.hs.length}</sup></button>`).join('')}</div>`;
}
function mxFitVals(){ const w = mxView.clientWidth, h = mxView.clientHeight - (innerWidth > 900 ? 64 : 90), s = Math.min(w / MXG.W, h / MXG.H) * .92; return {s, x: (w - MXG.W * s) / 2, y: (h - MXG.H * s) / 2}; }
function mxTo(v, dur = .9){ gsap.killTweensOf(MX); if (reduce || !dur){ Object.assign(MX, v); mxPaint(); return; } gsap.to(MX, {...v, duration: dur, ease: 'expo.inOut', onUpdate: mxPaint}); }
function mxZoomAt(px, py, f, dur = 0){ const s = clamp(MX.s * f, MX.fit * .7, MX.fit * 4.5); mxTo({s, x: px - (px - MX.x) * s / MX.s, y: py - (py - MX.y) * s / MX.s}, dur); }
function mxPanel(html){
  const pn = $('#mxPanel'); mapEl.classList.toggle('sel', !!html);
  if (!html){ pn.innerHTML = ''; return; }
  pn.innerHTML = `<button type="button" class="mx-x" aria-label="${esc(t('ui.close'))}"><i></i></button>` + html; rollify(pn);
  if (!reduce) gsap.from(pn.children, {y: 26, opacity: 0, duration: .7, ease: 'expo.out', stagger: .04});
}
function mxSelect(h, tt){
  globeSel(h != null ? 'h' + h : tt != null ? 't' + tt : null);
  const G = MXG; MX.sel = h != null ? 'h' + h : tt != null ? 't' + tt : null; mxPeek(null);
  graphFocus(G, h, tt);
  if (h == null && tt == null){ mxPanel(''); const f = mxFitVals(); MX.fit = f.s; mxTo(f); return; }
  const node = h != null ? G.hubs[h] : G.T[tt], w = mxView.clientWidth, vh2 = mxView.clientHeight, m = innerWidth < 900;
  const s = MX.fit * (h != null ? 1.9 : 1.6), ax = m ? w / 2 : w * .36, ay = m ? vh2 * .28 : vh2 / 2;
  mxTo({s, x: ax - node.x * s, y: ay - node.y * s});
  if (h != null){
    const hb = G.hubs[h];
    if (hb.soon) return mxPanel(`<p class="mx-ref" style="${vars(hb.p)}"><i></i>${esc(regOf(hb.p)[lang])} · ${esc(status(hb.p))}</p><h3>${esc(short(hb.p))}</h3><p class="mx-a">${esc(pt(hb.p).a)}</p>`);
    const p = hb.p, d = pt(p), tl = G.T.map((x, j) => x.hs.includes(h) ? `<button type="button" data-mt="${j}">${esc(x.name)}</button>` : '').join('');
    const fi = FEAT().indexOf(p);
    return mxPanel(`<p class="mx-ref" style="${vars(p)}"><i></i>${esc(regOf(p)[lang])} · ${esc(d.type)} · ${esc(status(p))}</p>
      <h3>${esc(short(p))}</h3><div class="mx-shot" style="${vars(p)}">${art(p.shots[0], th(p).art)}</div><p class="mx-q">${esc(d.q)}</p><p class="mx-a">${esc(d.a)}</p>
      <span class="ul">${esc(t('gr.tools'))}</span><div class="pills mx-pills">${tl}</div>
      <div class="mx-go"><button class="btn btn-ink btn-big" type="button" data-open="${p.id}"><span>${esc(t('work.open'))}</span>${ARROW}</button>${fi >= 0 ? `<button class="btn btn-line btn-big" type="button" data-tofeat="${fi}"><span>${esc(t('gr.tofeat'))}</span>${ARROW}</button>` : ''}</div>`);
  }
  const used = G.T[tt].hs.map(i => { const p = G.hubs[i].p; return `<li><button type="button" data-mh="${i}" style="${vars(p)}"><i></i><b>${esc(short(p))}</b><span>${esc(pt(p).type)} · ${esc(status(p))}</span></button></li>`; }).join('');
  mxPanel(`<span class="ul">${esc(t('idx.tools'))}</span><h3>${esc(G.T[tt].name)}</h3><span class="ul">${esc(t('gr.used'))}</span><ul class="mx-used">${used}</ul>`);
}
/* a small card with the project's picture, next to the node under the pointer */
function mxPeek(h){
  const pk = $('#mxPeek');
  if (h == null || !MXG || MX.sel){ gsap.to(pk, {opacity: 0, scale: .9, duration: .25, overwrite: true}); return; }
  const hb = MXG.hubs[h]; if (!hb || hb.soon) return;
  const p = hb.p, q = globeProject(GL.by['h' + h].p), vr = mxView.getBoundingClientRect(), x = q[0] - vr.left, y = q[1] - vr.top, w = mxView.clientWidth, left = x > w * .6;
  pk.innerHTML = `<div class="pk-win" style="${vars(p)}">${art(p.shots[1] || p.shots[0], th(p).art)}</div><p><b>${esc(short(p))}</b><span>${esc(status(p))} · ${p.year}</span></p>`;
  gsap.set(pk, {x: left ? x - 280 : x + 26, y: clamp(y - 90, 10, mxView.clientHeight - 220)});
  gsap.to(pk, {opacity: 1, scale: 1, duration: .35, ease: 'power3.out', overwrite: true});
}
$('#mxPanel').addEventListener('click', e => {
  const x = e.target.closest('.mx-x, [data-mh], [data-mt], [data-tofeat]'); if (!x) return;
  if (x.matches('.mx-x')) return mxSelect(null, null);
  if (x.dataset.mh != null) return mxSelect(+x.dataset.mh, null);
  if (x.dataset.mt != null) return mxSelect(null, +x.dataset.mt);
  const fi = +x.dataset.tofeat; prGo(fi); atScroll('#work');
});
['#atLegend', '#atTools'].forEach(sel => $(sel).addEventListener('click', e => { const a = e.target.closest('[data-lh]'), b = e.target.closest('[data-t]'); if (a) mxSelect(+a.dataset.lh, null); else if (b) mxSelect(null, +b.dataset.t); }));
['#atLegend', '#atTools'].forEach(sel => $(sel).addEventListener('pointerover', e => { if (MX.sel) return; const a = e.target.closest('[data-lh]'), b = e.target.closest('[data-t]');
  if (a){ graphFocus(MXG, +a.dataset.lh, null); mxPeek(+a.dataset.lh); GL.hover = 'h' + a.dataset.lh; } else if (b){ graphFocus(MXG, null, +b.dataset.t); GL.hover = 't' + b.dataset.t; } }));
['#atLegend', '#atTools'].forEach(sel => $(sel).addEventListener('pointerleave', () => { GL.hover = null; if (!MX.sel){ graphFocus(MXG, null, null); mxPeek(null); } }));
/* drag to pan, pinch or ctrl + wheel to zoom, tap to pick */
const ptrs = new Map(); let drag = null;
mxView.addEventListener('pointerdown', e => {
  if (e.target.closest('.mx-ctl')) return;
  ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY}); mxView.setPointerCapture(e.pointerId); gsap.killTweensOf(MX);
  if (ptrs.size === 1) drag = {x: e.clientX, y: e.clientY, ox: MX.x, oy: MX.y, moved: 0, target: e.target};
  else if (ptrs.size === 2){ const [a, b] = [...ptrs.values()]; drag = {pinch: Math.hypot(a.x - b.x, a.y - b.y), s: MX.s, moved: 99}; }
  mapEl.classList.add('grab');
});
mxView.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId) || !drag) return; ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY});
  if (drag.pinch && ptrs.size === 2){ const [a, b] = [...ptrs.values()], r = mxView.getBoundingClientRect(), dd = Math.hypot(a.x - b.x, a.y - b.y);
    mxZoomAt((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, drag.s * dd / drag.pinch / MX.s); return; }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
  if (drag.moved > 4){ MX.x = drag.ox + dx; MX.y = drag.oy + dy; mxPaint(); mxPeek(null); }
});
const endPtr = e => {
  ptrs.delete(e.pointerId); if (ptrs.size) return; mapEl.classList.remove('grab');
  const d = drag; drag = null; if (!d || d.moved > 6 || e.type === 'pointercancel') return;
  const tg = d.target, hb = tg.closest && tg.closest('.g-hub, .g-n, .g-c'), tl = tg.closest && tg.closest('.g-tool, .g-tn');
  if (hb) mxSelect(+hb.dataset.h, null); else if (tl) mxSelect(null, +tl.dataset.t); else if (MX.sel) mxSelect(null, null);
};
mxView.addEventListener('pointerup', endPtr); mxView.addEventListener('pointercancel', endPtr);
mxView.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const r = mxView.getBoundingClientRect(); mxZoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * .004)); }, {passive: false});
mxView.addEventListener('pointerover', e => { if (MX.sel || drag) return; const a = e.target.closest('.g-hub:not(.soon), .g-n:not(.soon)'), b = e.target.closest('.g-tool, .g-tn');
  if (a){ graphFocus(MXG, +a.dataset.h, null); mxPeek(+a.dataset.h); } else if (b){ graphFocus(MXG, null, +b.dataset.t); mxPeek(null); } else { graphFocus(MXG, null, null); mxPeek(null); } });
mxView.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const a = e.target.closest('.g-hub'), b = e.target.closest('.g-tool'); if (!a && !b) return; e.preventDefault(); a ? mxSelect(+a.dataset.h, null) : mxSelect(null, +b.dataset.t); });
const mxCenter = f => mxZoomAt(mxView.clientWidth / 2, mxView.clientHeight / 2, f, .6);
$('#mxIn').addEventListener('click', () => { gsap.killTweensOf(GL); GL.zoom = clamp(GL.zoom * 1.25, .6, 2.4); });
$('#mxOut').addEventListener('click', () => { gsap.killTweensOf(GL); GL.zoom = clamp(GL.zoom / 1.25, .6, 2.4); });
$('#mxFit').addEventListener('click', () => { gsap.killTweensOf(GL); GL.zoom = 1; mxSelect(null, null); });

/* the skills behind the projects, with where each one was used */
function buildAtlas(){ if (mapOpen) buildMap(); }
function atScroll(sel){ const el = $(sel); if (!el) return; const y = el.getBoundingClientRect().top - atlasEl.getBoundingClientRect().top + atlasEl.scrollTop - 70;
  reduce ? atlasEl.scrollTop = y : gsap.to(atlasEl, {scrollTop: y, duration: 1.2, ease: 'expo.inOut'}); }
function openAtlas(where, h, from){
  if (mapOpen || busy || flying) return;
  if (talkOpen) return closeTalk(() => openAtlas(where, h));
  mapOpen = true; lastFocus = document.activeElement; hideTag(); graphFocus(GR, null, null);
  atlasEl.hidden = false; atlasEl.scrollTop = 0; lock(true); nav.classList.add('hide'); document.documentElement.classList.add('atlas');
  const tall = mxView.clientWidth < mxView.clientHeight * .9; if (!MXG || MXG.tall !== tall) buildMap();
  MX.sel = null; mxPanel(''); graphFocus(MXG, null, null); const f = mxFitVals(); MX.fit = f.s; Object.assign(MX, f); mxPaint(); segsMove(); atIndexUpd();
  try { if (location.hash !== '#mapa'){ history.pushState({atlas: 1}, '', '#mapa'); atPushed = true; } } catch(err) {}
  $('#atBack').focus({preventScroll: true, focusVisible: false});
  const after = () => { if (where === 'proud') atScroll('#work'); else if (h != null) mxSelect(h, null); atLinks(); };
  if (reduce){ after(); return; }
  gsap.set(atlasEl, {opacity: 0}); gsap.set($$('.at-side, .mx-ctl, .mx-tools, .at-down, .at-home, .at-index'), {opacity: 0});
  if (!FM.on){ GL.boost = 1400; GL.spin = .05; } GL.zoom = 1;
  gsap.to('main', {opacity: 0, duration: .6, ease: 'power2.inOut'});
  gsap.to(atlasEl, {opacity: 1, duration: .6, ease: 'power2.inOut', delay: .15});
  setTimeout(() => {
    if (!mapOpen) return; $('main').style.visibility = 'hidden'; gsap.set('main', {clearProps: 'opacity'});
    gsap.fromTo($$('.at-side, .mx-ctl, .mx-tools, .at-down, .at-home, .at-index'), {opacity: 0, y: 20}, {opacity: 1, y: 0, duration: .8, ease: 'expo.out', stagger: .06, clearProps: 'transform'});
    after(); }, 700);
}
function closeAtlas(then){
  if (!mapOpen || flying) return; setFull(false); mapOpen = false; $('main').style.visibility = ''; nav.classList.remove('hide'); document.documentElement.classList.remove('atlas'); mxPeek(null);
  /* going somewhere else: going back in the history would bring the old scroll position with it */
  if (atPushed){ atPushed = false; try { typeof then === 'function' ? history.replaceState(null, '', location.pathname + location.search) : history.back(); } catch(err) {} }
  const done = () => { atlasEl.hidden = true; lock(false); if (typeof then === 'function') then(); else lastFocus?.focus?.({preventScroll: true}); };
  if (reduce || !GR) return done();
  if (!FM.on){ GL.boost = 1400; GL.spin = -.05; } GL.sel = null; GL.look = null; GL.hover = null;
  gsap.fromTo('main', {opacity: 0}, {opacity: 1, duration: .7, ease: 'power2.inOut', delay: .1, clearProps: 'opacity'});
  gsap.to(atlasEl, {opacity: 0, duration: .5, ease: 'power2.inOut', onComplete: () => { gsap.set(atlasEl, {clearProps: 'opacity'}); done(); }});
}
addEventListener('popstate', () => { if (mapOpen && location.hash !== '#mapa'){ atPushed = false; closeAtlas(); } });
$('#atBack').addEventListener('click', () => closeAtlas());
$$('.at-nav a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); atScroll(a.getAttribute('href')); }));
document.addEventListener('click', e => { const a = e.target.closest('[data-atlas]'); if (!a) return; e.preventDefault(); if (mapOpen) return; openAtlas(a.dataset.atlas || 'full', null, a); });

/* ============ into the map and back: the graph on the page itself lifts off, turns a little like a globe
   and grows into the big map; going back it shrinks into its place again ============ */
const flyG = document.createElement('div'); flyG.className = 'flyg'; flyG.innerHTML = '<div class="flyg-bg"></div>'; document.body.appendChild(flyG);
let flying = false;
function graphClone(){
  const old = GR ? GR.p : 1; graphProg(1);
  const g = $('#graph'), c = g.cloneNode(true); graphProg(old);
  c.removeAttribute('id'); $$('[id]', c).forEach(e => e.removeAttribute('id')); c.classList.add('flyg-g'); c.classList.remove('focus');
  const r = g.getBoundingClientRect(); c.style.width = r.width + 'px'; c.style.height = r.height + 'px';
  return {c, w: r.width, h: r.height, r};
}
const inView = r => r && r.width > 40 && r.bottom > 40 && r.top < vh - 40;
const fitBox = (w, h, R) => { const s = Math.min(R.width / w, R.height / h); return {x: R.left + (R.width - w * s) / 2, y: R.top + (R.height - h * s) / 2, scale: s}; };
function flipIn(from, done){
  const G = graphClone(), bg = flyG.firstChild; flyG.appendChild(G.c); flyG.style.display = 'block'; flying = true;
  const fr = inView(G.r) ? G.r : (() => { const r = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null, cx = r && r.width ? r.left + r.width / 2 : vw / 2, cy = r && r.width ? r.top + r.height / 2 : vh / 2; return {left: cx - 30, top: cy - 20, width: 60, height: 40}; })();
  const a = fitBox(G.w, G.h, fr), b = fitBox(G.w, G.h, $('#mxSvg').getBoundingClientRect());
  gsap.set(G.c, {x: a.x, y: a.y, scale: a.scale, transformOrigin: '0 0', opacity: inView(G.r) ? 1 : 0});
  gsap.set(bg, {opacity: 0});
  if (inView(G.r)) $('#graph').style.visibility = 'hidden';
  const tl = gsap.timeline({onComplete: () => {
    gsap.to(atlasEl, {opacity: 1, duration: .45, ease: 'power1.out'});
    gsap.to(G.c, {opacity: 0, duration: .45, ease: 'power1.out', onComplete: () => { drop(G.c); flyG.style.display = 'none'; flying = false; $('#graph').style.visibility = ''; done(); }}); }});
  tl.to(bg, {opacity: 1, duration: .55, ease: 'power2.inOut'}, 0)
    .to(G.c, {opacity: 1, duration: .3}, 0)
    .to(G.c, {x: b.x, y: b.y, scale: b.scale, duration: 1.25, ease: 'expo.inOut'}, .05)
    .to(G.c, {keyframes: {rotationY: [0, -16, 6, 0], rotationX: [0, 10, -3, 0]}, duration: 1.3, ease: 'sine.inOut'}, 0)
    .fromTo($$('.g-hub, .g-tool', G.c), {'--ty': '0px'}, {'--ty': '-10px', duration: .5, yoyo: true, repeat: 1, ease: 'sine.inOut', stagger: .015}, .2);
}
function flipOut(done){
  const G = graphClone(), bg = flyG.firstChild; flyG.appendChild(G.c); flyG.style.display = 'block'; flying = true;
  const mr = $('#mxSvg').getBoundingClientRect(), a = fitBox(G.w, G.h, inView(mr) ? mr : {left: vw * .3, top: vh * .3, width: vw * .4, height: vh * .4});
  const to = inView(G.r) ? G.r : {left: vw / 2 - 30, top: vh / 2 - 20, width: 60, height: 40}, b = fitBox(G.w, G.h, to);
  gsap.set(G.c, {x: a.x, y: a.y, scale: a.scale, transformOrigin: '0 0', opacity: 0}); gsap.set(bg, {opacity: 1});
  if (inView(G.r)) $('#graph').style.visibility = 'hidden';
  const tl = gsap.timeline({onComplete: () => { drop(G.c); flyG.style.display = 'none'; flying = false; $('#graph').style.visibility = ''; }});
  tl.to(atlasEl, {opacity: 0, duration: .35, ease: 'power1.in', onComplete: done}, 0)
    .to(G.c, {opacity: 1, duration: .35}, 0)
    .to(G.c, {x: b.x, y: b.y, scale: b.scale, duration: 1.15, ease: 'expo.inOut'}, .2)
    .to(G.c, {keyframes: {rotationY: [0, 14, -5, 0], rotationX: [0, -8, 2, 0]}, duration: 1.2, ease: 'sine.inOut'}, .15)
    .to(bg, {opacity: 0, duration: .5, ease: 'power2.inOut'}, .95)
    .to(G.c, {opacity: inView(G.r) ? 1 : 0, duration: .3}, 1.05);
}

/* ============ the end of the map: the planet waits in a ring; as you go on down it rolls to the left and becomes
   the dial of skills. It only depends on where the scroll is, so you can stop halfway or go back at any moment. ============ */
let landing = false;
function retFrame(){
  if (reduce) return; const k = GL.k, r = $('#atRet'), ink = $('#retInk') || document.body.appendChild(Object.assign(document.createElement('div'), {id: 'retInk', className: 'ret-ink'}));
  const dress = on => { nav.classList.toggle('inked', on); $('#atIndex').classList.toggle('inked', on); };
  /* at the end of the map the curtain of lines takes you to the skills: no half-way picture */
  if (FM.on && mapOpen && GL.mode === 'ret' && !FM.retGo && !busy && r.getBoundingClientRect().top < innerHeight * .55){ FM.retGo = true; GL.kTo = 0; const num = $('#nav [data-sec=skills] sup');
    fmSweep(`<b>${num ? num.textContent : ''}</b><span>${esc(t('s.skills'))}</span>`, 1, () => { GL.k = 1; landSkills(); }, () => { FM.retGo = false; }, atlasEl); return; }
  if (FM.retGo) return;
  if (!mapOpen || GL.mode !== 'ret'){ if (r.dataset.k){ delete r.dataset.k; dress(false); r.style.setProperty('--o', 1); ink.style.clipPath = 'circle(0px at 50% 50%)'; } return; }
  r.dataset.k = 1; r.style.setProperty('--o', (1 - smooth(.02, .2, k)).toFixed(3));
  const x = GL.cam.x, y = GL.cam.y, full = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 1.02, r0 = GL.cam.r * 1.39 * smooth(0, .12, k), e = smooth(.03, .6, k) ** 2;
  ink.style.clipPath = `circle(${(r0 + Math.max(0, full - r0) * e).toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`; dress(!FM.on && e > .62);
  if (retP() > .985 && k > .97) landSkills();
}
/* the last step: the page is already waiting at the skills with the same drawing in the same place, so the change can't be seen */
function landSkills(){
  if (!mapOpen || landing) return; landing = true; mapOpen = false; mxPeek(null); if (FM.on) fmLand();
  $('main').style.visibility = ''; nav.classList.remove('hide', 'inked'); $('#atIndex').classList.remove('inked'); document.documentElement.classList.remove('atlas');
  if (atPushed){ atPushed = false; try { history.replaceState(null, '', location.pathname + location.search); } catch(err) {} }
  GL.sel = GL.look = GL.hover = null; atlasEl.hidden = true; lock(false); lenis?.resize?.(); const y = $('#skills').getBoundingClientRect().top + scrollY;
  lenis ? lenis.scrollTo(y, {immediate: true, force: true}) : window.scrollTo(0, y);
  setTone('ink', true); delete $('#atRet').dataset.k; $('#retInk').style.clipPath = 'circle(0px at 50% 50%)'; $('#atRet').style.setProperty('--o', 1); movePill('skills'); GL.k = GL.kTo = GL.ink = GL.alpha = 1; SK.s.t = 0;
  /* what is left of the push doesn't carry on through the page */
  let last = 0; const hold = e => { last = performance.now(); e.preventDefault(); }; addEventListener('wheel', hold, {passive: false}); addEventListener('touchmove', hold, {passive: false}); lenis?.stop();
  const t0 = performance.now(), end = () => { const n = performance.now(); if (n - t0 < 800 || n - last < 180 && n - t0 < 2000) return setTimeout(end, 60); removeEventListener('wheel', hold); removeEventListener('touchmove', hold); landing = false; if (!talkOpen && !caseOpen && !mapOpen) lenis?.start(); };
  setTimeout(end, 800);
  gsap.fromTo(['#dlNames', '.dl-hub', '.dl-what', '.dl-demo', '.dl-bar', '.dl-how', '.dl-foot', '.dl-go'], {opacity: 0}, {opacity: 1, duration: .7, ease: 'power2.out', stagger: .05, overwrite: 'auto', clearProps: 'opacity'});
}
$('#atBack2').addEventListener('click', () => { if (reduce) return closeAtlas(() => jump($('#skills'))); gsap.to(atlasEl, {scrollTop: atlasEl.scrollHeight - atlasEl.clientHeight, duration: 2.6, ease: 'power1.inOut'}); });
atlasEl.addEventListener('wheel', () => gsap.killTweensOf(atlasEl, 'scrollTop'), {passive: true}); atlasEl.addEventListener('touchstart', () => gsap.killTweensOf(atlasEl, 'scrollTop'), {passive: true});

/* ============ the card: tools that say where they were used ============ */
function toolInfo(name){
  const ps = P.filter(p => p.tags.some(x => x.toLowerCase() === name.toLowerCase())), ds = D.filter(d => d.tools.split(' · ').some(x => x.toLowerCase() === name.toLowerCase()));
  const box = $('#tkTinfo');
  box.innerHTML = `<b>${esc(name)}</b><span class="ti-k">${esc(t('me.tin'))}</span>` +
    (ps.length ? `<div class="wh-p">${ps.map(p => `<button type="button" data-open="${p.id}" style="${vars(p)}"><i></i>${esc(short(p))}<small>${esc(status(p))}</small></button>`).join('')}</div>` : `<p>${esc(t('me.tnone'))}</p>`) +
    (ds.length ? `<p class="ti-s">${ds.map(d => esc(pt(d).t)).join(' · ')}</p>` : '');
  box.classList.add('on'); if (!reduce) gsap.from(box.children, {y: 14, opacity: 0, duration: .5, ease: 'expo.out', stagger: .04});
}
$('#tkTools').addEventListener('click', e => { const s = e.target.closest('.pills span'); if (!s) return; $$('#tkTools .pills span').forEach(x => x.classList.toggle('on', x === s)); toolInfo(s.textContent); });

/* ============ one line per project runs down the map page: out of the map, through its dot in the small
   map of the work I'm proudest of, and into its row in the list. It is drawn as you scroll down. ============ */
const linksEl = $('#atLinks');
let LK = [];
function atLinks(){
  linksEl.innerHTML = ''; return;
  const st = atlasEl.scrollTop, W = atlasEl.clientWidth, rel = r => ({x: r.left + r.width / 2, y: r.top + st + r.height / 2});
  const stage = $('#mxView').getBoundingClientRect();
  const L = graphLayout(false, true), real = P.filter(p => !p.soon);
  const H = atlasEl.scrollHeight; linksEl.setAttribute('viewBox', `0 0 ${W} ${H}`); linksEl.style.height = H + 'px';
  let s = '<defs><clipPath id="lkClip"><rect id="lkRect" x="0" y="0" width="' + W + '" height="0"/></clipPath></defs><g clip-path="url(#lkClip)">';
  LK = real.map((p, i) => {
    const hi = MXG ? MXG.hubs.findIndex(h => h.p === p) : -1, node = hi >= 0 ? $(`#mxSvg .g-n[data-h="${hi}"]`) : null, row = $$(`#atAll [data-id="${p.id}"] .n`).find(e => e.getBoundingClientRect().width > 0);
    if (!node || !row) return null;
    const m = $('#mxSvg').getScreenCTM(), q = new DOMPoint(+node.getAttribute('cx'), +node.getAttribute('cy')).matrixTransform(m);
    const a = {x: q.x, y: q.y + st}, rr = row.getBoundingClientRect(), c = {x: rr.left - 22, y: rr.top + st + rr.height / 2};
    const k1 = Math.max(stage.bottom + st, a.y + 160);
    const d = `M${a.x.toFixed(1)} ${a.y.toFixed(1)}C${a.x.toFixed(1)} ${k1.toFixed(1)} ${c.x.toFixed(1)} ${(c.y - (c.y - k1) * .5).toFixed(1)} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
    s += `<g class="lk" data-id="${p.id}" style="${vars(p)}"><path class="lk-l" d="${d}"/><circle class="lk-a" cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="4"/><circle class="lk-c" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="5"/></g>`;
    return p.id; });
  linksEl.innerHTML = s + '</g>'; atLinksClip(); const F = FEAT(); if (F[ftI]) atLinksOn(F[ftI]);
}
function atLinksClip(){ const r = $('#lkRect'); if (!r) return; const y0 = $('#mxView').getBoundingClientRect().bottom + atlasEl.scrollTop; r.setAttribute('y', y0.toFixed(0)); r.setAttribute('height', Math.max(0, atlasEl.scrollTop + atlasEl.clientHeight * .82 - y0).toFixed(0)); }
function atLinksOn(p){ $$('#atLinks .lk').forEach(g => g.classList.toggle('on', g.dataset.id === p.id)); }
addEventListener('resize', () => { if (mapOpen) setTimeout(atLinks, 260); });

['#pcs', '#rows'].forEach(sel => { const el = $(sel);
  el.addEventListener('pointerover', e => { const c = e.target.closest('[data-id]'); if (!c) return; const i = P.findIndex(p => p.id === c.dataset.id); if (i >= 0){ GL.hover = 'h' + i; globeLook('h' + i); } });
  el.addEventListener('pointerleave', () => { GL.hover = null; GL.look = null; }); });
function allMode(m){
  $$('#allMode button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); segMove($('#allMode'));
  $('#pcs').hidden = m !== 'grid'; $('#rows').hidden = m === 'grid';
  if (!reduce) gsap.from(m === 'grid' ? '#pcs > li' : '#rows > li', {y: 40, opacity: 0, duration: .8, ease: 'expo.out', stagger: .05});
  setTimeout(atLinks, 60);
}
$('#allMode').addEventListener('click', e => { const b = e.target.closest('button'); if (b) allMode(b.dataset.m); });
/* cards come in as the page reaches them */
const pcIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); pcIO.unobserve(e.target); } }), {root: atlasEl, rootMargin: '0px 0px -8% 0px'});
const pcWatch = () => $$('#pcs > li').forEach(li => pcIO.observe(li));
/* ============ the pass in "about me": details, a barcode and the CV ============ */
function buildPass(){
  $('#psDl').innerHTML = [['base', 'basev'], ['study', 'studyv'], ['lang', 'langv'], ['field', 'fieldv']].map(([a, b]) => `<div><dt>${esc(t('me.' + a))}</dt><dd>${esc(t('me.' + b))}</dd></div>`).join('');
  if (!$('#psCode').children.length){ seed = 77; $('#psCode').innerHTML = Array.from({length: 54}, () => `<i style="width:${1 + Math.floor(rnd() * 4)}px"></i>`).join(''); }
  cvCheck();
}
const cvOK = {};
function cvCheck(){
  const url = `cv/cv-${lang}.pdf`, btn = $('#cvBtn');
  const set = ok => { btn.classList.toggle('missing', !ok); btn.setAttribute('aria-disabled', ok ? 'false' : 'true'); btn.href = ok ? url : '#';
    $('#cvT').textContent = t(ok ? 'cv.dl' : 'cv.soon'); $('#cvT2').textContent = t(ok ? 'cv.dl' : 'cv.soon');
    const l2 = $('#cvLink2'); l2.href = ok ? url : '#'; l2.classList.toggle('missing', !ok); if (ok) l2.setAttribute('download', ''); else l2.removeAttribute('download'); };
  if (url in cvOK) return set(cvOK[url]);
  set(false);
  fetch(url, {method: 'HEAD'}).then(r => { cvOK[url] = r.ok; set(r.ok); }).catch(() => { cvOK[url] = false; });
}
$('#cvBtn').addEventListener('click', e => { if ($('#cvBtn').classList.contains('missing')) e.preventDefault(); });
$('#cvLink2').addEventListener('click', e => { if ($('#cvLink2').classList.contains('missing')) e.preventDefault(); });
/* ============ about me: a pass that hangs and swings, signed by hand ============ */
/* the pass hangs from two straps: pull it, throw it, or click it to turn it over */
const HG = {x: 0, y: 0, vx: 0, vy: 0, a: 0, drag: null, flip: false};
(() => {
  const ps = $('#pass'), up = e => { const d = HG.drag; if (!d) return; HG.drag = null; ps.classList.remove('grab'); if (!d.moved && !e.target.closest?.('a')) passFlip(); };
  ps.addEventListener('pointerdown', e => { if (e.button || e.target.closest('a, button')) return; HG.drag = {x: e.clientX, y: e.clientY, ox: HG.x, oy: HG.y, moved: false}; try { ps.setPointerCapture(e.pointerId); } catch(err) {} ps.classList.add('grab'); });
  ps.addEventListener('pointermove', e => { const d = HG.drag; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 6) d.moved = true; if (d.moved){ d.tx = d.ox + dx; d.ty = d.oy + dy * .6; } });
  ps.addEventListener('pointerup', up); ps.addEventListener('pointercancel', () => { HG.drag = null; ps.classList.remove('grab'); });
  $('#passFlip').addEventListener('click', passFlip);
})();
function passFlip(){ HG.flip = !HG.flip; $('#pass').classList.toggle('flip', HG.flip); $('#passFlip').setAttribute('aria-pressed', HG.flip); $('#psBack').inert = !HG.flip; if (!reduce) HG.vx += HG.flip ? 260 : -260; }
function passFrame(dt){
  const box = $('#meHang'), s = Math.min(dt, 40) / 1000; if (!box.offsetWidth) return;
  if (HG.drag?.moved){ const nx = HG.x + (HG.drag.tx - HG.x) * .35, ny = HG.y + (HG.drag.ty - HG.y) * .35; HG.vx = (nx - HG.x) / s; HG.vy = (ny - HG.y) / s; HG.x = nx; HG.y = ny; }
  else if (!reduce){ for (let i = 0; i < 2; i++){ const h = s / 2; HG.vx += (-34 * HG.x - 1.5 * HG.vx) * h; HG.vy += (-120 * HG.y - 7 * HG.vy) * h; HG.x += HG.vx * h; HG.y += HG.vy * h; } }
  else HG.x = HG.y = 0;
  const idle = reduce ? 0 : Math.sin(gsap.ticker.time * .9) * 3, x = HG.x + idle, ps = $('#pass'), top = ps.offsetTop, L = top + 260, a = clamp(-Math.atan2(x, L) * 1.15, -1, 1);
  ps.style.transform = `translate3d(${x.toFixed(1)}px,${HG.y.toFixed(1)}px,0) rotate(${(a * 57.3).toFixed(2)}deg)`;
  const cx = box.offsetWidth / 2 + x, cy = top + HG.y + 12, W2 = box.offsetWidth / 2; $('#meStrap').setAttribute('d', `M${W2 - 46} -20Q${(W2 - 30 + x * .3).toFixed(1)} ${(cy * .6).toFixed(1)} ${(cx - 9).toFixed(1)} ${cy.toFixed(1)}L${(cx + 9).toFixed(1)} ${cy.toFixed(1)}Q${(W2 + 30 + x * .3).toFixed(1)} ${(cy * .6).toFixed(1)} ${W2 + 46} -20`);
}

/* ---------- my way so far, and what I'm like to work with ---------- */
const WAY = [['2024', 1], ['24 · 25', 2], ['2026', 3, 'tlr2'], ['2026', 4], ['2026', 5], ['2027', 6]];
function buildWay(){
  $('#wayList').innerHTML = WAY.map(([y, k, id], i) => `<li class="${i === 4 ? 'now' : i > 4 ? 'nxt' : ''}" style="--i:${i}"><i></i><b>${y}</b><h4>${esc(t('wy.h' + k))}</h4><p>${esc(t('wy.p' + k))}</p>${id && P.some(p => p.id === id) ? `<button type="button" data-open="${id}">${esc(t('work.open'))} ${ARROW}</button>` : ''}</li>`).join('');
  $('#orTraits').innerHTML = [1, 2, 3, 4].map(k => `<li><h4>${esc(t('me.t' + k + 'h'))}</h4><p>${esc(t('me.t' + k + 'p'))}</p></li>`).join('');
}

/* ---------- where I'd like to go: home, three places and the real distance to each ---------- */
const PLACES = [['home', 43.03, -2.5], ['cph', 55.68, 12.57], ['mma', 55.6, 13], ['dub', 53.35, -6.26]];
function buildRoute(){
  const X = l => 60 + (l + 12) * 24, Y = l => 40 + (59 - l) * 26, home = PLACES[0], km = p => { const r = Math.PI / 180, a = Math.sin((p[1] - home[1]) * r / 2) ** 2 + Math.cos(p[1] * r) * Math.cos(home[1] * r) * Math.sin((p[2] - home[2]) * r / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(a)) / 10) * 10; }; let s = '';
  for (let l = -10; l <= 20; l += 5) s += `<path class="rt-g" d="M${X(l)} 20V500"/><text class="rt-t" x="${X(l) + 5}" y="496">${Math.abs(l)}°${l < 0 ? 'W' : l ? 'E' : ''}</text>`;
  for (let l = 45; l <= 55; l += 5) s += `<path class="rt-g" d="M20 ${Y(l)}H880"/><text class="rt-t" x="24" y="${Y(l) - 6}">${l}°N</text>`;
  const hx = X(home[2]), hy = Y(home[1]);
  PLACES.slice(1).forEach((p, i) => { const x = X(p[2]), y = Y(p[1]), mx = (hx + x) / 2 + [-70, 60, -50][i], my = (hy + y) / 2 - [40, -30, 10][i]; s += `<path class="rt-w" style="--d:${i * .35}s" pathLength="1" d="M${hx} ${hy}Q${mx} ${my} ${x} ${y}"/>`; });
  [[0, 18, 8, 'start'], [1, -16, -12, 'end'], [2, 18, 16, 'start'], [3, -18, 4, 'end']].forEach(([i, dx, dy, an]) => { const p = PLACES[i], x = X(p[2]), y = Y(p[1]), d = i ? ` <tspan class="rt-k" x="${x + dx}" dy="1.25em">${km(p).toLocaleString(lang === 'es' ? 'es-ES' : 'en-GB', {useGrouping: true})} km</tspan>` : ''; s += `<circle class="rt-p${i ? '' : ' me'}" cx="${x}" cy="${y}" r="${i ? 7 : 10}"/><text class="rt-n" x="${x + dx}" y="${y + dy}" text-anchor="${an}">${esc(t('rt.' + p[0]))}${d}</text>`; });
  $('#rtMap').innerHTML = `<svg viewBox="0 0 900 510" role="img" aria-label="${esc(t('about.note'))}">${s}</svg>`;
}
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); } }), {threshold: .25}); $$('#rtMap, .me-sec, .way').forEach(e => seen.observe(e));
function fichaFrame(dt){ if (talkOpen && tkPage === 'who' && !caseOpen) passFrame(dt); }
/* my signature on the pass, written each time the card opens */
let passNib = null;
function passSign(p){
  if (!passNib){ passNib = $$('.end-sig .sg2').map((x, i) => ({...nib(x, SIGW[i]), len: x.getTotalLength()})); $('#psSig').innerHTML = passNib.map(() => '<path/>').join(''); }
  const tot = passNib.reduce((a, s) => a + s.len, 0); let acc = 0;
  passNib.forEach((s, i) => { const f = clamp((p * tot - acc) / s.len, 0, 1); acc += s.len; $('#psSig').children[i].setAttribute('d', s.at(Math.round(f * s.n))); });
}

/* ============ the map page: full screen map, section index, the way back ============ */
function setFull(on, quiet){
  if (!MXG || on) return; const was = mapEl.classList.contains('full'); if (was === on) return;
  mapEl.classList.toggle('full', on); document.documentElement.classList.toggle('mapfull', on);
  mxPeek(null);
  requestAnimationFrame(() => { atLinks(); const f = mxFitVals(); MX.fit = f.s; if (MX.sel){ const s = MX.sel; MX.sel = null; s[0] === 'h' ? mxSelect(+s.slice(1), null) : mxSelect(null, +s.slice(1)); } else mxTo(f, .7); });
  if (!reduce && on && !quiet) gsap.fromTo(mapEl, {clipPath: 'inset(12% 10% 12% 10% round 24px)'}, {clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: .8, ease: 'expo.inOut', clearProps: 'clipPath'});
}
mxView.addEventListener('wheel', e => { if (!mapEl.classList.contains('full') || e.ctrlKey || e.metaKey) return; e.preventDefault(); const r = mxView.getBoundingClientRect(); mxZoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * .0016)); }, {passive: false});
/* index on the side: where you are on the page, and a jump to each part */
function atIndexUpd(){
  if (!mapOpen) return; const secs = ['#atMap', '#atAll', '#work'].map(s => $(s)), H = innerHeight; let act = 0;
  secs.forEach((s, i) => { const r = s.getBoundingClientRect(), f = clamp((H * .5 - r.top) / Math.max(r.height, 1), 0, 1); $$('#atIndex a')[i].querySelector('s').style.transform = `scaleX(${f})`; if (r.top < H * .5) act = i; });
  $$('#atIndex a').forEach((a, i) => a.classList.toggle('on', i === act));
  $('#atBack').classList.toggle('mini', atlasEl.scrollTop > innerHeight * .5);
}
atlasEl.addEventListener('scroll', () => { atIndexUpd(); atLinksClip(); }, {passive: true});
$$('#atIndex a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); atScroll(a.getAttribute('href')); }));
/* ============ three cases, up close: a list with one case open ============
   Each row is a case. The open one shows a living figure you can touch, the question, how it was worked on and where
   it stands. Nothing here shows results that don't exist. */
const PR = {i: 0, live: [], t: 0};
const SANS = '"Inter Tight", sans-serif';
const SCENE = {
  /* the 98 proteins of the network: TLR2 in the middle, its 42 direct links in the first ring, the others outside */
  network(){ let sd = 7; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647, N = [{x: 0, y: 0, r: 9, l: -1, s: 0}];
    for (let i = 0; i < 97; i++){ const near = i < 42, a = i * 2.39996 + r() * .3, d = near ? .34 + r() * .2 : .66 + r() * .34; N.push({x: Math.cos(a) * d, y: Math.sin(a) * d, r: 1.8 + r() * (near ? 4 : 2.6), l: near ? 0 : 1 + Math.floor(r() * 42), s: r() * 6}); }
    const X = N.map(() => [0, 0]);
    return (g, w, h, t, m, c) => { const R = Math.min(w, h) * .47; let hit = -1, hd = 900;
      N.forEach((n, i) => { const sp = t * (n.l ? .03 : .05), a = Math.cos(sp), b = Math.sin(sp); let x = w / 2 + (n.x * a - n.y * b) * R * 1.04, y = h / 2 + (n.x * b + n.y * a) * R + Math.sin(t * .8 + n.s) * 4; const dx = x - m[0], dy = y - m[1], d = Math.hypot(dx, dy);
        if (d < 110 && i){ const f = (1 - d / 110) * 22; x += dx / (d || 1) * f; y += dy / (d || 1) * f; } if (d * d < hd){ hd = d * d; hit = i; } X[i] = [x, y]; });
      N.forEach((n, i) => { if (n.l < 0) return; const on = hit >= 0 && (hit === i || hit === n.l); g.globalAlpha = on ? 1 : n.l ? .26 : .5; g.lineWidth = on ? 2 : 1; g.strokeStyle = c.ff; g.beginPath(); g.moveTo(...X[i]); g.lineTo(...X[n.l]); g.stroke(); });
      for (let k = 0; k < 9; k++){ const q = t * .6 + k * .3, i = 1 + (k * 11 + Math.floor(q)) % 42, u = q % 1; g.globalAlpha = Math.sin(u * Math.PI); g.fillStyle = c.sun; g.beginPath(); g.arc(X[i][0] + (X[0][0] - X[i][0]) * u, X[i][1] + (X[0][1] - X[i][1]) * u, 3.4, 0, 7); g.fill(); }
      g.globalAlpha = 1; N.forEach((n, i) => { g.fillStyle = i ? c.ff : c.sun; g.globalAlpha = i ? .78 : 1; g.beginPath(); g.arc(X[i][0], X[i][1], i ? n.r * .7 : 24, 0, 7); g.fill(); }); g.globalAlpha = 1;
      g.fillStyle = c.ink; g.font = '600 13px ' + SANS; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TLR2', ...X[0]); }; },
  /* six machines seen from above; the one you point at sends its readings along the floor and draws them above */
  factory(){ const B = [[0, 0, 1], [1, 0, .6], [2, 0, 1.3], [0, 1, .7], [1, 1, 1.5], [2, 1, .9]], at = (i, t) => .5 + .3 * Math.sin(t * (1 + i * .23) + i) + .2 * Math.sin(t * 3.1 + i * 2);
    return (g, w, h, t, m, c) => { const u = Math.min(w / 5.6, h / 5.2), ox = w * .46, oy = h * .56, Q = (x, y, z) => [ox + (x - y) * u * .86, oy + (x + y) * u * .46 - z * u];
      const line = pts => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); }, face = (pts, f) => { g.globalAlpha = 1; g.fillStyle = f; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.strokeStyle = 'rgba(35,37,43,.55)'; g.lineWidth = 1; g.stroke(); };
      g.globalAlpha = .2; g.strokeStyle = c.ff; g.lineWidth = 1; for (let i = -1; i <= 3.01; i += .5){ line([Q(i - .2, -1.2, 0), Q(i - .2, 1.8, 0)]); if (i <= 2) line([Q(-1.2, i - .2, 0), Q(2.8, i - .2, 0)]); }
      let hot = -1, hd = u * u * .7; B.forEach(([x, y, z], i) => { const p = Q(x, y, z / 2), d = (p[0] - m[0]) ** 2 + (p[1] - m[1]) ** 2; if (d < hd){ hd = d; hot = i; } }); if (hot < 0) hot = Math.floor(t / 4) % 6;
      B.forEach(([x, y, z], i) => { const s = .33, k = i === hot, Z = z * .8 + (k ? .12 : 0);
        g.setLineDash([3, 6]); g.lineDashOffset = -t * 26; g.globalAlpha = k ? 1 : .4; g.strokeStyle = k ? c.sun : c.ff; g.lineWidth = k ? 2 : 1; line([Q(x, y, 0), Q(x, -.85, 0), Q(-.9, -.85, 0)]); g.setLineDash([]);
        face([Q(x - s, y + s, 0), Q(x + s, y + s, 0), Q(x + s, y + s, Z), Q(x - s, y + s, Z)], k ? '#c3cbe9' : '#e4e2dc'); face([Q(x + s, y - s, 0), Q(x + s, y + s, 0), Q(x + s, y + s, Z), Q(x + s, y - s, Z)], k ? '#a9b4e0' : '#d3d0c8'); face([Q(x - s, y - s, Z), Q(x + s, y - s, Z), Q(x + s, y + s, Z), Q(x - s, y + s, Z)], k ? '#dfe4f6' : '#ffffff');
        const q = Q(x, y, Z); for (let j = 0; j < 2; j++){ const e = (t * .7 + i * .21 + j * .5) % 1; g.globalAlpha = (1 - e) * .8; g.strokeStyle = k ? c.ff : c.sun; g.lineWidth = 1.4; g.beginPath(); g.ellipse(q[0], q[1], u * .42 * e, u * .23 * e, 0, 0, 7); g.stroke(); } });
      const gw = Math.min(w * .52, 320), gh = Math.min(h * .17, 110), gx = w - gw - 26, gy = 26; g.globalAlpha = .4; g.strokeStyle = c.ff; g.lineWidth = 1; g.strokeRect(gx, gy, gw, gh);
      g.globalAlpha = 1; g.strokeStyle = c.sun; g.lineWidth = 2.2; line(Array.from({length: 90}, (_, i) => [gx + gw * i / 89, gy + gh * (.92 - at(hot, t - (89 - i) * .03) * .8)]));
      g.fillStyle = c.ff; g.font = '600 13px ' + SANS; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(`${lang === 'es' ? 'Máquina' : 'Machine'} ${hot + 1} · ${(42 + at(hot, t) * 30).toFixed(1)} °C`, gx, gy + gh + 9); }; },
  /* a town from above: cars go round its streets and the garages count who comes in */
  town(){ const X = [.12, .4, .66, .9], Y = [.14, .42, .68, .9], G = [[.26, .28, 12], [.53, .55, 20], [.78, .28, 8], [.26, .79, 15]]; let sd = 5; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    const C = Array.from({length: 15}, (_, i) => ({h: i % 2, l: Math.floor(r() * 4), p: r(), v: (.035 + r() * .05) * (r() < .5 ? -1 : 1), e: r() < .4}));
    return (g, w, h, t, m, c) => { g.strokeStyle = c.ff;
      [[14, .07, []], [1, .45, [4, 7]]].forEach(([lw, a, ds]) => { g.lineWidth = lw; g.globalAlpha = a; g.setLineDash(ds); X.forEach(v => { g.beginPath(); g.moveTo(v * w, 0); g.lineTo(v * w, h); g.stroke(); }); Y.forEach(v => { g.beginPath(); g.moveTo(0, v * h); g.lineTo(w, v * h); g.stroke(); }); }); g.setLineDash([]);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++){ const mx = (X[i] + X[i + 1]) / 2, my = (Y[j] + Y[j + 1]) / 2; if (G.some(q => Math.abs(q[0] - mx) < .06 && Math.abs(q[1] - my) < .06)) continue;
        const bx = X[i] * w + 20, by = Y[j] * h + 20, bw = (X[i + 1] - X[i]) * w - 40, bh = (Y[j + 1] - Y[j]) * h - 40; if (bw > 10 && bh > 10) for (let k = 0; k < 4; k++){ g.globalAlpha = .05 + ((i * 5 + j * 3 + k) % 4) * .03; g.fillStyle = c.ff; g.fillRect(bx + (k % 2) * bw * .53, by + (k > 1) * bh * .53, bw * .47, bh * .47); } }
      C.forEach(a => { const p = (((a.p + t * a.v) % 1) + 1) % 1, s = a.v > 0 ? 5 : -5, x = a.h ? p * w : X[a.l] * w + s, y = a.h ? Y[a.l] * h + s : p * h; g.globalAlpha = 1; g.fillStyle = a.e ? c.sun : c.ff; a.h ? g.fillRect(x - 8, y - 4, 16, 8) : g.fillRect(x - 4, y - 8, 8, 16); if (Math.hypot(x - m[0], y - m[1]) < 70){ g.strokeStyle = c.sun; g.lineWidth = 1.5; g.strokeRect(x - 14, y - 14, 28, 28); } });
      G.forEach(([gx, gy, cap], i) => { const x = gx * w, y = gy * h, n = Math.round(cap * (.55 + .35 * Math.sin(t * .22 + i * 1.7))), R = Math.min(w, h) * .085, arc = (a, e) => { g.globalAlpha = a; g.beginPath(); g.arc(x, y, R, -Math.PI / 2, e); g.stroke(); };
        g.globalAlpha = 1; g.fillStyle = c.fb; g.beginPath(); g.arc(x, y, R + 7, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = c.ff; arc(.25, Math.PI * 1.5); g.strokeStyle = c.sun; arc(1, -Math.PI / 2 + Math.PI * 2 * n / cap);
        g.fillStyle = c.ff; g.font = `500 ${Math.round(R * .42)}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`${n}/${cap}`, x, y + 1); }); }; }
};
const SCENE_OF = {tlr2: 'network', factory: 'factory', garages: 'town'};
function buildProud(){
  const F = FEAT(); if (PR.i >= F.length) PR.i = 0;
  const L = k => esc(t('pr.' + k));
  $('#prRow').innerHTML = F.map((p, i) => { const d = pt(p), figs = (d.figs || []).slice(0, 3), live = p.status === 'live', steps = live ? (d.steps || []).slice(0, 4) : [];
    return `<article class="pr" style="${vars(p)}" data-i="${i}">
      <button type="button" class="pr-tab" data-i="${i}" aria-expanded="false"><b>${pad(i + 1)}</b><span>${esc(short(p))}</span><i>${esc(d.type)}</i><small>${esc(status(p))}${yr(p)}</small><u aria-hidden="true"></u></button>
      <div class="pr-in"><figure class="pr-vis">${SCENE_OF[p.id] ? '<canvas aria-hidden="true"></canvas>' : art(p.shots[0], th(p).art)}<figcaption>Fig. ${pad(i + 1)} · ${esc(d.type)}${live ? '' : ' · ' + esc(t('ft.sim'))}</figcaption></figure>
      <div class="pr-txt"><p class="pr-lab">${L('q')}</p><p class="pr-q">${esc(d.q)}</p>
        <p class="pr-lab">${L('how')}</p>${steps.length ? `<ol class="pr-steps">${steps.map(([a, b]) => `<li><b>${esc(a)}</b><p>${esc(b)}</p></li>`).join('')}</ol>` : `<p class="pr-a">${esc(d.intro || d.a)}</p>`}
        ${figs.length ? `<dl class="pr-figs">${figs.map(([v, l]) => `<div><dt>${esc(v)}</dt><dd>${esc(l)}</dd></div>`).join('')}</dl>` : ''}
        <div class="pr-foot"><button type="button" data-open="${p.id}"><span>${esc(t('work.open'))}</span>${ARROW}</button><p><span class="pr-lab">${L('now')}</span> ${esc(status(p))}${yr(p)} · ${p.tags.slice(0, 3).map(esc).join(', ')}</p></div></div></div></article>`; }).join('');
  PR.live = F.map((p, i) => { const el = $$('#prRow .pr')[i]; return {el, cv: el.querySelector('canvas'), fn: SCENE_OF[p.id] ? SCENE[SCENE_OF[p.id]]() : null, c: {ff: '#23252b', fb: '#f9f8f5', sun: '#3f56c7', ink: '#ffffff'}, m: [-999, -999], t: 3}; });
  prGo(PR.i, true);
}
function prGo(i, now){ const n = PR.live.length; if (!n) return; i = (i + n) % n; if (i === PR.i && !now) return; PR.i = i; PR.t = 0;
  PR.live.forEach((l, k) => { const tb = l.el.querySelector('.pr-tab'); l.el.classList.toggle('on', k === i); tb.setAttribute('aria-expanded', k === i); l.el.querySelector('.pr-in').inert = k !== i; });
  if (!now && !reduce) gsap.fromTo(PR.live[i].el.querySelectorAll('.pr-vis, .pr-txt > *'), {y: 18, opacity: 0}, {y: 0, opacity: 1, duration: .7, ease: 'expo.out', stagger: .035, overwrite: true, clearProps: 'transform,opacity'}); }
function proudFrame(dt){
  if (!mapOpen) return; const row = $('#prRow'), r = row.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; PR.t += dt;
  row.style.setProperty('--in', reduce ? 1 : smooth(innerHeight * .98, innerHeight * .4, r.top).toFixed(3));
  /* only the open one is alive; the others keep their last picture once the doors have stopped */
  PR.live.forEach((l, k) => { if (!l.fn) return; const on = k === PR.i; if (PR.t > 1300 && l.drawn && (!on || reduce)) return; l.drawn = true; if (on && !reduce) l.t += Math.min(dt, 60) / 1000;
    const w = l.cv.clientWidth, h = l.cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2), W = Math.round(w * d), H = Math.round(h * d); if (!W || !H) return; if (l.cv.width !== W || l.cv.height !== H){ l.cv.width = W; l.cv.height = H; }
    const g = l.cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); l.fn(g, w, h, l.t, l.m, l.c); });
}
{ const row = $('#prRow'); let tm;
  row.addEventListener('click', e => { const b = e.target.closest('.pr-tab'); clearTimeout(tm); if (b) prGo(+b.dataset.i); });
  row.addEventListener('pointerleave', () => { clearTimeout(tm); PR.live.forEach(l => { l.m = [-999, -999]; }); });
  row.addEventListener('pointermove', e => { const l = PR.live[PR.i]; if (!l || !l.cv) return; const r = l.cv.getBoundingClientRect(); l.m = [e.clientX - r.left, e.clientY - r.top]; }, {passive: true}); }

/* ============ the card's two pages, and the intro video in its own window ============ */
let tkPage = 'who';
function setTalkPage(p, anim = true){
  $$('#tkSeg button').forEach(b => b.classList.toggle('on', b.dataset.p === p)); segMove($('#tkSeg'));
  if (p === tkPage && anim) return; tkPage = p;
  const show = $(`.tk-page[data-p="${p}"]`), hide = $$('.tk-page').filter(x => x !== show);
  const swap = () => { hide.forEach(x => x.hidden = true); show.hidden = false; talkEl.scrollTop = 0;
    if (anim && !reduce){ gsap.fromTo(show, {opacity: 0, y: 30}, {opacity: 1, y: 0, duration: .7, ease: 'expo.out', clearProps: 'transform,opacity'});
      gsap.from(show.querySelectorAll('.split-line > span'), {yPercent: 110, duration: 1, ease: 'expo.out', stagger: .07}); } };
  if (!anim || reduce) return swap();
  gsap.to(hide, {opacity: 0, y: -16, duration: .25, ease: 'power2.in', onComplete: () => { gsap.set(hide, {clearProps: 'opacity,transform'}); swap(); }});
}
$('#tkSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTalkPage(b.dataset.p); });
talkEl.addEventListener('click', e => { const b = e.target.closest('[data-tkp]'); if (b) setTalkPage(b.dataset.tkp); });
function vOpen(){ const m = $('#vModal'); m.hidden = false; moveTab();
  if (!reduce){ gsap.fromTo(m, {opacity: 0}, {opacity: 1, duration: .35}); gsap.fromTo('.vm-in', {y: 60, scale: .96}, {y: 0, scale: 1, duration: .8, ease: 'expo.out'}); } }
function vClose(){ const m = $('#vModal'); if (m.hidden) return; $$('video', m).forEach(v => { try { v.pause(); } catch(err) {} });
  if (reduce) { m.hidden = true; return; } gsap.to(m, {opacity: 0, duration: .3, onComplete: () => { m.hidden = true; }}); }
$('#vOpen').addEventListener('click', vOpen);
$('#vClose').addEventListener('click', vClose);
$('#vModal').addEventListener('click', e => { if (e.target.id === 'vModal') vClose(); });

/* ============ language switch, behind the curtain ============ */
$('#lang').addEventListener('click', () => {
  if (busy) return;
  const next = lang === 'en' ? 'es' : 'en';
  (FM.on ? (l, f) => fmSweep(`<b>${next.toUpperCase()}</b><span>${esc(l)}</span>`, 1, f) : curtain)(next === 'es' ? 'Español' : 'English', () => {
    const y = scrollY; lang = next;
    try { localStorage.setItem('lang', lang); } catch(e) {}
    applyTexts(); scenes(); scrollTo(y, true); movePill(pillSec);
  });
});

/* ============ start ============ */
applyTexts();
globeBuild(); globeSize();
setTone('blue', true);
scenes();
gsap.ticker.add((time, dt) => {
  if (dimsDirty && scrollY < 4 && !busy){ dimsDirty = false; heroDims(false); }
  slideFrame(); threadFrame(time, dt); skillsFrame(time, dt); fichaFrame(dt); globeFrame(dt); seamFrame(time); contactFrame(time); formaFrame(time);
  const max = document.documentElement.scrollHeight - vh, p = max > 0 ? clamp(scrollY / max, 0, 1) : 0;
  $('#bar').style.transform = `scaleX(${p})`; $('#pillProg').style.transform = `scaleX(${p})`;
});
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (Math.abs(innerWidth - vw) < 2 && Math.abs(innerHeight - vh) < 120) return; const wasM = mobile(); vw = innerWidth; vh = innerHeight; if (wasM !== mobile()) buildGraph(); scenes(); segsMove(); if (mapOpen){ buildMap(); const f = mxFitVals(); MX.fit = f.s; mxSelect(null, null); } else MXG = null; }, 200); });
document.fonts?.ready.then(() => { heroDims(false); ScrollTrigger.refresh(); });
addEventListener('load', () => ScrollTrigger.refresh());

function heroIn(){
  SEAM.t0 = gsap.ticker.time + .9;
  gsap.from('.hero-title .ln > span', {yPercent: 115, duration: 1.4, ease: 'expo.out', stagger: .09});
  gsap.from('.tblock > div', {opacity: 0, y: 12, duration: .9, delay: .6, ease: 'power3.out', stagger: .07});
  gsap.from('.frame', {opacity: 0, scale: 1.03, duration: 1.4, ease: 'expo.out'});
  gsap.fromTo('#nav', {yPercent: -150}, {yPercent: 0, duration: 1.1, delay: .3, ease: 'expo.out', clearProps: 'transform'});
  gsap.from('#field', {opacity: 0, duration: 1.6, ease: 'power2.out'});
  setTimeout(() => heroDims(true), 250);
}
if (reduce){ $('#loader').remove(); heroIn(); }
else {
  lenis?.stop();
  const o = {v: 0}, n = $('#ldn'), srcs = $$('#loader .sg'), inks = $$('#loader .ink path');
  const tl = gsap.timeline({onComplete: () => { $('#loader').remove(); lenis?.start(); }});
  // pluma de punta ancha: el grosor depende de la dirección del trazo y se afila en los extremos
  const NIB = -0.72, f = v => v.toFixed(2);
  const nib = (p, wMax) => {
    const L = p.getTotalLength(), N = Math.max(80, Math.round(L / 1.6)), l = [], r = [];
    for (let i = 0; i <= N; i++){
      const s = L * i / N, q = p.getPointAtLength(s), q2 = p.getPointAtLength(Math.min(L, s + .6)), q0 = p.getPointAtLength(Math.max(0, s - .6));
      const th = Math.atan2(q2.y - q0.y, q2.x - q0.x), u = i / N;
      const taper = Math.min(1, u / .1, (1 - u) / .14) ** .7;
      const w = (.45 + wMax * Math.abs(Math.sin(th - NIB))) * (.25 + .75 * taper) / 2;
      const nx = -Math.sin(th) * w, ny = Math.cos(th) * w;
      l.push(f(q.x + nx) + ' ' + f(q.y + ny)); r.push(f(q.x - nx) + ' ' + f(q.y - ny));
    }
    return k => k < 1 ? '' : 'M' + l.slice(0, k + 1).join('L') + 'L' + r.slice(0, k + 1).reverse().join('L') + 'Z';
  };
  const shapes = srcs.map((p, i) => ({fn: nib(p, [3.4, 2.2, 2.6, 2.6][i]), n: Math.max(80, Math.round(p.getTotalLength() / 1.6))}));
  const D = [[0, 1.1, 'power1.inOut'], [1.15, .55, 'power2.in'], [1.75, .45, 'power1.inOut'], [2.25, .75, 'power1.inOut']];
  shapes.forEach((s, i) => { const pr = {t: 0}; tl.to(pr, {t: 1, duration: D[i][1], ease: D[i][2], onUpdate: () => inks[i].setAttribute('d', s.fn(Math.round(pr.t * s.n)))}, D[i][0]); });
  tl.to(o, {v: 100, duration: 3, ease: 'power1.inOut', onUpdate: () => n.textContent = String(Math.round(o.v)).padStart(3, '0')}, 0)
    .to('#loader .sig', {yPercent: -14, opacity: 0, duration: .7, ease: 'power3.in'}, 3.35)
    .to('#loader', {yPercent: -100, duration: 1, ease: 'expo.inOut'}, 3.55)
    .add(heroIn, 3.9);
  tl.timeScale(1.9);
}


/* ============ v27: one clean bar on top of everything ============
   Always there, never sliding away. The name on the left always takes you home; its little planet is where
   the big one lands when you leave the map. In the map the middle of the bar becomes the map's own index. */
(() => {
  const logo = $('#nav .logo');
  if (logo && !$('#logoPl')) logo.insertAdjacentHTML('afterbegin', '<span class="logo-pl" id="logoPl" aria-hidden="true"><svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="8.5"/><ellipse cx="14" cy="14" rx="13" ry="4.2" transform="rotate(-18 14 14)"/></svg></span>');
  const nr = $('#nav .nav-r');
  if (nr && !$('#navBack')) nr.insertAdjacentHTML('beforeend', `<button type="button" class="nav-back" id="navBack"><svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M11 7H3M6.5 3.5 3 7l3.5 3.5"/></svg><span data-i18n="at.back"></span><small>Esc</small></button>`);
  $('#navBack').addEventListener('click', () => closeAtlas());
  const ai = $('#atIndex'); if (ai && ai.parentNode !== document.body) document.body.appendChild(ai);
  /* the name goes home from anywhere: out of the map, the case or the profile first */
  logo.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (busy) return; go($('#top')); }, true);
})();
/* going to a section: a calm, even scroll, nothing else moving */
function jump(sec){
  const y = sec.id === 'top' ? 0 : sec.getBoundingClientRect().top + scrollY;
  if (reduce || !lenis){ window.scrollTo(0, y); return; }
  if (FM.on) return fmTrip(sec, () => sec.id === 'top' ? 0 : sec.offsetTop);
  busy = true; const dist = Math.abs(y - scrollY), dur = clamp(.9 + dist / innerHeight * .08, 1, 1.9);
  lenis.scrollTo(y, {duration: dur, easing: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, force: true, lock: true});
  setTimeout(() => { busy = false; }, dur * 1000 + 80);
}
function navFrame(){
  const solid = mapOpen ? atlasEl.scrollTop > 8 : caseOpen ? true : talkOpen ? talkEl.scrollTop > 8 : scrollY > 24;
  nav.classList.toggle('solid', !!solid); nav.classList.remove('hide'); document.body.classList.remove('nav-away');
}

/* the card that peeks out when you point at a project sits beside the planet, never over the beacon */
function mxPeek(h){
  const pk = $('#mxPeek');
  if (h == null || !MXG || MX.sel){ GL.peek = null; gsap.to(pk, {opacity: 0, scale: .94, duration: .25, overwrite: true}); return; }
  const hb = MXG.hubs[h]; if (!hb || hb.soon){ GL.peek = null; gsap.to(pk, {opacity: 0, duration: .2, overwrite: true}); return; }
  const p = hb.p;
  if (GL.peek !== h) pk.innerHTML = `<div class="pk-win" style="${vars(p)}">${art(p.shots[1] || p.shots[0], th(p).art)}</div><p><b>${esc(short(p))}</b><span>${esc(status(p))} · ${p.year}</span></p>`;
  GL.peek = h; peekPlace(true);
  gsap.to(pk, {opacity: 1, scale: 1, duration: .35, ease: 'power3.out', overwrite: true});
}
function peekPlace(now){
  if (GL.peek == null) return; const pk = $('#mxPeek'), c = GL.cam, vr = mxView.getBoundingClientRect(), w = 250, h = pk.offsetHeight || 220;
  const gap = c.r * 1.08 + 22; let x = c.x - vr.left + gap; if (x + w > vr.width - 12) x = c.x - vr.left - gap - w;
  x = clamp(x, 12, vr.width - w - 12); const y = clamp(c.y - vr.top - h / 2, 12, vr.height - h - 80);
  gsap.set(pk, {x, y});
}
/* pointing at a project in the list turns the planet until its beacon faces you */
$('#atLegend').addEventListener('pointerover', e => { const a = e.target.closest('[data-lh]'); if (a && !MX.sel) globeLook('h' + a.dataset.lh); });
$('#atLegend').addEventListener('pointerleave', () => { if (!MX.sel) GL.look = null; });

/* phones: the sections live in a menu that drops from the bar */
(() => {
  const nr = $('#nav .nav-r'); if (!nr) return;
  nr.insertAdjacentHTML('beforeend', '<button type="button" class="burger" id="burger" aria-expanded="false" aria-controls="mMenu"><i></i><i></i></button>');
  document.body.insertAdjacentHTML('beforeend', `<div id="mMenu" hidden><nav aria-label="Menu">${[['index', 'nav.projects'], ['atlas', 'nav.map'], ['skills', 'nav.skills'], ['about', 'nav.about']].map(([s, k], i) => `<button type="button" data-go="${s}"><sup>${pad(i + 1)}</sup><span data-i18n="${k}">${esc(t(k))}</span></button>`).join('')}</nav><div class="mm-foot"><button type="button" class="mm-lang" data-l="en">English</button><button type="button" class="mm-lang" data-l="es">Castellano</button></div></div>`);
  const b = $('#burger'), m = $('#mMenu'); let open = false;
  const set = on => { if (on === open) return; open = on; b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', t(on ? 'ui.close' : 'nav.menu'));
    document.documentElement.classList.toggle('menu', on); if (on) lenis?.stop(); else if (!talkOpen && !caseOpen && !mapOpen) lenis?.start();
    if (on){ m.hidden = false; $$('.mm-lang', m).forEach(x => x.classList.toggle('on', x.dataset.l === lang)); }
    gsap.killTweensOf(m); if (reduce){ m.hidden = !on; return; }
    gsap.to(m, {clipPath: on ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)', duration: on ? .6 : .4, ease: 'expo.inOut', onComplete: () => { if (!open) m.hidden = true; }});
    if (on) gsap.fromTo($$('nav button, .mm-foot', m), {y: 30, opacity: 0}, {y: 0, opacity: 1, duration: .6, ease: 'expo.out', stagger: .05, delay: .2}); };
  if (!reduce) gsap.set(m, {clipPath: 'inset(0% 0% 100% 0%)'});
  b.setAttribute('aria-label', t('nav.menu'));
  b.addEventListener('click', () => set(!open));
  m.addEventListener('click', e => { const g = e.target.closest('[data-go]'), l = e.target.closest('.mm-lang');
    if (g){ set(false); setTimeout(() => $(`.pill [data-sec="${g.dataset.go}"]`).click(), reduce ? 0 : 260); }
    else if (l){ set(false); if (l.dataset.l !== lang) setTimeout(() => $('#lang').click(), reduce ? 0 : 260); } });
  $('#nav').addEventListener('click', e => { if (open && !e.target.closest('#burger')) set(false); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && open){ set(false); b.focus(); } });
  addEventListener('resize', () => { if (open && innerWidth > 900) set(false); });
})();

function v27Frame(){ navFrame(); if (mapOpen){ peekPlace(); const b = $('#navBack span'); if (b && b.textContent !== t('at.back')) b.textContent = t('at.back'); } }

}
