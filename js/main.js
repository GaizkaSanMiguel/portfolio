{
const $ = s => document.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const pad = n => String(n).padStart(2, '0');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const T = window.I18N, P = window.PROJECTS, D = window.DOING;
gsap.registerPlugin(ScrollTrigger);
let caseOpen = null, vw = innerWidth, vh = innerHeight, busy = false;
const mobile = () => vw < 900;

/* the parenthesis: thin, slanted, tapered at both ends */
const PAREN = `<svg class="paren" viewBox="0 0 40 240" preserveAspectRatio="none" aria-hidden="true"><path d="M37 2 C12 40 1.5 92 1 150 C.6 186 7 214 19 238 C10 212 4.2 184 4.6 150 C5.2 94 15 44 37 2Z"/></svg>`;
const PAREN_R = PAREN.replace('<path', '<path transform="rotate(180 20 120)"');

/* colours of each project: card background, text, accent and the palette of its drawings */
const THEME = {
  coral: {fb:'#ff6a45', ff:'#ffffff', fa:'#e2431f', art:'coral'},
  amber: {fb:'#1d1a16', ff:'#fff3dc', fa:'#c07a00', art:'amber'},
  mint:  {fb:'#17a36b', ff:'#ffffff', fa:'#0d8a57', art:'mint'},
  light: {fb:'#ffffff', ff:'#0d1330', fa:'#2340e0', art:'light'},
  dark:  {fb:'#0b1640', ff:'#dfe6ff', fa:'#2340e0', art:'dark'}
};
const th = p => THEME[p.theme] || THEME.light;
const vars = p => { const c = th(p); return `--fb:${c.fb};--ff:${c.ff};--fa:${c.fa}`; };

/* generated data visuals (no image files) */
const PAL = {
  light: {bg:'#ffffff', fg:'#0d1330', ac:'#2340e0', soft:'#dfe6ff', mid:'#8a91ad', grid:'#eef2ff', dk:'#1a2fb0', top:'#ffffff'},
  ice:   {bg:'#eef2ff', fg:'#0d1330', ac:'#2340e0', soft:'#c9d4ff', mid:'#8a91ad', grid:'#dfe6ff', dk:'#1a2fb0', top:'#ffffff'},
  dark:  {bg:'#0b1640', fg:'#dfe6ff', ac:'#6d84ff', soft:'#1d2c6e', mid:'#7d8bc4', grid:'#13205a', dk:'#2a3a8a', top:'#dfe6ff'},
  cob:   {bg:'#2340e0', fg:'#ffffff', ac:'#b9c7ff', soft:'#3a55ea', mid:'#9fb0ff', grid:'#2c49e6', dk:'#1a2fb0', top:'#ffffff'},
  coral: {bg:'#fff1ec', fg:'#2a1410', ac:'#ff5a36', soft:'#ffcdbf', mid:'#b07a6c', grid:'#ffe0d6', dk:'#b8361a', top:'#ffffff'},
  amber: {bg:'#262019', fg:'#fff3dc', ac:'#ffb020', soft:'#41372a', mid:'#a89a80', grid:'#2f2820', dk:'#a86800', top:'#fff3dc'},
  mint:  {bg:'#e9f8f0', fg:'#0f2a1f', ac:'#14a06a', soft:'#bde9d3', mid:'#6f9a87', grid:'#d3f0e1', dk:'#0b6b45', top:'#ffffff'}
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
    s += `<line x1="24" y1="246" x2="380" y2="246" stroke="${c.fg}" stroke-opacity=".5"/><text x="300" y="40" ${M} fill="${c.ac}">+18%</text>`;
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

function applyTexts(){
  document.documentElement.lang = lang;
  $$('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  $('#lang').setAttribute('aria-label', t('lang.label'));
  $('#tag').textContent = t('ui.project');
  $$('[data-i18n-label]').forEach(el => el.setAttribute('aria-label', t(el.dataset.i18nLabel)));
  buildIntro(); buildFeat(); buildRows(); buildGraph(); buildSkills(); buildTalk(); buildPass(); buildAtlas(); buildFtMini(); buildNums(); buildTraits(); buildAsk(); pcWatch(); buildFan(); if (GL.c) globeBuild(); requestAnimationFrame(atLinks); endSig = null;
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
const status = p => p.status === 'live' ? t('ui.live') : t('ui.wip');
const FIG = {tlr2: 'network', factory: 'iso', garages: 'map'};
/* every project in a row: name, tools, year and state; the picture follows the pointer */
function buildRows(){
  $('#pcs').innerHTML = P.map((p, i) => `<li class="pc" data-id="${p.id}" tabindex="0" role="button" style="${vars(p)}"><div class="pc-win">${art(p.shots[0], th(p).art)}</div>
      <div class="pc-meta"><span class="n">${pad(i + 1)}</span><span class="st">${esc(status(p))} · ${p.year}</span></div><h3>${esc(short(p))}${p.featured ? `<sup>${esc(t('ui.feat'))}</sup>` : ''}</h3><p>${esc(pt(p).q)}</p>
      <div class="pills">${p.tags.slice(0, 4).map(x => `<span>${esc(x)}</span>`).join('')}</div></li>`).join('') +
    `<li class="pc soon"><div class="pc-win"></div><div class="pc-meta"><span class="n">${pad(P.length + 1)}</span></div><h3>${esc(t('row.soon'))}</h3><p>${esc(t('row.soonp'))}</p></li>`;
  $('#rows').innerHTML = P.map((p, i) => `<li class="row" data-id="${p.id}" tabindex="0" role="button" style="${vars(p)}">
      <span class="n">${pad(i + 1)}</span><span class="r-th">${art(p.shots[0], th(p).art)}</span><h3>${esc(pt(p).title)}${p.featured ? `<sup>${esc(t('ui.feat'))}</sup>` : ''}</h3>
      <div class="pills">${p.tags.map(x => `<span>${esc(x)}</span>`).join('')}</div>
      <span class="y">${p.year}</span><span class="st">${esc(status(p))}</span></li>`).join('') +
    `<li class="row soon"><span class="n">${pad(P.length + 1)}</span><span class="r-th"></span><h3>${esc(t('row.soon'))}</h3><div class="pills"><span>${esc(t('row.soonp'))}</span></div><span class="y"></span><span class="st"></span></li>`;
}
/* the projects I'm proudest of: one screen, one project at a time; tabs, arrows, keys or a swipe move between them */
const FEAT = () => P.filter(p => p.featured);
const RIDGE_OF = {tlr2: 'spikes', factory: 'square', garages: 'bumps'};
let ftI = 0, ftT = 0, ftHover = false, ftIn = false, skIn = false;
function buildFeat(){
  const F = FEAT(); if (ftI >= F.length) ftI = 0;
  $('#ftTabs').innerHTML = F.map((p, i) => `<li><button type="button" data-i="${i}" style="${vars(p)}"><span class="ft-th">${art(p.shots[0], th(p).art)}</span><span class="ft-tt"><span class="ft-n">${pad(i + 1)}</span><b>${esc(short(p))}</b></span><i class="ft-pg"><b></b></i></button></li>`).join('');
  if (F.length) renderFeat(ftI, 0);
}
function featTxt(p, i, n){ const d = pt(p);
  return `<div class="ft-in" style="${vars(p)}">
    <p class="ch-k"><span class="ul">${pad(i + 1)} / ${pad(n)}</span><span>${esc(d.type)} · ${p.year}</span></p>
    <h3 class="ch-name"><span class="split-line"><span>${esc(short(p))}</span></span></h3>
    <p class="ch-q">${esc(d.q)}</p>
    <p class="ch-a"><span class="ul">${esc(t('ui.a'))}</span>${esc(d.a)}</p>
    <div class="pills">${p.tags.map(x => `<span>${esc(x)}</span>`).join('')}</div>
    <div class="ch-go"><button class="btn btn-ink btn-big" type="button" data-open="${p.id}"><span>${esc(t('work.open'))}</span>${ARROW}</button><small>${esc(status(p))}</small></div>
  </div>`; }
function featVis(p){ const d = pt(p);
  return `<div class="ft-in" style="${vars(p)}"><div class="ch-win" data-open="${p.id}" data-tag data-title="${esc(d.title)}">${art(p.shots[0], th(p).art)}<span class="ch-chip"><i></i>${esc(status(p))}</span></div><div class="ch-win2">${art(p.shots[1] || p.deck[1], th(p).art)}</div></div>`; }
const drop = el => el.parentNode && el.parentNode.removeChild(el);
function renderFeat(i, dir){
  const F = FEAT(), n = F.length; i = (i + n) % n; const p = F[i]; ftI = i; ftT = 0;
  const tx = $('#ftTxt'), vs = $('#ftVis'), w = $('#work');
  $$('#ftTabs button').forEach((b, k) => { b.classList.toggle('on', k === i); b.querySelector('.ft-pg b').style.transform = 'scaleX(0)'; });
  if ($('#ftMini').children.length) ftMiniOn(!!dir); atLinksOn(p); 
  if ($('#fan')) fanTo(i); if (mapOpen && GL.mode === 'mini') globeSel('h' + P.indexOf(p));
  if (!dir || reduce){ tx.innerHTML = featTxt(p, i, n); rollify(tx); return; }
  const oT = [...tx.children];
  tx.insertAdjacentHTML('beforeend', featTxt(p, i, n)); rollify(tx);
  const nT = tx.lastElementChild;
  oT.forEach(o => { o.classList.add('out'); gsap.to(o.children, {y: -24, opacity: 0, duration: .3, ease: 'power2.in', stagger: .025, overwrite: true, onComplete: () => drop(o)}); });
  gsap.from(nT.querySelectorAll('.ch-k, .ch-name .split-line > span, .ch-q, .ch-a, .pills span, .ch-go'), {y: 40, opacity: 0, duration: .9, ease: 'expo.out', stagger: .035, delay: .22});
}
const featGo = d => renderFeat(ftI + d, d);
$('#ftTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; if (i !== ftI) renderFeat(i, i > ftI ? 1 : -1); });
$('.ft-stage').addEventListener('pointerenter', () => ftHover = true);
$('.ft-stage').addEventListener('pointerleave', () => ftHover = false);
function featTick(dt){
  if (reduce || !ftIn || !mapOpen || ftHover || talkOpen || caseOpen || busy || document.hidden || FEAT().length < 2) return;
  ftT += dt / 9000;
  const bar = $('#ftTabs button.on .ft-pg b'); if (bar) bar.style.transform = `scaleX(${Math.min(ftT, 1)})`;
  if (ftT >= 1) featGo(1);
}
/* a swipe on touch screens */
function swipe(el, fn){ let x0 = null, y0 = 0;
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse'){ x0 = e.clientX; y0 = e.clientY; } });
  el.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) fn(dx < 0 ? 1 : -1); });
}

/* segmented switches (skills mode, map filter) share a sliding pill */
function segMove(seg){ const b = seg.querySelector('button.on'), ind = seg.querySelector('.seg-ind'); if (!b || !b.offsetWidth) return;
  ind.style.width = b.offsetWidth + 'px'; ind.style.transform = `translateX(${b.offsetLeft - 4}px)`; }
const segsMove = () => $$('.seg').forEach(segMove);

/* skills: one at a time with arrows, or all seven side by side */
let skI = -1, skMode = 'one', skFig = null;
function buildSkills(){
  $('#skMini').innerHTML = D.map((d, i) => `<li><button type="button" data-i="${i}"><i></i><span>${esc(pt(d)[0])}</span></button></li>`).join('');

  $('#skOf').textContent = `/ ${pad(D.length)}`;
  $('#skCells').innerHTML = D.map((d, i) => `<li><button type="button" class="sk-cell" data-i="${i}"><span class="fig sk-cf" data-fig="${d.art}"></span><span class="sk-cn"><b>${pad(i + 1)}</b><h4>${esc(pt(d)[0])}</h4><small>${esc(d.tools)}</small></span></button></li>`).join('');
  $$('#skCells .fig').forEach(b => new DotFig(b, b.dataset.fig, mobile() ? 90 : 120));
  if (!skFig) skFig = new DotFig($('#skCanvas'), D[0].art, mobile() ? 150 : 220);
  const k = skI < 0 ? 0 : skI; skI = -1; setSkill(k, false); skFit();
}
/* the text box keeps the height of its longest skill, so nothing below jumps when it changes */
function skFit(){
  const box = $('.sk-txt'); if (!box || !box.offsetWidth) return;
  const c = box.cloneNode(true); /* ids stay: some text sizes depend on them, and the copy is gone before anything else runs */
  c.style.cssText = `position:absolute;visibility:hidden;min-height:0;left:0;box-sizing:border-box;width:${box.getBoundingClientRect().width}px`; box.parentNode.appendChild(c);
  let h = 0; D.forEach(d => { const [n, p] = pt(d); c.children[1].textContent = n; c.children[2].textContent = p;
    c.children[3].innerHTML = d.tools.split(' · ').map(x => `<span>${esc(x)}</span>`).join(''); c.children[4].innerHTML = whereHTML(d); h = Math.max(h, c.offsetHeight); });
  c.remove(); box.style.minHeight = h + 'px';
}
function setSkill(i, anim = true){
  i = (i + D.length) % D.length; if (i === skI) return; const dir = i > skI ? 1 : -1; skI = i;
  const d = D[i], [h, p] = pt(d);
  const put = () => { $('#skNum').textContent = pad(i + 1); $('#skName').textContent = h; $('#skDesc').textContent = p;
    $('#skTools').innerHTML = d.tools.split(' · ').map(x => `<span>${esc(x)}</span>`).join('');
    $('#skFig').textContent = `Fig. ${pad(i + 1)} · ${h}`; $('#skWhere').innerHTML = whereHTML(d); };
  $$('#skMini button').forEach((b, k) => b.classList.toggle('on', k === i));
  skT = 0; $('#skBar').style.transform = 'scaleX(0)';
  skFig && skFig.set(d.art);
  if (!anim || reduce){ put(); return; }
  const els = ['#skNum', '#skName', '#skDesc', '#skTools', '#skWhere'];
  gsap.to(els, {y: -26 * dir, opacity: 0, duration: .22, ease: 'power2.in', stagger: .03, overwrite: true, onComplete: () => {
    put(); gsap.fromTo(els, {y: 36 * dir, opacity: 0}, {y: 0, opacity: 1, duration: .7, ease: 'expo.out', stagger: .05}); }});
}
function setMode(m){
  if (m === skMode) return; skMode = m;
  $$('#skMode button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); segMove($('#skMode'));
  const one = $('#skOne'), all = $('#skAll'), show = m === 'all' ? all : one, hide = m === 'all' ? one : all;
  const swap = () => { hide.hidden = true; show.hidden = false; ScrollTrigger.refresh();
    if (m === 'all') FIGS.forEach(f => { if (all.contains(f.box)) f.shown = false; });
    if (reduce) return;
    gsap.fromTo(show, {opacity: 0, y: 26}, {opacity: 1, y: 0, duration: .7, ease: 'expo.out', clearProps: 'transform'});
    if (m === 'all') gsap.from('.sk-cell', {y: 46, opacity: 0, duration: .8, ease: 'expo.out', stagger: .05}); };
  if (reduce) return swap();
  gsap.to(hide, {opacity: 0, y: -18, duration: .28, ease: 'power2.in', onComplete: swap});
}
$('#skMode').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setMode(b.dataset.m); });
let skT = 0, skHover = false;
const skGo = i => { skT = 0; setSkill(i); };
function skTick(dt){ if (!skIn || skMode !== 'one' || skHover || mapOpen || talkOpen || caseOpen || document.hidden) return; skT += dt; $('#skBar').style.transform = `scaleX(${clamp(skT / 6000, 0, 1)})`; if (skT > 6000){ skT = 0; setSkill(skI + 1); } }
$('#skOne').addEventListener('pointerenter', () => { skHover = true; }); $('#skOne').addEventListener('pointerleave', () => { skHover = false; });
$('#skMini').addEventListener('click', e => { const b = e.target.closest('button'); if (b) skGo(+b.dataset.i); });
$('#skCells').addEventListener('click', e => { const b = e.target.closest('.sk-cell'); if (!b) return; setSkill(+b.dataset.i, false); setMode('one'); });
addEventListener('keydown', e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  if (talkOpen || caseOpen || busy || e.target.closest?.('input, textarea')) return;
  const d = e.key === 'ArrowRight' ? 1 : -1;
  if (mapOpen){ if (ftIn){ e.preventDefault(); featGo(d); } } else if (skIn && skMode === 'one'){ e.preventDefault(); skGo(skI + d); }
});

const TOOLS = [['tg.code', ['Python', 'R', 'SQL', 'Jupyter', 'requests']], ['tg.ml', ['NetworkX', 'PyTorch', 'PyTorch Geometric', 'scikit-learn', 'statsmodels']], ['tg.vis', ['D3.js', 'HTML', 'CSS', 'Bootstrap']], ['tg.biz', ['SAP', 'Monte Carlo']]];
const VIDEOS = [['en', 'videos/intro-en.mp4'], ['es', 'videos/intro-es.mp4']];
let vidLang = 'en';
function buildTalk(){
  $('#tkLine').innerHTML = window.INDEX.slice(0, 3).map(r => { const [a, b] = pt(r); return `<li><b>${esc(r.y)}</b><div><h4>${esc(a)}</h4><p>${esc(b)}</p></div></li>`; }).join('');
  $('#tkTools').innerHTML = TOOLS.map(([k, xs]) => `<div class="tg"><small>${esc(t(k))}</small><div class="pills">${xs.map(x => `<span>${esc(x)}</span>`).join('')}</div></div>`).join('');
  const box = $('#tkVids');
  if (!box.children.length) box.innerHTML = VIDEOS.map(([l]) => `<div class="vd missing${l === vidLang ? ' on' : ''}" data-l="${l}"><video controls playsinline preload="none"></video><div class="vd-ph"><b>${l.toUpperCase()}</b><i class="vd-play"></i><span></span></div></div>`).join('');
  $$('.vd-ph span', box).forEach(x => x.textContent = t('vid.soon'));
  $('#pfCap').textContent = t('me.fig').replace('{n}', PF.n ? PF.n.toLocaleString(lang === 'es' ? 'es-ES' : 'en-GB') : '…');
  requestAnimationFrame(moveTab);
}

/* the portrait: the photo read as a grid of dots; they fly in from all over and shy away from the pointer */
const PF = {n: 0, dots: [], on: false, t0: 0, mx: -999, my: -999};
function portraitBuild(){
  const img = new Image(); img.src = 'img/gaizka.jpg';
  img.onload = () => {
    const cols = innerWidth < 900 ? 52 : 72, rows = Math.round(cols * img.height / img.width);
    const c = document.createElement('canvas'); c.width = cols; c.height = rows; const g = c.getContext('2d');
    g.drawImage(img, 0, 0, cols, rows); const d = g.getImageData(0, 0, cols, rows).data;
    PF.cols = cols; PF.rows = rows; PF.dots = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++){
      const k = (y * cols + x) * 4, l = (d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11) / 255;
      const fx2 = (x / cols - .5) / .5, fy2 = (y / rows - .44) / .56, fall = 1 - smooth(.62, 1.05, Math.hypot(fx2, fy2));
      const v = Math.pow(clamp((.92 - l) / .8, 0, 1), 1.05) * (.15 + .85 * fall); if (v < .06) continue;
      PF.dots.push({x: (x + .5) / cols, y: (y + .5) / rows, v, sx: Math.random(), sy: Math.random() * 1.4 - .2, dl: y / rows * .6 + Math.random() * .25, ox: 0, oy: 0});
    }
    PF.n = PF.dots.length; $('#pfCap').textContent = t('me.fig').replace('{n}', PF.n.toLocaleString(lang === 'es' ? 'es-ES' : 'en-GB'));
  };
}
function portraitFrame(time){
  if (!PF.on || !PF.dots.length) return;
  const cv = $('#portrait'), box = $('#pfBox'), w = box.clientWidth, h = box.clientHeight, r = Math.min(devicePixelRatio || 1, 2);
  if (cv.width !== Math.round(w * r)){ cv.width = Math.round(w * r); cv.height = Math.round(h * r); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
  const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.fillStyle = '#1f45d9';
  const el = (time - PF.t0), cell = w / PF.cols;
  PF.dots.forEach(q => {
    const tt = clamp((el - q.dl) / 1.3, 0, 1), e = 1 - Math.pow(1 - tt, 4);
    let x = (q.sx + (q.x - q.sx) * e) * w, y = (q.sy + (q.y - q.sy) * e) * h;
    const dx = x - PF.mx, dy = y - PF.my, dd = dx * dx + dy * dy, R = 90 * 90;
    const push = dd < R ? (1 - dd / R) * 26 : 0, inv = push ? 1 / Math.sqrt(dd || 1) : 0;
    q.ox += ((dx * inv * push) - q.ox) * .15; q.oy += ((dy * inv * push) - q.oy) * .15;
    g.globalAlpha = .35 + q.v * .65;
    g.beginPath(); g.arc(x + q.ox, y + q.oy, Math.max(.4, q.v * cell * .48), 0, 6.283); g.fill();
  });
}
$('#pfBox').addEventListener('pointermove', e => { const r = $('#pfBox').getBoundingClientRect(); PF.mx = e.clientX - r.left; PF.my = e.clientY - r.top; });
$('#pfBox').addEventListener('pointerleave', () => { PF.mx = PF.my = -999; });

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
const ACC = {atlas: ['#ff6a45', '#fff'], top: ['#2340e0', '#fff'], work: ['#ff6a45', '#fff'], index: ['#f2a516', '#0d1330'], skills: ['#17a36b', '#fff'], about: ['#0d1330', '#fff'], contact: ['#2340e0', '#fff']};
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

/* ============ data figures drawn with points (intro words, skills) ============ */
const R2 = () => rnd() * 2 - 1;
const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
const SHAPES = {};
function shape(kind, n = 160){
  const key = kind + ':' + n; if (SHAPES[key]) return SHAPES[key];
  seed = kind.length * 131 + kind.charCodeAt(0);
  const p = [], s = [], e = [];
  const put = (x, y, z = 1) => { p.push(clamp(x, -.05, 1.05), clamp(y, -.05, 1.05)); s.push(z); };
  const along = (pts, m) => {
    const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++){ const l = Math.hypot(pts[i][0] - pts[i-1][0], pts[i][1] - pts[i-1][1]); seg.push(l); tot += l; }
    for (let k = 0; k < m; k++){ let d = (k + .5) / m * tot, i = 0; while (i < seg.length - 1 && d > seg[i]){ d -= seg[i]; i++; } const f = seg[i] ? d / seg[i] : 0;
      put(pts[i][0] + (pts[i+1][0] - pts[i][0]) * f + R2() * .006, pts[i][1] + (pts[i+1][1] - pts[i][1]) * f + R2() * .006); } };
  switch (kind){
    case 'noise': { const C = [[.2,.3],[.7,.2],[.55,.7],[.85,.6],[.3,.8]]; for (let i = 0; i < n; i++){ if (i % 3 === 0) put(rnd(), rnd(), .8); else { const c = C[i % 5]; put(c[0] + gauss() * .14, c[1] + gauss() * .14, .6 + rnd()); } } break; }
    case 'dust': { for (let i = 0; i < n; i++) put(rnd(), rnd(), .12 + rnd() * .14); break; }
    case 'ring': { for (let i = 0; i < n; i++){ const a = i / n * 6.283, r = .5 + gauss() * .03; put(.5 + Math.cos(a) * r, .5 + Math.sin(a) * r, .7); } break; }
    case 'sig': { const src = $$('.end-sig .sg2'); if (!src.length) return shape('noise', n); const vb = [210, 322, 470, 156];
      const L = src.map(x => x.getTotalLength()), tot = L.reduce((a, b) => a + b, 0); let k = 0;
      src.forEach((x, j) => { const m = j === src.length - 1 ? n - k : Math.round(n * L[j] / tot); for (let i = 0; i < m; i++){ const q = x.getPointAtLength(L[j] * (i + .5) / m); put((q.x - vb[0]) / vb[2], (q.y - vb[1]) / vb[3], .9); } k += m; }); break; }
    case 'question': { const arc = []; for (let k = 0; k <= 30; k++){ const a = Math.PI * (1.05 - k / 30 * 1.55); arc.push([.5 + Math.cos(a) * .26, .3 - Math.sin(a) * .22]); }
      arc.push([.5, .52], [.5, .66]); const dot = Math.round(n * .08); along(arc, n - dot); for (let i = 0; i < dot; i++){ const a = rnd() * 6.28, r = Math.sqrt(rnd()) * .05; put(.5 + Math.cos(a) * r, .86 + Math.sin(a) * r, 1.2); } break; }
    case 'table': case 'sql': { const cols = 5, rows = 8; for (let i = 0; i < n; i++){ const cell = i % (cols * rows), r = Math.floor(cell / cols), c = cell % cols, k = Math.floor(i / (cols * rows));
        put(.04 + c * .2 + k * .028, .06 + r * .115 + (r ? .04 : 0), r === 0 ? 1.5 : .9); } break; }
    case 'chart': case 'forecast': { const f = x => .82 - .62 * (1 / (1 + Math.exp(-(x - .5) * 7))) + Math.sin(x * 19) * .03;
      const m = Math.round(n * .45); for (let i = 0; i < m; i++){ const x = i / (m - 1); put(x, f(x), 1.2); }
      for (let i = m; i < n; i++){ const x = rnd(); if (kind === 'forecast' && x > .7) put(x, f(x) + gauss() * .12 * (x - .6) * 3, .7); else { const b = Math.floor(x * 10) / 10 + .05; put(b + R2() * .025, f(b) + rnd() * (.95 - f(b)), .6); } } break; }
    case 'network': { const H = [[.5,.5]]; for (let k = 0; k < 8; k++){ const a = k / 8 * 6.28; H.push([.5 + Math.cos(a) * .32, .5 + Math.sin(a) * .34]); }
      for (let i = 0; i < n; i++){ const h = i < H.length ? i : 1 + Math.floor(rnd() * 8), c = H[h], r = i < H.length ? 0 : .02 + rnd() * .1, a = rnd() * 6.28;
        put(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, i < H.length ? 3 : .8); if (i >= H.length) e.push([i, h]); }
      for (let k = 1; k < H.length; k++) e.push([0, k], [k, k % 8 + 1]); break; }
    case 'clusters': { const C = [[.25,.3],[.72,.25],[.3,.75],[.75,.72]]; for (let i = 0; i < n; i++){ const c = C[i % 4]; put(c[0] + gauss() * .11, c[1] + gauss() * .11, 1); } break; }
    case 'scrape': { for (let i = 0; i < n; i++){ const r = i % 14, k = Math.floor(i / 14), w = .35 + ((r * 37) % 10) / 16; put(.04 + k / Math.ceil(n / 14) * w, .05 + r * .067, .8); } break; }
    case 'bars': { for (let i = 0; i < n; i++){ const b = i % 8, h = [.4,.65,.5,.85,.7,.95,.6,.78][b], k = Math.floor(i / 8) / Math.ceil(n / 8); put(.06 + b * .125 + R2() * .02, 1 - k * h, 1); } break; }
    case 'heat': { const cols = 12; for (let i = 0; i < n; i++){ const c = i % cols, r = Math.floor(i / cols), v = (Math.sin(c * .7) + Math.cos(r * .9) + 2) / 4; put(c / (cols - 1), r / Math.max(1, Math.ceil(n / cols) - 1), .4 + v * 2.2); } break; }
    default: return shape('clusters', n);
  }
  while (p.length < n * 2) put(rnd(), rnd(), 0);
  return (SHAPES[key] = {p: p.slice(0, n * 2), s: s.slice(0, n), e});
}
const ACCS = ['#ff6a45', '#ffc857', '#17a36b'];
const FIGS = [];
const figIO = new IntersectionObserver(es => es.forEach(en => { const f = en.target._fig; if (!f) return; f.vis = en.isIntersecting; if (f.vis && !f.shown) f.show(); }), {rootMargin: '60px'});
/* a figure assembles from scattered points when it comes into view, and reshapes when its kind changes */
class DotFig {
  constructor(box, kind, n){
    this.box = box; this.kind = kind; this.n = n || 160; this.cv = document.createElement('canvas'); box.appendChild(this.cv); this.g = this.cv.getContext('2d');
    this.ph = Array.from({length: this.n}, () => [Math.random() * 6.28, .5 + Math.random()]);
    this.from = null; this.cur = new Float32Array(this.n * 2); this.cs = new Float32Array(this.n); this.t0 = -99; this.shown = false; this.vis = false;
    box._fig = this; figIO.observe(box); FIGS.push(this);
  }
  show(){ this.shown = true; const p = [], s = []; for (let i = 0; i < this.n; i++){ p.push(Math.random(), Math.random() * 1.2 - .1); s.push(.5); } this.from = {p, s}; this.t0 = reduce ? -99 : gsap.ticker.time; }
  set(kind){ if (kind === this.kind) return; this.from = {p: [...this.cur], s: [...this.cs]}; this.kind = kind; this.t0 = reduce ? -99 : gsap.ticker.time; }
  frame(time){
    const b = this.box, w = b.clientWidth, h = b.clientHeight; if (!w || !h) return;
    const r = Math.min(devicePixelRatio || 1, 2);
    if (this.cv.width !== Math.round(w * r) || this.cv.height !== Math.round(h * r)){ this.cv.width = Math.round(w * r); this.cv.height = Math.round(h * r); }
    const g = this.g, S = shape(this.kind, this.n), F = this.from || S, pd = .07, col = getComputedStyle(b).color;
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h);
    const el = time - this.t0, X = this.cur, Z = this.cs; let done = 1;
    for (let i = 0; i < this.n; i++){
      const tt = clamp((el - (i % 29) / 29 * .45) / 1.1, 0, 1), e = 1 - Math.pow(1 - tt, 3); if (tt < 1) done = 0;
      const ph = this.ph[i];
      X[i * 2] = F.p[i * 2] + (S.p[i * 2] - F.p[i * 2]) * e + Math.sin(time * ph[1] + ph[0]) * .004;
      X[i * 2 + 1] = F.p[i * 2 + 1] + (S.p[i * 2 + 1] - F.p[i * 2 + 1]) * e + Math.cos(time * ph[1] * .8 + ph[0]) * .004;
      Z[i] = F.s[i] + (S.s[i] - F.s[i]) * e;
    }
    const px = i => (pd + X[i * 2] * (1 - pd * 2)) * w, py = i => (pd + X[i * 2 + 1] * (1 - pd * 2)) * h;
    const k = Math.min(w, h) / 360;
    if (S.e.length){ g.globalAlpha = .22 * smooth(.5, 1, clamp(el / 1.4, 0, 1)); g.strokeStyle = col; g.lineWidth = 1; g.beginPath();
      S.e.forEach(([a, c]) => { g.moveTo(px(a), py(a)); g.lineTo(px(c), py(c)); }); g.stroke(); }
    for (let i = 0; i < this.n; i++){ if (Z[i] <= .05) continue;
      const ac = i % 9 === 0 ? 0 : i % 13 === 0 ? 1 : i % 17 === 0 ? 2 : -1;
      g.globalAlpha = ac >= 0 ? .95 : .75; g.fillStyle = ac >= 0 ? ACCS[ac] : col;
      g.beginPath(); g.arc(px(i), py(i), Math.max(1, (1.2 + Z[i] * 1.3) * clamp(k, .7, 1.5)), 0, 6.283); g.fill(); }
    g.globalAlpha = 1;
  }
}
function figsFrame(time){
  if (talkOpen || caseOpen) return;
  for (let i = FIGS.length - 1; i >= 0; i--){ const f = FIGS[i]; if (!f.box.isConnected){ figIO.unobserve(f.box); FIGS.splice(i, 1); continue; } if (f.vis && f.shown && (!mapOpen || atlasEl.contains(f.box))) f.frame(time); }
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

/* "how I work": the section holds still for a moment; each key word is underlined in turn
   and a real project shows what that step looked like */
/* "how I work": the section holds still for a moment; each key word is underlined in turn
   and one drawing builds up beside it: the question, the table of data it needs, the answer it gives */
const wrapTxt = (s, n, max) => { const out = []; let cur = '';
  s.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > n && cur){ out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); });
  if (cur) out.push(cur); if (out.length > max){ out.length = max; out[max - 1] += '…'; } return out; };
function introDrawing(p){
  const d = pt(p); let m = '';
  const L = (k, a, b, dd, cls = '') => { m += `<path class="dr-s${cls ? ' ' + cls : ''}" data-k="${k}" data-a="${a}" data-b="${b}" pathLength="1" d="${dd}"/>`; };
  const F = (k, a, inner) => { m += `<g class="dr-f" data-k="${k}" data-a="${a}">${inner}</g>`; };
  /* 1 · the question */
  L(0, 0, .45, 'M90 40a46 46 0 1 1 0 92a46 46 0 1 1 0-92');
  F(0, .25, '<text class="dr-q" x="90" y="105" text-anchor="middle" dominant-baseline="auto">?</text>');
  F(0, .4, `<text class="dr-l" x="168" y="58">01 · ${esc(t('in.q'))}</text>`);
  L(0, .45, .7, 'M168 84H404M168 106H380M168 128H300', 'dr-v');
  L(0, .6, 1, 'M168 150H430');
  /* 2 · the data it needs */
  L(1, 0, .2, 'M90 132C90 168 96 182 112 204');
  L(1, .1, .4, 'M50 204H430V352H50Z');
  L(1, .25, .45, 'M50 234H430');
  L(1, .3, .5, 'M145 204V352M240 204V352M335 204V352');
  L(1, .35, .55, 'M50 263H430M50 292H430M50 321H430');
  seed = 41;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++){
    const x = 50 + c * 95 + 16, y = 219 + r * 29, a = .45 + r * .09;
    if (c === 3 && r > 0){ const w = 2 + Math.round(rnd() * 5); F(1, a + .05, `<circle class="dr-w" cx="${x + 30}" cy="${y}" r="${w}"/>`); }
    else L(1, a, a + .1, `M${x} ${y}h${r ? 22 + Math.round(rnd() * 34) : 44}`, r ? 'dr-v' : 'dr-h');
  }
  F(1, .2, `<text class="dr-l" x="430" y="192" text-anchor="end">02 · ${esc(t('in.d'))}</text>`);
  /* 3 · the answer */
  L(2, 0, .2, 'M240 352C240 372 238 380 236 398');
  F(2, .15, `<text class="dr-l" x="430" y="380" text-anchor="end">03 · ${esc(t('in.a'))}</text>`);
  L(2, .1, .35, 'M50 404V512H430');
  L(2, .2, .4, 'M50 476H430M50 440H430', 'dr-g');
  L(2, .3, .85, 'M58 500C110 494 140 482 180 470S250 446 292 428S370 414 412 410');
  F(2, .8, '<circle class="dr-dot" cx="412" cy="410" r="6"/><circle class="dr-ring" cx="412" cy="410" r="15"/>');
  return `<svg class="dr" viewBox="0 0 480 530"><g class="dr-ghost">${m}</g><g class="dr-live">${m}</g></svg>`;
}
let DR = [];
function buildIntro(){
  const ul = '<svg class="u" viewBox="0 0 100 12" preserveAspectRatio="none"><path pathLength="1" d="M2 7C22 3 48 10 70 5S92 4 98 6"/></svg>';
  const w = k => `<em class="iw" data-k="${k - 1}"><span>${esc(t('intro.w' + k).replace(/\.$/, '').toLowerCase())}</span>${ul}</em>`;
  $('#inS').innerHTML = esc(t('intro.s')).replace('{q}', w(1)).replace('{d}', w(2)).replace('{a}', w(3));
  $('#inSteps').innerHTML = [1, 2, 3].map(k => `<li data-k="${k - 1}"><b>${pad(k)}</b><p>${esc(t('intro.p' + k))}</p></li>`).join('');
  const p = P[0];
  $('#inEx').innerHTML = introDrawing(p);
  DR = $$('#inEx .dr-live [data-k]').map(e => ({e, k: +e.dataset.k, a: +e.dataset.a, b: e.dataset.b != null ? +e.dataset.b : +e.dataset.a + .15, path: e.tagName === 'path', grid: e.classList.contains('dr-g')}));
  rollify($('#inEx')); inK = -1; introProg(INP);
}
let inK = -1, INP = 0;
const SEG = [[0, .3], [.3, .62], [.62, .94]];
function introProg(p){
  INP = p; const k = p < SEG[1][0] ? 0 : p < SEG[2][0] ? 1 : 2;
  $$('#inS .iw').forEach((e, j) => { const f = clamp((p - SEG[j][0]) / ((SEG[j][1] - SEG[j][0]) * .6), 0, 1); e.querySelector('.u').style.clipPath = `inset(-100% ${((1 - f) * 104).toFixed(1)}% -100% -4%)`; e.classList.toggle('on', j === k); e.classList.toggle('done', j < k); });
  const f = SEG.map(([a, b]) => clamp((p - a) / ((b - a) * .85), 0, 1));
  DR.forEach(o => { const v = clamp((f[o.k] - o.a) / Math.max(o.b - o.a, .01), 0, 1); if (o.grid) o.e.style.opacity = v * .4; else if (o.path){ o.e.style.strokeDashoffset = 1 - v; o.e.style.visibility = v > 0 ? 'visible' : 'hidden'; } else o.e.style.opacity = v; });
  $('.dr-foot')?.classList.toggle('on', f[2] > .85);
  $('.in3-next')?.classList.toggle('on', p > .9);
  if (k === inK) return; inK = k;
  $('#inEx').dataset.k = k;
  $$('#inSteps li').forEach((e, j) => e.classList.toggle('on', j === k));
}

/* ============ colour of the page: it changes softly as each part reaches the middle ============ */
const TONES = {
  blue:  ['#1f45d9', '#ffffff', '#ffffff40', '#ffffff17', 1],
  ink:   ['#0d1330', '#f7f7f4', '#ffffff1f', '#ffffff0b', 1],
  paper: ['#f7f7f4', '#0d1330', '#0d13301c', '#0d133009', 0],
  peach: ['#fff1ec', '#0d1330', '#ff6a452e', '#ff6a4511', 0],
  cream: ['#fbf1dc', '#0d1330', '#c07a0029', '#c07a000f', 0],
  mintl: ['#e6f5ed', '#0d1330', '#17a36b29', '#17a36b0f', 0]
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
  vw = innerWidth; vh = innerHeight;
  if (!reduce){
    gsap.timeline({scrollTrigger: {trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true}})
      .to(['#heroTitle', '#dims'], {yPercent: -10, opacity: .15, ease: 'none'}, 0)
      .to('.tblock', {y: -60, opacity: 0, ease: 'none'}, 0);
    gsap.from('.intro-t .split-line > span', {yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: .08, scrollTrigger: {trigger: '.intro-t', start: 'top 80%'}});
    $$('.wd').forEach(w => {
      gsap.fromTo(w.querySelector('h3 span'), {yPercent: 105}, {yPercent: 0, ease: 'none', scrollTrigger: {trigger: w, start: 'top 92%', end: 'top 55%', scrub: .5}});
      gsap.fromTo(w.querySelectorAll('b, p'), {opacity: 0, y: 30}, {opacity: 1, y: 0, ease: 'none', scrollTrigger: {trigger: w, start: 'top 80%', end: 'top 50%', scrub: .5}});
      gsap.to(w, {x: w.classList.contains('w2') ? -40 : 40, ease: 'none', scrollTrigger: {trigger: w, start: 'top bottom', end: 'bottom top', scrub: true}});
    });
    gsap.from('.in3-l > *, .in3-r', {y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .08, scrollTrigger: {trigger: '#intro', start: 'top 70%'}});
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
  ScrollTrigger.create({trigger: '#intro', start: 'top top', end: 'bottom bottom', onUpdate: s => introProg(s.progress), onRefresh: s => introProg(s.progress)});
  ScrollTrigger.create({trigger: '#skills', start: 'top 60%', end: 'bottom 40%', onToggle: s => { skIn = s.isActive; }});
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
  if (!P.find(p => p.id === id)) return;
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
  gsap.killTweensOf(el);
  gsap.fromTo(el, {yPercent: 100, borderTopLeftRadius: 44, borderTopRightRadius: 44}, {yPercent: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0, duration: 1, ease: 'expo.inOut', clearProps: 'transform,borderRadius', onComplete: then});
  gsap.fromTo('main', {scale: 1}, {scale: .94, opacity: .5, transformOrigin: `50% ${scrollY + vh / 2}px`, duration: 1, ease: 'expo.inOut', clearProps: 'transform,opacity,transformOrigin'});
}
function slideOut(el, then){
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
  talkEl.hidden = false; talkEl.scrollTop = 0; lock(true); moveTab(); cvCheck(); countNums();
  PF.on = true; PF.t0 = gsap.ticker.time + (reduce ? -9 : .35); PF.dots.forEach(q => { q.sx = Math.random(); q.sy = Math.random() * 1.4 - .2; });
  document.documentElement.classList.add('talking'); clearTimeout(navTO); nav.classList.remove('hide'); nav.classList.add('on-blue'); document.body.classList.remove('nav-away');
  $('#talkClose').focus({preventScroll: true, focusVisible: false});
  movePill('about');
  setTalkPage(write ? 'write' : 'who', false);
  if (reduce) return;
  slideIn(talkEl, () => { if (talkOpen) $('main').style.visibility = 'hidden'; });
  gsap.from('.tk-h .split-line > span', {yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: .08, delay: .45});
  gsap.fromTo('#pass', {y: -vh * .7, rotation: -8}, {y: 0, rotation: 0, duration: 1.5, ease: 'elastic.out(1,.65)', delay: .3, clearProps: 'rotation'});
  gsap.from(talkEl.querySelectorAll('.tk-top, .tk-page:not([hidden]) .tk-lead, .tk-page:not([hidden]) .tk-bio p, .tk-vcard, .tk-line li, .tg, .tk-btns, .tw-p, .tw-dl div, .tw-link, .cform label, .cf-foot'), {y: 40, opacity: 0, duration: .9, ease: 'expo.out', stagger: .035, delay: .45});
}
function closeTalk(then){
  if (!talkOpen) return; talkOpen = false; vClose(); setTimeout(() => PF.on = false, 800); $('main').style.visibility = ''; movePill(pillBack);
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
  const hubs = [...P.map(p => ({p})), {soon: 1}, {soon: 2}], nh = hubs.length;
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
   Like the cell in the TLR2 site, one object moves through everything: it sits in the page, grows into the map,
   slides aside to hold every project on a thread, opens into each of the projects I'm proudest of,
   and shrinks into the corner on the way out. Projects are beacons on its surface; the tools they use
   orbit around it on a ring, and little packets of data run along the links. */
const GL = {c: null, x: null, nodes: [], edges: [], dots: null, cam: {x: 0, y: 0, r: 0, yaw: .5, pitch: -.32}, alpha: 0,
  zoom: 1, look: null, drag: null, spin: 0, hover: null, sel: null, mode: 'page', act: null, boost: 0, t: 0, dpr: 1, w: 0, h: 0, lines: []};
const RING = 1.5, TILT = .42;
function globeBuild(){
  if (!GL.c){ GL.c = document.createElement('canvas'); GL.c.id = 'globe'; GL.c.setAttribute('aria-hidden', 'true'); document.body.appendChild(GL.c); GL.x = GL.c.getContext('2d'); }
  const L = graphLayout(false, true), N = [], E = [];
  const fib = (i, n, off, sq) => { const y = (1 - 2 * (i + .5) / n) * sq, q = Math.sqrt(1 - y * y), a = i * 2.39996 + off; return [Math.cos(a) * q, y, Math.sin(a) * q]; };
  if (!GL.dots){ const n = 1100, d = new Float32Array(n * 3); for (let i = 0; i < n; i++){ const p = fib(i, n, 0, 1); d.set(p, i * 3); } GL.dots = d; }
  L.hubs.forEach((h, i) => N.push({k: 'h' + i, kind: 'hub', h: i, soon: !!h.soon, p: fib(i, L.hubs.length, .7, .78), col: h.p ? th(h.p).fa : '#9aa3bd', label: `[${pad(i + 1)}] ${h.p ? short(h.p) : t('gr.soon')}`, pr: h.p}));
  /* each tool takes the place on the ring nearest to the projects that use it, then they spread out evenly */
  const ang = p => { const z = p[1] * Math.sin(TILT) + p[2] * Math.cos(TILT); return Math.atan2(z, p[0]); };
  const want = L.T.map((tl, j) => { let sx = 0, sz = 0; tl.hs.forEach(i => { const a = ang(N[i].p); sx += Math.cos(a); sz += Math.sin(a); }); return {j, a: Math.atan2(sz, sx)}; }).sort((a, b) => a.a - b.a);
  const n = want.length, a0 = n ? want[0].a : 0;
  want.forEach((w, k) => { const tl = L.T[w.j], a = a0 + k / n * Math.PI * 2, x = Math.cos(a) * RING, zz = Math.sin(a) * RING;
    N.push({k: 't' + w.j, kind: 'tool', t: w.j, p: [x, -zz * Math.sin(TILT), zz * Math.cos(TILT)], col: '#0d1330', label: tl.name, hs: tl.hs}); });
  const by = Object.fromEntries(N.map(n => [n.k, n]));
  L.T.forEach((tl, j) => tl.hs.forEach(i => E.push({a: by['h' + i], b: by['t' + j], col: by['h' + i].col, off: Math.random()})));
  N.forEach(n => { n.nb = new Set([n.k]); }); E.forEach(e => { e.a.nb.add(e.b.k); e.b.nb.add(e.a.k); });
  GL.nodes = N; GL.edges = E; GL.by = by; GL.L = L;
}
function globeSize(){ const d = Math.min(devicePixelRatio || 1, 2); GL.dpr = d; GL.w = innerWidth; GL.h = innerHeight; GL.c.width = GL.w * d; GL.c.height = GL.h * d; }

/* where the planet should be right now: each part of the map page has its own place, and between two parts it blends */
const lerpA = (a, b, k) => ({x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, r: a.r + (b.r - a.r) * k, a: a.a + (b.a - a.a) * k});
function globeSlot(){ const gb = $('#logoPl').getBoundingClientRect(); return {x: gb.left + gb.width / 2, y: gb.top + gb.height / 2, r: gb.width * .31, a: 0}; }
function globeAim(){
  const H = innerHeight, W = innerWidth, mob = W < 900;
  if (!mapOpen){
    GL.mode = 'page';
    const sec = $('#index').getBoundingClientRect(), wr = $('#index .wrap').getBoundingClientRect(), hid = document.documentElement.matches('.talking, .casing, .travel');
    const vis = sec.bottom > -60 && sec.top < H + 60, pin = clamp(-sec.top / Math.max(sec.height - H, 1), 0, 1), grow = .78 + .22 * smooth(0, .3, pin);
    GL.pin = pin;
    /* it only shows while the page is light: the labels are drawn for that background */
    const fade = Math.min(1 - smooth(H * .3, H * .6, sec.top), smooth(H * .5, H * .8, sec.bottom));
    if (mob && H < 520) return {x: W * .74, y: wr.top + wr.height * .56, r: Math.min(W * .16, H * .27) * grow, a: vis && !hid ? fade : 0};
    /* on a phone it takes the room left under the words */
    if (mob){ const hb = $('#index .gr-head').getBoundingClientRect().bottom, room = wr.bottom - hb; return {x: W / 2, y: hb + room * .48, r: Math.min(W * .3, H * .22, room * .34) * grow, a: vis && !hid ? fade : 0}; }
    const hd = $('#index .gr-head').getBoundingClientRect(), left = hd.right + 40, cx = left + (W - left) / 2;
    return {x: cx, y: wr.top + wr.height * .53, r: Math.min(H * .34, (W - left) * .27) * grow, a: vis && !hid ? fade : 0};
  }
  const v = $('#mxView').getBoundingClientRect(), pt = $('#portal');
  const A = {
    map: (() => { const pw = !mob && mapEl.classList.contains('sel') ? $('#mxPanel').offsetWidth + 20 : 0, w = v.width - pw;
      return {x: v.left + w / 2, y: v.top + (v.height - 70) / 2, r: Math.min(w / 1.5, v.height - 70) * (mob ? .4 : .3) * GL.zoom, a: 1}; })(),
    all: mob ? globeSlot() : {x: W * .19, y: H * .52, r: Math.min(W * .085, H * .19), a: 1},
    portal: (() => { if (!pt) return globeSlot(); const b = pt.getBoundingClientRect(); return {x: b.left + b.width / 2, y: b.top + b.height / 2, r: b.width / 2, a: 1}; })(),
    ret: globeSlot()
  };
  const secs = [['map', '#atMap'], ['all', '#atAll'], ['portal', '#ptTrack'], ['ret', '#atRet']].map(([k, s]) => [k, $(s)]).filter(s => s[1]);
  const c = H * .5; let i = 0;
  secs.forEach((s, k) => { if (s[1].getBoundingClientRect().top <= c) i = k; });
  const cur = secs[i], nx = secs[i + 1]; let out = A[cur[0]], mode = cur[0];
  if (nx){ const d = nx[1].getBoundingClientRect().top - c, k = smooth(0, 1, 1 - d / (H * .45)); if (k > 0){ out = lerpA(A[cur[0]], A[nx[0]], k); if (k > .5) mode = nx[0]; } }
  /* between the list and the proud ones it fades, so it never crosses that section's title */
  if (cur[0] === 'all' && pt){ const ht = $('#work').getBoundingClientRect().top; if (ht < H){ const before = ht > H * .7; mode = before ? 'all' : 'portal'; out = {...(before ? A.all : A.portal), a: before ? smooth(H * .7, H * .95, ht) : 1 - smooth(H * .5, H * .7, ht)}; } }
  GL.mode = mode; return out;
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
    const i = P.findIndex(p => p.id === li.dataset.id); if (i < 0) return; const y = r.top + Math.min(r.height / 2, 90), d = Math.abs(y - H * .5);
    GL.lines.push({i, x: r.left - 22, y, el: li}); if (d < bd){ bd = d; best = i; } });
  const hv = GL.hover && GL.hover[0] === 'h' ? +GL.hover.slice(1) : null;
  GL.act = hv != null && GL.lines.some(l => l.i === hv) ? hv : best;
  GL.lines.forEach(l => l.el.classList.toggle('on-map', l.i === GL.act));
}
function globeFrame(dt){
  if (!GL.c || reduce && !GL.c.width) return;
  if (GL.w !== innerWidth || GL.h !== innerHeight) globeSize();
  GL.t += dt;
  const m = globeAim(), c = GL.cam, k = 1 - Math.exp(-dt / (GL.boost > 0 ? 120 : 160));
  GL.boost = Math.max(0, GL.boost - dt);
  if (!c.r){ c.x = m.x; c.y = m.y; c.r = m.r; }
  c.x += (m.x - c.x) * k; c.y += (m.y - c.y) * k; c.r += (m.r - c.r) * k; GL.alpha += (m.a - GL.alpha) * k;
  globeCards();
  if (mapOpen && GL.mode !== 'map' && MX.sel) mxSelect(null, null);
  let look = GL.look;
  if (mapOpen && GL.mode === 'all' && GL.act != null) look = lookAt(GL.by['h' + GL.act].p);
  if (mapOpen && GL.mode === 'portal'){ const p = FEAT()[ftI]; if (p) look = lookAt(GL.by['h' + P.indexOf(p)].p); }
  const slot = false; if (document.documentElement.classList.contains('gl-slot') !== slot) document.documentElement.classList.toggle('gl-slot', slot);
  const zi = slot && c.r < 40 ? '165' : '139'; if (GL.c.style.zIndex !== zi) GL.c.style.zIndex = zi;
  if (GL.drag){ /* the hand leads */ }
  else if (look){ const d = Math.atan2(Math.sin(look[0] - c.yaw), Math.cos(look[0] - c.yaw)), kg = 1 - Math.exp(-dt / 300); c.yaw += d * kg; c.pitch += (look[1] - c.pitch) * kg; }
  else { if (!reduce && !GL.hover) c.yaw += dt * .00012; c.yaw += GL.spin; c.pitch += (-.3 - c.pitch) * .02; GL.spin *= .94; }
  globeDraw();
  if (typeof portalFrame === 'function') portalFrame(dt);
  if (typeof v27Frame === 'function') v27Frame(dt);
}
function quad(a, m, b, t){ const u = 1 - t; return [0, 1, 2].map(i => u * u * a[i] + 2 * u * t * m[i] + t * t * b[i]); }
function globeDraw(){
  const x = GL.x, c = GL.cam, a0 = GL.alpha; x.setTransform(GL.dpr, 0, 0, GL.dpr, 0, 0); x.clearRect(0, 0, GL.w, GL.h);
  if (a0 < .01 || c.r < 4) return;
  const mode = mapOpen ? GL.mode : 'page', tiny = c.r < 40, s = clamp(c.r / 220, .4, 1.4);
  const fp = FEAT()[ftI], focus = mode === 'all' && GL.act != null ? 'h' + GL.act : mode === 'portal' && fp ? 'h' + P.indexOf(fp) : GL.sel || GL.hover;
  const on = focus && GL.by[focus] ? GL.by[focus].nb : null;
  const Q = new Map(GL.nodes.map(n => [n.k, globeProject(n.p)]));
  const R = c.r * 1.02;
  /* far side of the planet: faint dots */
  const D = GL.dots, dz = [];
  if (!tiny){ x.fillStyle = rgba('#0d1330', .1 * a0);
    for (let i = 0; i < D.length; i += 3){ const q = globeProject([D[i], D[i + 1], D[i + 2]]); if (q[2] < 0){ const z = 1.1 * s; x.fillRect(q[0] - z / 2, q[1] - z / 2, z, z); } else dz.push(q); } }
  /* the ring of tools */
  const ring = [], RN = 120;
  for (let i = 0; i <= RN; i++){ const a = i / RN * Math.PI * 2, zz = Math.sin(a) * RING; ring.push(globeProject([Math.cos(a) * RING, -zz * Math.sin(TILT), zz * Math.cos(TILT)])); }
  const ringPass = front => { x.lineWidth = 1; for (let i = 0; i < RN; i++){ const p = ring[i], q = ring[i + 1]; if ((p[2] + q[2] >= 0) !== front) continue;
    x.strokeStyle = rgba('#0d1330', (front ? .32 : .1) * a0); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); } };
  if (!tiny) ringPass(false);
  /* links and packets: those behind first */
  const link = (e, front) => { const p = e.a.p, q = e.b.p, mid = p.map((v, i) => (v + q[i]) / 2), l = Math.hypot(...mid) || 1, m = mid.map(v => v / l * Math.max(l * 1.25, 1.3));
    const pts = [], N = 22; for (let i = 0; i <= N; i++) pts.push(globeProject(quad(p, m, q, i / N)));
    const zAvg = pts.reduce((s, v) => s + v[2], 0) / pts.length; if ((zAvg >= -.2) !== front) return;
    const lit = on ? on.has(e.a.k) && on.has(e.b.k) : false, al = (on ? (lit ? .85 : .05) : .22) * a0 * (front ? 1 : .5);
    x.strokeStyle = rgba(lit ? e.col : '#0d1330', al); x.lineWidth = lit ? 1.8 : 1; x.beginPath(); pts.forEach((v, i) => i ? x.lineTo(v[0], v[1]) : x.moveTo(v[0], v[1])); x.stroke();
    if (reduce || (on && !lit)) return;
    const tt = (GL.t * (lit ? .00045 : .00022) + e.off) % 1, pk = globeProject(quad(p, m, q, tt));
    x.fillStyle = rgba(lit ? e.col : '#2340e0', (lit ? 1 : .5) * a0 * (front ? 1 : .4)); x.beginPath(); x.arc(pk[0], pk[1], (lit ? 2.8 : 1.8) * Math.max(s, .7), 0, Math.PI * 2); x.fill(); };
  if (!tiny) GL.edges.forEach(e => link(e, false));
  /* the planet itself: a soft body that hides what is behind it, and the near dots */
  const g = x.createRadialGradient(c.x - R * .35, c.y - R * .4, R * .1, c.x, c.y, R);
  g.addColorStop(0, rgba('#ffffff', .92 * a0)); g.addColorStop(.75, rgba('#eef2ff', .9 * a0)); g.addColorStop(1, rgba('#dfe6ff', .9 * a0));
  x.fillStyle = g; x.beginPath(); x.arc(c.x, c.y, R, 0, Math.PI * 2); x.fill();
  x.strokeStyle = rgba('#2340e0', .25 * a0); x.lineWidth = 1; x.stroke();
  if (!tiny){ dz.forEach(q => { const al = (.12 + .5 * q[2]) * a0, z = (1 + q[2] * .9) * s * 1.3; x.fillStyle = rgba('#2340e0', al); x.fillRect(q[0] - z / 2, q[1] - z / 2, z, z); }); }
  else { x.strokeStyle = rgba('#2340e0', .5 * a0); x.beginPath(); x.ellipse(c.x, c.y, R * 1.45, R * .45, -.2, 0, Math.PI * 2); x.stroke(); }
  if (!tiny){ ringPass(true); GL.edges.forEach(e => link(e, true)); }
  /* beacons and tools, back to front */
  const order = GL.nodes.slice().sort((a, b) => Q.get(a.k)[2] - Q.get(b.k)[2]);
  order.forEach(n => { const q = Q.get(n.k), hub = n.kind === 'hub';
    if (tiny && !hub) return;
    const hidden = hub && q[2] < 0, dim = on && !on.has(n.k), al = (dim ? .2 : 1) * (hidden ? .25 : 1) * a0;
    const r = (hub ? 6.5 : 3.2) * Math.max(s, tiny ? .4 : .75) * q[3];
    if (hub && !n.soon && !hidden && !reduce && !tiny){ const ph = (GL.t * .0007 + n.h * .37) % 1; x.strokeStyle = rgba(n.col, (1 - ph) * .6 * al); x.lineWidth = 1.5; x.beginPath(); x.arc(q[0], q[1], r + ph * 16 * s, 0, Math.PI * 2); x.stroke(); }
    x.globalAlpha = al; x.fillStyle = n.soon ? '#f7f7f4' : n.col; x.strokeStyle = n.soon ? '#9aa3bd' : '#ffffff'; x.lineWidth = n.soon ? 1.4 : tiny ? 1 : 2;
    if (n.soon) x.setLineDash([2, 2]); x.beginPath(); x.arc(q[0], q[1], r, 0, Math.PI * 2); x.fill(); x.stroke(); x.setLineDash([]);
    if (n.k === focus && !tiny){ x.strokeStyle = n.col; x.lineWidth = 1.5; x.beginPath(); x.arc(q[0], q[1], r + 6, 0, Math.PI * 2); x.stroke(); }
    x.globalAlpha = 1; });
  /* threads to the project cards */
  GL.lines.forEach(l => { const q = Q.get('h' + l.i); if (!q) return; const lit = l.i === GL.act, col = GL.by['h' + l.i].col;
    const al = (lit ? .9 : .16) * a0 * (q[2] < 0 ? .4 : 1), mx = (q[0] + l.x) / 2;
    x.strokeStyle = rgba(lit ? col : '#0d1330', al); x.lineWidth = lit ? 1.8 : 1; x.beginPath(); x.moveTo(q[0], q[1]); x.bezierCurveTo(mx, q[1], mx, l.y, l.x, l.y); x.stroke();
    x.fillStyle = rgba(col, Math.max(al, .5 * a0)); x.beginPath(); x.arc(l.x, l.y, lit ? 5 : 3.5, 0, Math.PI * 2); x.fill();
    if (lit && !reduce){ const tt = (GL.t * .0005) % 1, u = 1 - tt, bx = u * u * u * q[0] + 3 * u * u * tt * mx + 3 * u * tt * tt * mx + tt * tt * tt * l.x, by = u * u * u * q[1] + 3 * u * u * tt * q[1] + 3 * u * tt * tt * l.y + tt * tt * tt * l.y;
      x.fillStyle = rgba(col, a0); x.beginPath(); x.arc(bx, by, 3, 0, Math.PI * 2); x.fill(); } });
  /* names */
  if (tiny || mode === 'ret') return;
  const showAll = mode === 'map' || mode === 'page', big = c.r > 150, mob = innerWidth < 900;
  const keep = sel => { const el = $(sel); if (!el || !el.offsetParent && el.id !== 'mxPanel') return; const b = el.getBoundingClientRect(); if (b.width && b.height) boxes.push([b.left - 8, b.top - 8, b.width + 16, b.height + 16]); };
  const boxes = []; keep('#nav'); if (GL.peek != null && mode === 'map') keep('#mxPeek');
  if (mode === 'page'){ keep('#index .gr-head'); }
  if (mode === 'map'){ keep('.at-side'); if (mapEl.classList.contains('sel')) keep('#mxPanel'); keep('.mx-ctl'); keep('#atIndex'); keep('.at-down'); }
  if (mode === 'all'){ keep('#pcs'); keep('#rows'); keep('#atAll .wrap > .h2'); keep('#atAll .at-pp'); keep('#allMode'); }
  if (mapOpen){ keep('#work .ft-head .h2'); keep('#work .ft-head .kick'); keep('#work .ft-sub'); }
  if (mode === 'portal'){ keep('#ptNav'); keep('#ptCue'); }
  const rank = n => (n.k === focus ? 0 : on && on.has(n.k) ? 1 : n.kind === 'hub' ? 2 : 3);
  x.textBaseline = 'middle';
  order.slice().sort((a, b) => rank(a) - rank(b) || Q.get(b.k)[2] - Q.get(a.k)[2]).forEach(n => { const q = Q.get(n.k), lit = on ? on.has(n.k) : false;
    if (!showAll && !lit) return; if (mode === 'portal' && (n.kind === 'hub' || mob)) return; if (mob && mode === 'page' && n.kind === 'tool' && !lit) return;
    if (n.kind === 'tool' && !lit && q[2] < -.6) return;
    if (mode === 'portal' && Math.hypot(q[0] - c.x, q[1] - c.y) < c.r * 1.42) return;
    if (n.kind === 'hub' && !lit && q[2] < -.1) return;
    const dim = on && !lit, al = (dim ? .2 : 1) * (q[2] < 0 && n.kind === 'hub' ? .5 : 1) * a0, right = q[0] >= c.x, dx = right ? 12 : -12;
    x.textAlign = right ? 'left' : 'right';
    if (n.kind === 'hub'){ x.font = `800 ${big ? 15 : 12.5}px "Inter Tight", sans-serif`; x.fillStyle = rgba(n.soon ? '#6b7491' : '#0d1330', al); }
    else { x.font = `${lit ? 600 : 500} ${big ? 12.5 : 11.5}px "Inter Tight", sans-serif`; x.fillStyle = rgba(lit && focus ? GL.by[focus].col : '#0d1330', al * (lit ? 1 : .75)); }
    const tx = q[0] + dx, ty = q[1], tw = x.measureText(n.label).width, bx = right ? tx : tx - tw, bh = n.kind === 'hub' ? 18 : 14;
    if (bx < 6 || bx + tw > innerWidth - 6) return;
    if (boxes.some(b => bx < b[0] + b[2] + 6 && bx + tw + 6 > b[0] && ty - bh / 2 < b[1] + b[3] && ty + bh / 2 > b[1])) return;
    boxes.push([bx, ty - bh / 2, tw, bh]);
    x.lineWidth = 4; x.strokeStyle = rgba('#f7f7f4', al * .9); x.strokeText(n.label, tx, ty); x.fillText(n.label, tx, ty); });
}
/* the node under a point, if any */
function globePick(px, py){
  let best = null, bd = 18 * 18;
  GL.nodes.forEach(n => { const q = globeProject(n.p); if (n.kind === 'hub' && q[2] < -.05 || q[2] < -.6) return; const d = (q[0] - px) ** 2 + (q[1] - py) ** 2; if (d < bd){ bd = d; best = n; } });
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
    if (d){ const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true;
      GL.cam.yaw = d.yaw + dx * .006; GL.cam.pitch = clamp(d.pitch - dy * .004, -1.1, 1.1); GL.spin = (e.clientX - d.lx) * .0006; d.lx = e.clientX; mapEl.classList.add('grab'); return; }
    const n = globePick(e.clientX, e.clientY); GL.hover = n ? n.k : null; v.style.cursor = n ? 'pointer' : '';
    if (!GL.sel && n && n.kind === 'hub') mxPeek(n.h); else if (!n) mxPeek(null);
  }, {passive: true});
  const up = e => { const d = GL.drag; if (!d) return; GL.drag = null; mapEl.classList.remove('grab');
    if (d.moved) return; const n = globePick(e.clientX, e.clientY);
    if (!n){ mxSelect(null, null); return; }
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
  $('#atLegend').innerHTML = `<span class="ul">${esc(t('at.list'))}</span><ol>` + L.hubs.map((h, i) => h.soon
      ? `<li><div class="lg soon"><i></i><b>[${pad(i + 1)}] ${esc(t('gr.soon'))}</b><span>${esc(t('gr.soonp'))}</span></div></li>`
      : `<li><button type="button" class="lg" data-lh="${i}" style="${vars(h.p)}"><i></i><b>[${pad(i + 1)}] ${esc(short(h.p))}</b><span>${esc(pt(h.p).type)} · ${h.p.year}${h.p.featured ? ' · ★' : ''}</span></button></li>`).join('') + '</ol>';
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
    if (hb.soon) return mxPanel(`<span class="ul">[${pad(h + 1)}]</span><h3>${esc(t('gr.soon'))}</h3><p class="mx-a">${esc(t('gr.soonx'))}</p>`);
    const p = hb.p, d = pt(p), tl = G.T.map((x, j) => x.hs.includes(h) ? `<button type="button" data-mt="${j}">${esc(x.name)}</button>` : '').join('');
    const fi = FEAT().indexOf(p);
    return mxPanel(`<p class="mx-ref" style="${vars(p)}"><i></i>REF ${ref(p)} · ${esc(d.type)} · ${p.year} · ${esc(status(p))}</p>
      <h3>${esc(short(p))}</h3><div class="mx-shot" style="${vars(p)}">${art(p.shots[0], th(p).art)}</div><p class="mx-q">${esc(d.q)}</p><p class="mx-a">${esc(d.a)}</p>
      <span class="ul">${esc(t('gr.tools'))}</span><div class="pills mx-pills">${tl}</div>
      <div class="mx-go"><button class="btn btn-ink btn-big" type="button" data-open="${p.id}"><span>${esc(t('work.open'))}</span>${ARROW}</button>${fi >= 0 ? `<button class="btn btn-line btn-big" type="button" data-tofeat="${fi}"><span>${esc(t('gr.tofeat'))}</span>${ARROW}</button>` : ''}</div>`);
  }
  const used = G.T[tt].hs.map(i => { const p = G.hubs[i].p; return `<li><button type="button" data-mh="${i}" style="${vars(p)}"><i></i><b>${esc(short(p))}</b><span>${esc(pt(p).type)} · ${p.year}</span></button></li>`; }).join('');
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
  const fi = +x.dataset.tofeat; if (fi !== ftI) renderFeat(fi, 1); atScroll('#work');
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
$('#mxIn').addEventListener('click', () => { GL.zoom = clamp(GL.zoom * 1.25, .6, 2.4); });
$('#mxOut').addEventListener('click', () => { GL.zoom = clamp(GL.zoom / 1.25, .6, 2.4); });
$('#mxFit').addEventListener('click', () => { GL.zoom = 1; mxSelect(null, null); });

/* the skills behind the projects, with where each one was used */
function whereHTML(d){
  const ps = (d.proj || []).map(id => P.find(p => p.id === id)).filter(Boolean), cls = d.cls || [];
  return `<span class="ul">${esc(t('sk.where'))}</span><div class="wh">
    <div><small>${esc(t('sk.proj'))}</small>${ps.length ? `<div class="wh-p">${ps.map(p => `<button type="button" data-open="${p.id}" style="${vars(p)}"><i></i>${esc(short(p))}</button>`).join('')}</div>` : `<p class="wh-none">${esc(t('sk.none'))}</p>`}</div>
    ${cls.length ? `<div><small>${esc(t('sk.class'))}</small><ul>${cls.map(c => `<li>${esc(pt(c))}</li>`).join('')}</ul></div>` : ''}</div>`;
}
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
  GL.boost = 1400; GL.spin = .05; GL.zoom = 1;
  gsap.to('main', {opacity: 0, duration: .6, ease: 'power2.inOut'});
  gsap.to(atlasEl, {opacity: 1, duration: .6, ease: 'power2.inOut', delay: .15});
  setTimeout(() => {
    if (!mapOpen) return; $('main').style.visibility = 'hidden'; gsap.set('main', {clearProps: 'opacity'});
    gsap.fromTo($$('.at-side, .mx-ctl, .mx-tools, .at-down, .at-home, .at-index'), {opacity: 0, y: 20}, {opacity: 1, y: 0, duration: .8, ease: 'expo.out', stagger: .06, clearProps: 'transform'});
    after(); }, 700);
}
function closeAtlas(then){
  if (!mapOpen || flying) return; setFull(false); mapOpen = false; $('main').style.visibility = ''; nav.classList.remove('hide'); document.documentElement.classList.remove('atlas'); mxPeek(null);
  if (atPushed){ atPushed = false; try { history.back(); } catch(err) {} }
  const done = () => { atlasEl.hidden = true; lock(false); if (typeof then === 'function') then(); else lastFocus?.focus?.({preventScroll: true}); };
  if (reduce || !GR) return done();
  GL.boost = 1400; GL.spin = -.05; GL.sel = null; GL.look = null; GL.hover = null;
  gsap.fromTo('main', {opacity: 0}, {opacity: 1, duration: .7, ease: 'power2.inOut', delay: .1, clearProps: 'opacity'});
  gsap.to(atlasEl, {opacity: 0, duration: .5, ease: 'power2.inOut', onComplete: () => { gsap.set(atlasEl, {clearProps: 'opacity'}); done(); }});
}
addEventListener('popstate', () => { if (mapOpen && location.hash !== '#mapa'){ atPushed = false; closeAtlas(); } });
$('#atBack').addEventListener('click', () => closeAtlas());
$('#atBack2').addEventListener('click', () => closeAtlas());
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

/* ============ the end of the map page: keep scrolling and the ring fills; when it is full you are back on the site ============ */
let pull = 0, pullT = 0;
const ret = $('#atRet');
function pullSet(v){
  pull = clamp(v, 0, 1); ret.style.setProperty('--p', pull.toFixed(3)); ret.classList.toggle('pulling', pull > 0);
  clearTimeout(pullT);
  if (pull >= 1){ pull = 0; closeAtlas(); setTimeout(() => ret.style.setProperty('--p', 0), 600); return; }
  pullT = setTimeout(() => { const o = {v: pull}; gsap.to(o, {v: 0, duration: .6, ease: 'power2.out', onUpdate: () => { pull = o.v; ret.style.setProperty('--p', pull.toFixed(3)); }, onComplete: () => ret.classList.remove('pulling')}); }, 380);
}
const atEnd = () => atlasEl.scrollTop + atlasEl.clientHeight >= atlasEl.scrollHeight - 3;
atlasEl.addEventListener('wheel', e => { if (!mapOpen || flying) return; if (atEnd() && e.deltaY > 0) pullSet(pull + Math.min(e.deltaY, 120) / 520); }, {passive: true});
let pullY = null;
atlasEl.addEventListener('touchstart', e => { pullY = e.touches[0].clientY; }, {passive: true});
atlasEl.addEventListener('touchmove', e => { if (pullY == null || !atEnd()) return; const dy = pullY - e.touches[0].clientY; if (dy > 0) pullSet(dy / 160); }, {passive: true});
atlasEl.addEventListener('touchend', () => { pullY = null; }, {passive: true});

/* ============ the work I'm proudest of: a fan of cards you can drag round ============ */
const FAN = {f: 0, drag: null};
function buildFan(){
  const F = FEAT();
  $('#ftVis').innerHTML = `<div class="fan" id="fan">${F.map((p, i) => `<div class="fan-c" data-i="${i}" style="${vars(p)}"><div class="fan-w">${art(p.shots[0], th(p).art)}</div><div class="fan-b"><span>${pad(i + 1)}</span><b>${esc(short(p))}</b><i>${esc(status(p))}</i></div></div>`).join('')}</div>`;
  FAN.f = ftI; fanPaint();
}
function fanPaint(){
  const cs = $$('#fan .fan-c'), n = cs.length; if (!n) return;
  cs.forEach((c, i) => { let o = i - FAN.f; o = ((o % n) + n * 1.5) % n - n / 2; const a = Math.abs(o);
    c.style.transform = `rotate(${(o * 17).toFixed(2)}deg) translateY(${(a * 26).toFixed(1)}px) scale(${(1 - a * .1).toFixed(3)})`;
    c.style.zIndex = 20 - Math.round(a * 4); c.style.opacity = clamp(1.25 - a * .38, 0, 1); c.classList.toggle('on', a < .5); });
}
function fanTo(i){ gsap.killTweensOf(FAN); const n = FEAT().length; let d = i - FAN.f; d = ((d % n) + n * 1.5) % n - n / 2;
  if (reduce){ FAN.f = i; fanPaint(); return; } gsap.to(FAN, {f: FAN.f + d, duration: .9, ease: 'expo.out', onUpdate: fanPaint, onComplete: () => { FAN.f = ((Math.round(FAN.f) % n) + n) % n; fanPaint(); }}); }
(() => { const el = $('#ftVis');
  el.addEventListener('pointerdown', e => { if (!e.target.closest('.fan-c')) return; FAN.drag = {x: e.clientX, f: FAN.f, moved: false, id: e.pointerId}; gsap.killTweensOf(FAN); });
  addEventListener('pointermove', e => { const d = FAN.drag; if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 6){ d.moved = true; el.classList.add('grab'); } FAN.f = d.f - dx / 240; fanPaint(); }, {passive: true});
  addEventListener('pointerup', e => { const d = FAN.drag; if (!d) return; FAN.drag = null; el.classList.remove('grab'); const n = FEAT().length;
    if (d.moved){ const i = ((Math.round(FAN.f) % n) + n) % n; if (i !== ftI) renderFeat(i, 1); else fanTo(i); return; }
    const c = e.target.closest && e.target.closest('.fan-c'); if (!c) return fanTo(ftI); const i = +c.dataset.i;
    if (i === ftI) openCase(FEAT()[i].id, e); else renderFeat(i, 1); });
  el.addEventListener('wheel', e => { if (Math.abs(e.deltaX) < 8 || Math.abs(e.deltaX) < Math.abs(e.deltaY)) return; e.preventDefault(); if (FAN.wl) return; FAN.wl = 1; setTimeout(() => FAN.wl = 0, 500); featGo(e.deltaX > 0 ? 1 : -1); }, {passive: false});
  if (fine) el.addEventListener('pointermove', e => { const c = $('#fan .fan-c.on'); if (!c || FAN.drag) return; const r = c.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
    gsap.to(c.querySelector('.fan-w'), {rotationY: clamp(dx, -.6, .6) * 14, rotationX: -clamp(dy, -.6, .6) * 10, duration: .6, ease: 'power3.out', overwrite: 'auto'}); }, {passive: true});
})();

/* ============ skills: drag the figure to the next one, or hover the names ============ */
(() => {

})();

/* ============ the card: ask me something, and tools that say where they were used ============ */
let askI = -1;
function buildAsk(){
  $('#askQ').innerHTML = [1, 2, 3, 4, 5, 6].map(k => `<button type="button" data-k="${k}">${esc(t('ask.q' + k))}</button>`).join('');
  const k = askI < 0 ? 1 : askI; askI = -1; askSet(k, false);
}
function askSet(k, anim = true){
  if (k === askI) return; askI = k; $$('#askQ button').forEach(b => b.classList.toggle('on', +b.dataset.k === k));
  const a = $('#askA'), txt = t('ask.a' + k); a.innerHTML = `<span class="ask-qq">${esc(t('ask.q' + k))}</span><p></p>`; const p = a.querySelector('p');
  if (!anim || reduce){ p.textContent = txt; return; }
  const o = {n: 0}; gsap.killTweensOf(o); gsap.to(o, {n: txt.length, duration: Math.min(1.6, txt.length / 70), ease: 'none', onUpdate: () => { p.textContent = txt.slice(0, Math.round(o.n)); }});
}
$('#askQ').addEventListener('click', e => { const b = e.target.closest('button'); if (b) askSet(+b.dataset.k); });
function toolInfo(name){
  const ps = P.filter(p => p.tags.some(x => x.toLowerCase() === name.toLowerCase())), ds = D.filter(d => d.tools.split(' · ').some(x => x.toLowerCase() === name.toLowerCase()));
  const box = $('#tkTinfo');
  box.innerHTML = `<b>${esc(name)}</b><span class="ti-k">${esc(t('me.tin'))}</span>` +
    (ps.length ? `<div class="wh-p">${ps.map(p => `<button type="button" data-open="${p.id}" style="${vars(p)}"><i></i>${esc(short(p))}</button>`).join('')}</div>` : `<p>${esc(t('me.tnone'))}</p>`) +
    (ds.length ? `<p class="ti-s">${ds.map(d => esc(pt(d)[0])).join(' · ')}</p>` : '');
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
/* ============ the card: a few lines on how I am ============ */
function buildTraits(){
  $('#tkTraits').innerHTML = [1, 2, 3, 4].map(k => `<li><b>${pad(k)}</b><h4>${esc(t('me.t' + k + 'h'))}</h4><p>${esc(t('me.t' + k + 'p'))}</p></li>`).join('');
}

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
if (fine){
  const ps = $('#pass');
  talkEl.addEventListener('pointermove', e => { const r = ps.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5, near = Math.abs(dx) < 1 && Math.abs(dy) < .9;
    gsap.to(ps, {rotationY: near ? dx * 10 : 0, rotationX: near ? -dy * 6 : 0, duration: .8, ease: 'power3.out', overwrite: 'auto'}); }, {passive: true});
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
/* the work I'm proudest of, tied back to the map: a small copy of it lights up the project on show and its tools */
function buildFtMini(){
  const L = graphLayout(false, true), F = FEAT(); let s = '';
  L.T.forEach((tl, j) => tl.hs.forEach(i => { s += `<path class="fm-e" data-h="${i}" pathLength="1" d="M${L.hubs[i].x} ${L.hubs[i].y}L${tl.x} ${tl.y}"/>`; }));
  L.hubs.forEach((h, i) => { s += `<path class="fm-c" data-h="${i}" pathLength="1" d="M${L.cx} ${L.cy}L${h.x} ${h.y}"/>`; });
  L.T.forEach((tl, j) => { s += `<circle class="fm-t" data-t="${j}" data-hs="${tl.hs.join(',')}" cx="${tl.x}" cy="${tl.y}" r="12"/>`; });
  L.hubs.forEach((h, i) => { const fi = h.p ? F.indexOf(h.p) : -1; s += `<circle class="fm-n${h.soon ? ' soon' : ''}${fi >= 0 ? ' f' : ''}" data-h="${i}"${fi >= 0 ? ` data-fi="${fi}"` : ''} cx="${h.x}" cy="${h.y}" r="${h.soon ? 16 : 26}" style="${h.p ? vars(h.p) : ''}"/>`; });
  s += `<circle class="fm-core" cx="${L.cx}" cy="${L.cy}" r="40"/>`;
  const m = $('#ftMini'); m.setAttribute('viewBox', `-60 -60 ${L.W + 120} ${L.H + 120}`); m.innerHTML = s; ftMiniOn(false);
}
function ftMiniOn(anim = true){
  const p = FEAT()[ftI]; if (!p) return; const h = P.indexOf(p);
  $$('#ftMini [data-h]').forEach(e => e.classList.toggle('on', +e.dataset.h === h));
  $$('#ftMini .fm-t').forEach(e => e.classList.toggle('on', e.dataset.hs.split(',').map(Number).includes(h)));
  if (anim && !reduce) gsap.fromTo($$('#ftMini .on.fm-e, #ftMini .on.fm-c'), {strokeDashoffset: 1}, {strokeDashoffset: 0, duration: .9, ease: 'expo.out', stagger: .05});
}
$('#ftMini').addEventListener('click', e => { const n = e.target.closest('[data-fi]'); if (!n) return; const i = +n.dataset.fi; if (i !== ftI) renderFeat(i, i > ftI ? 1 : -1); });
/* about me, in numbers */
function buildNums(){
  const tools = TOOLS.reduce((a, [, xs]) => a + xs.length, 0);
  $('#tkNums').innerHTML = [[3, lang === 'es' ? 'º' : 'rd', 'me.n1'], [3, '', 'me.n2'], [P.length, '', 'me.n3'], [tools, '', 'me.n4']].map(([v, suf, k]) => `<div><b data-to="${v}">${v}</b><i>${suf}</i><span>${esc(t(k))}</span></div>`).join('');
}
function countNums(){ if (reduce) return; $$('#tkNums b').forEach((b, i) => { const o = {v: 0}, to = +b.dataset.to; gsap.to(o, {v: to, duration: 1.4, delay: .7 + i * .1, ease: 'expo.out', onUpdate: () => b.textContent = Math.round(o.v)}); }); }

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
  curtain(next === 'es' ? 'Español' : 'English', () => {
    const y = scrollY; lang = next;
    try { localStorage.setItem('lang', lang); } catch(e) {}
    applyTexts(); scenes(); scrollTo(y, true); movePill(pillSec);
  });
});

/* ============ start ============ */
applyTexts();
globeBuild(); globeSize();
setTone('blue', true);
portraitBuild();
scenes();
gsap.ticker.add((time, dt) => {
  if (dimsDirty && scrollY < 4 && !busy){ dimsDirty = false; heroDims(false); }
  figsFrame(time); portraitFrame(time); featTick(dt); skTick(dt); globeFrame(dt);
  const max = document.documentElement.scrollHeight - vh, p = max > 0 ? clamp(scrollY / max, 0, 1) : 0;
  $('#bar').style.transform = `scaleX(${p})`; $('#pillProg').style.transform = `scaleX(${p})`;
});
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (Math.abs(innerWidth - vw) < 2 && Math.abs(innerHeight - vh) < 120) return; const wasM = mobile(); vw = innerWidth; vh = innerHeight; if (wasM !== mobile()) buildGraph(); skFit(); scenes(); segsMove(); if (mapOpen){ buildMap(); const f = mxFitVals(); MX.fit = f.s; mxSelect(null, null); } else MXG = null; }, 200); });
document.fonts?.ready.then(() => { skFit(); heroDims(false); ScrollTrigger.refresh(); });
addEventListener('load', () => ScrollTrigger.refresh());

function heroIn(){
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


/* ============ the work I'm proudest of: each beacon opens into a whole screen ============
   The stage stays put while you scroll. The planet turns until a project's beacon faces you, then the beacon
   opens: a circle of the project's colour grows out of it until it fills the screen, with the project inside.
   Before the next one it closes back into the beacon. Nothing sits on top of anything else. */
var PT = PT || {open: 0, last: -1, live: {}};
function buildFan(){
  PT = PT || {open: 0, last: -1, live: {}};
  const F = FEAT(), st = $('.ft-stage');
  if (!$('#ptTrack')){ const tr = document.createElement('div'); tr.className = 'pt-track'; tr.id = 'ptTrack'; st.parentNode.insertBefore(tr, st); tr.appendChild(st); }
  $('#ptTrack').style.setProperty('--n', Math.max(F.length, 1));
  if (!$('#portal')) st.insertAdjacentHTML('afterbegin', '<div class="pt-anchor" id="portal" aria-hidden="true"></div><div class="pt-panels" id="ptPanels"></div><p class="pt-cue" id="ptCue"></p>');
  $('#ptPanels').innerHTML = F.map((p, i) => { const d = pt(p), figs = (d.figs || []).slice(0, 3);
    return `<article class="pp" data-i="${i}" style="${vars(p)}" aria-hidden="true"><div class="pp-in">
      <div class="pp-txt">
        <p class="pp-k"><b>${pad(i + 1)} / ${pad(F.length)}</b><span>${esc(d.type)} · ${p.year}</span></p>
        <h3 class="pp-name">${esc(short(p))}</h3>
        <p class="pp-q">${esc(d.q)}</p>
        <p class="pp-a">${esc(d.a)}</p>
        ${figs.length ? `<div class="pp-figs">${figs.map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div>` : ''}
        <div class="pp-tags">${p.tags.map(x => `<span>${esc(x)}</span>`).join('')}</div>
        <button class="pp-go" type="button" data-open="${p.id}"><span>${esc(t('work.open'))}</span>${ARROW}</button>
      </div>
      <div class="pp-vis"><div class="pp-win" data-open="${p.id}"><div class="pp-bar"><i></i><i></i><i></i><span>${esc(status(p))}</span></div><div class="pp-art">${art(p.shots[0], th(p).art)}</div></div></div>
    </div></article>`; }).join('');
  /* a project with a site of its own shows it live in its window */
  F.forEach((p, i) => { if (!p.demo || innerWidth < 900 || PT.live[p.id] === false) return;
    const put = () => { const w = $(`#ptPanels .pp[data-i="${i}"] .pp-art`); if (w) w.innerHTML = `<iframe src="${esc(p.demo)}" title="${esc(short(p))}" loading="lazy" tabindex="-1"></iframe>`; };
    if (PT.live[p.id]) return put();
    fetch(p.demo, {method: 'HEAD'}).then(r => { PT.live[p.id] = r.ok; if (r.ok) put(); }).catch(() => { PT.live[p.id] = false; }); });
  if (!$('#ptNav')){ const nv = document.createElement('ol'); nv.className = 'pt-nav'; nv.id = 'ptNav'; st.appendChild(nv); }
  $('#ptNav').innerHTML = F.map((p, i) => `<li><button type="button" data-i="${i}" style="${vars(p)}"><b>${pad(i + 1)}</b><span>${esc(short(p))}</span><i><s></s></i></button></li>`).join('');
  $('#ptCue').textContent = t('ft.cue');
  PT.last = -1;
}
function fanPaint(){}
function fanTo(){}
function featTick(){}
function ptSeg(){ const tr = $('#ptTrack'); if (!tr) return null; const r = tr.getBoundingClientRect(), H = innerHeight, n = FEAT().length || 1;
  const p = clamp(-r.top / Math.max(r.height - H, 1), 0, 1), f = Math.min(p * n, n - 1e-4), i = Math.floor(f); return {r, n, p, i, s: f - i}; }
function portalFrame(dt){
  if (!mapOpen) return; const g = ptSeg(); if (!g) return; const F = FEAT(); if (!F.length) return;
  const H = innerHeight, W = innerWidth, inside = g.r.top < H * .5 && g.r.bottom > H * .5;
  if (inside && g.i !== ftI){ ftI = g.i; ftT = 0; }
  const want = !inside ? 0 : smooth(.06, .32, g.s) * (g.i === g.n - 1 ? 1 : 1 - smooth(.72, .95, g.s));
  PT.open += (want - PT.open) * (1 - Math.exp(-dt / 110));
  const o = PT.open < .002 ? 0 : PT.open, st = $('.pt-track .ft-stage').getBoundingClientRect();
  /* the circle grows from the beacon, wherever the planet has put it */
  const hb = GL.by && F[ftI] ? GL.by['h' + P.indexOf(F[ftI])] : null, q = hb ? globeProject(hb.p) : [W / 2, H / 2, 1];
  const cx = (q[2] > 0 ? q[0] : GL.cam.x) - st.left, cy = (q[2] > 0 ? q[1] : GL.cam.y) - st.top;
  const R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.02, e = o * o * (3 - 2 * o);
  $$('#ptPanels .pp').forEach((pp, k) => { const on = k === ftI && e > 0;
    pp.style.clipPath = on ? `circle(${(e * R).toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)` : 'circle(0px at 50% 50%)';
    pp.style.visibility = on ? 'visible' : 'hidden'; pp.setAttribute('aria-hidden', on && e > .9 ? 'false' : 'true');
    if (on){ const k2 = smooth(.35, 1, e); pp.style.setProperty('--k', k2.toFixed(3)); } });
  document.documentElement.classList.toggle('pt-full', e > .9 && inside);
  const cue = $('#ptCue'); if (cue) cue.style.opacity = (inside ? 1 - smooth(0, .25, e) : 0).toFixed(3);
  $$('#ptNav button').forEach((b, k) => { b.classList.toggle('on', k === ftI); const s = b.querySelector('s'); if (s) s.style.transform = `scaleX(${k < g.i ? 1 : k === g.i && inside ? g.s.toFixed(3) : 0})`; });
  $('#ptNav').classList.toggle('on-color', e > .6);
  if (PT.last !== ftI){ PT.last = ftI; const p = F[ftI]; if (p) $('#ptNav').style.cssText = vars(p); }
}
function ptGo(i){ const tr = $('#ptTrack'); if (!tr) return; const r = tr.getBoundingClientRect(), n = FEAT().length || 1, H = innerHeight;
  const y = atlasEl.scrollTop + r.top + (i + .5) / n * (r.height - H);
  reduce ? atlasEl.scrollTop = y : gsap.to(atlasEl, {scrollTop: y, duration: 1.4, ease: 'expo.inOut'}); }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#ptNav button'); if (!b) return; e.preventDefault(); ptGo(+b.dataset.i); });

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
  if (reduce || !lenis){ scrollTo(0, y); return; }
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

/* skills: click the figure to move on (left half goes back), the names work too, and so do the arrow keys */
(() => {
  const vis = $('#skVis'); if (!vis) return;
  vis.insertAdjacentHTML('beforeend', '<span class="sk-cur" id="skCur" aria-hidden="true"><i></i><b></b></span>');
  const cur = $("#skCur");
  const side = e => { const r = vis.getBoundingClientRect(); return e.clientX < r.left + r.width * .35 ? -1 : 1; };
  const label = d => { const n = D.length || 7, k = ((skI + d) % n + n) % n; cur.querySelector('b').textContent = `${d < 0 ? '←' : ''} ${pad(k + 1)} ${D[k] ? pt(D[k])[0] : ''} ${d > 0 ? '→' : ''}`.trim(); cur.classList.toggle('back', d < 0); };
  vis.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = vis.getBoundingClientRect(); cur.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`; label(side(e)); vis.classList.add('cur-on'); }, {passive: true});
  vis.addEventListener('pointerleave', () => vis.classList.remove('cur-on'));
  vis.addEventListener('click', e => { skGo(skI + side(e)); label(side(e)); });
})();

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
