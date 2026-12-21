/* ============ one small working example per skill ============
   Each demo is drawn on a canvas and has one control. All of it runs on made-up data, but the maths is real:
   the Kalman filter filters, k-means groups and the Monte Carlo simulation counts its own results.
   make(L) returns {ctl, set(v), draw(g, w, h, t), say(), point(x, y), tap(x, y)}. L: 0 English, 1 Spanish. */
window.DEMOS = (() => {
  const C = {fg: '#23252b', dim: '#23252b99', line: '#23252b2b', soft: '#23252b0f', mint: '#3f8a88', sun: '#b48a45', coral: '#b4694f', blue: '#3f56c7', bg: '#ecebe7', card: '#e2e0da'};
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
  const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  const norm = r => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(TAU * r());
  const ease = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const path = (g, pts, c, w = 2, dash) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.setLineDash([]); };
  const box = (g, x, y, w, h, r, c, s) => { g.beginPath(); g.roundRect(x, y, Math.max(w, 0), Math.max(h, 0), r); if (c){ g.fillStyle = c; g.fill(); } if (s){ g.strokeStyle = s; g.lineWidth = 1; g.stroke(); } };
  const txt = (g, s, x, y, c = C.fg, size = 12, al = 'left', we = 600) => { g.font = `${we} ${size}px "Inter Tight", sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };

  /* 1 · graphs: raise the confidence you ask for and watch which links hold */
  function network(L){
    const r = rng(91), N = [{x: .5, y: .5, s: 1}], E = [], al = []; let v = .55, hov = -1;
    for (let k = 0; k < 6; k++){ const a = k / 6 * TAU + .3; N.push({x: .5 + Math.cos(a) * .27, y: .5 + Math.sin(a) * .3, s: .62}); E.push([0, k + 1, .72 + r() * .27]); }
    for (let i = 0; i < 30; i++){ const k = 1 + i % 6, a = (k - 1) / 6 * TAU + .3 + (r() - .5) * 1.5, d = .1 + r() * .09;
      N.push({x: clamp(N[k].x + Math.cos(a) * d, .05, .95), y: clamp(N[k].y + Math.sin(a) * d * 1.1, .07, .93), s: .34}); E.push([k, N.length - 1, .4 + r() * .6]); }
    for (let i = 0; i < 26; i++){ const a = 1 + Math.floor(r() * 36), b = 1 + Math.floor(r() * 36); if (a !== b) E.push([a, b, .4 + r() * .5]); }
    const deg = () => { const d = N.map(() => 0); E.forEach(e => { if (e[2] >= v){ d[e[0]]++; d[e[1]]++; } }); return d; };
    return {ctl: {type: 'range', min: 40, max: 95, val: 55, label: ['Minimum confidence', 'Confianza mínima'][L], unit: ' %'}, set(x){ v = x / 100; },
      point(x, y){ hov = -1; let b = .004; N.forEach((n, i) => { const d = (n.x - x) ** 2 + (n.y - y) ** 2; if (d < b){ b = d; hov = i; } }); },
      say(){ const d = deg(), k = E.filter(e => e[2] >= v).length, lone = d.filter(x => !x).length;
        return L ? `${k} de ${E.length} conexiones pasan el corte. ${lone ? lone + (lone > 1 ? ' nodos se quedan sueltos.' : ' nodo se queda suelto.') : 'Ningún nodo se queda suelto.'}`
          : `${k} of ${E.length} links pass the cut. ${lone ? lone + (lone > 1 ? ' nodes are left alone.' : ' node is left alone.') : 'No node is left alone.'}`; },
      draw(g, w, h, t){
        const d = deg(), nb = new Set([hov]); if (hov >= 0) E.forEach(e => { if (e[2] >= v){ if (e[0] === hov) nb.add(e[1]); if (e[1] === hov) nb.add(e[0]); } });
        const P = N.map((n, i) => [(n.x + Math.sin(t * .6 + i) * .004) * w, (n.y + Math.cos(t * .5 + i * 2) * .005) * h]), m = Math.min(w, h);
        E.forEach((e, i) => { al[i] = mix(al[i] ?? 0, e[2] >= v ? 1 : 0, .12); const lit = hov >= 0 && (e[0] === hov || e[1] === hov) && e[2] >= v; if (al[i] < .02) return;
          g.globalAlpha = al[i] * (hov >= 0 && !lit ? .15 : 1); path(g, [P[e[0]], P[e[1]]], lit ? C.sun : C.mint + '99', .6 + (e[2] - .4) * 3.6); g.globalAlpha = 1; });
        N.forEach((n, i) => { g.globalAlpha = hov >= 0 && !nb.has(i) ? .25 : d[i] ? 1 : .3; dot(g, P[i][0], P[i][1], m * (.006 + n.s * .022), i === 0 || i === hov ? C.sun : i < 7 ? C.fg : C.blue); g.globalAlpha = 1; });
      }};
  }

  /* 2 · prediction: a one-dimensional Kalman filter over a noisy series, with its forecast */
  function forecast(L){
    const r = rng(37), n = 64, F = 18, real = [], raw = []; let v = 35, est = [], cur = null;
    for (let i = 0; i < n + F; i++) real.push(.5 + Math.sin(i / 9) * .17 + Math.sin(i / 23) * .12 + i * .0015);
    for (let i = 0; i < n; i++) raw.push(real[i] + norm(r) * .06);
    const run = () => { const Q = Math.pow(v / 100, 3) * .02 + .00002, R = .0036; let x = raw[0], p = .01, s = 0; est = [];
      raw.forEach(z => { p += Q; const k = p / (p + R), o = x; x += k * (z - x); p *= 1 - k; s = mix(s, x - o, .18); est.push(x); }); est.slope = s; est.p = p; est.Q = Q; };
    run(); const err = a => a.reduce((s, x, i) => s + Math.abs(x - real[i]), 0) / n;
    return {ctl: {type: 'range', min: 2, max: 100, val: 35, label: ['Trust in each new reading', 'Cuánto me fío del dato nuevo'][L], unit: ' %'}, set(x){ v = +x; run(); },
      say(){ const k = Math.round((1 - err(est) / err(raw)) * 100);
        return L ? (k > 0 ? `El filtro se equivoca un ${k} % menos que el dato en bruto.` : 'Así el filtro se queda atrás y no ayuda: hay que fiarse más del dato.')
          : (k > 0 ? `The filter is ${k}% closer to the truth than the raw data.` : 'Now the filter lags behind and doesn\'t help: it has to trust the data more.'); },
      draw(g, w, h, t){
        if (!cur) cur = est.slice(); cur = cur.map((x, i) => mix(x, est[i], .14)); const X = i => w * .05 + i / (n + F - 1) * w * .9, Y = y => h * (1.02 - y);
        for (let k = 0; k < 5; k++) path(g, [[w * .05, h * (.12 + k * .19)], [w * .95, h * (.12 + k * .19)]], C.soft, 1);
        const up = [], dn = [], md = [[X(n - 1), Y(cur[n - 1])]];
        for (let i = 0; i <= F; i++){ const m = cur[n - 1] + est.slope * i * Math.pow(.93, i), s = Math.sqrt(est.p + est.Q * i * 3) * 1.2 + i * .0035; up.push([X(n - 1 + i), Y(m + s)]); dn.push([X(n - 1 + i), Y(m - s)]); if (i) md.push([X(n - 1 + i), Y(m)]); }
        g.save(); g.beginPath(); g.rect(0, h * .04, w, h * .92); g.clip(); g.fillStyle = C.sun + '2e'; g.beginPath(); up.concat(dn.reverse()).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.fill(); g.restore();
        raw.forEach((y, i) => dot(g, X(i), Y(y), 2.4, C.dim)); path(g, cur.map((y, i) => [X(i), Y(y)]), C.mint, 2.6); path(g, md, C.sun, 2.4, [6, 6]);
        path(g, [[X(n - 1), h * .08], [X(n - 1), h * .92]], C.line, 1, [3, 5]); txt(g, ['today', 'hoy'][L], X(n - 1) - 8, h * .09, C.dim, 12, 'right'); txt(g, ['forecast', 'previsión'][L], X(n - 1) + 8, h * .09, C.sun, 12);
        const i = Math.floor(t * 9) % n; g.strokeStyle = C.mint; g.lineWidth = 1.5; g.beginPath(); g.arc(X(i), Y(cur[i]), 8, 0, TAU); g.stroke();
      }};
  }

  /* 3 · clustering: k-means, step by step */
  function clusters(L){
    const r = rng(58), P = [], COL = [C.mint, C.sun, C.coral, C.blue, C.fg, '#7d6b9a']; let k = 4, K = [], last = 0, still = 0;
    [[.22, .3, .055], [.72, .24, .055], [.36, .76, .055], [.8, .72, .055]].forEach(([x, y, s]) => { for (let i = 0; i < 26; i++) P.push({x: clamp(x + norm(r) * s, .04, .96), y: clamp(y + norm(r) * s * 1.2, .06, .94), k: 0}); });
    const near = p => { let b = 0, d = 9; K.forEach((c, i) => { const e = (c.x - p.x) ** 2 + (c.y - p.y) ** 2; if (e < d){ d = e; b = i; } }); return [b, d]; };
    const init = () => { const a = P[14]; K = [{x: a.x, y: a.y, tr: []}]; while (K.length < k){ let f = P[0], d = -1; P.forEach(p => { const e = near(p)[1]; if (e > d){ d = e; f = p; } }); K.push({x: f.x, y: f.y, tr: []}); } K.forEach(c => { c.vx = c.x; c.vy = c.y; }); P.forEach(p => p.k = near(p)[0]); still = 0; };
    const step = () => { let mv = 0; P.forEach(p => p.k = near(p)[0]); K.forEach((c, i) => { const m = P.filter(p => p.k === i); if (!m.length) return; const x = m.reduce((s, p) => s + p.x, 0) / m.length, y = m.reduce((s, p) => s + p.y, 0) / m.length, d = Math.abs(x - c.x) + Math.abs(y - c.y); mv += d; if (d > .002) c.tr.push([c.x, c.y]); c.x = x; c.y = y; }); still = mv < .002 ? still + 1 : 0; };
    init();
    return {ctl: {type: 'range', min: 2, max: 6, val: 4, label: ['Number of groups', 'Número de grupos'][L], unit: ''}, set(x){ k = +x; init(); }, living: true,
      tap(x, y){ P.push({x, y, k: 0}); still = 0; }, hint: ['Click the drawing to add a point', 'Pulsa en el dibujo para añadir un punto'][L],
      say(){ const n = K.map((c, i) => P.filter(p => p.k === i).length).sort((a, b) => b - a).join(', ');
        return L ? `Grupos de ${n} puntos. ${k === 4 ? 'Con 4 encaja: son los que hay de verdad.' : k < 4 ? 'Se mezclan grupos distintos.' : 'Se parten grupos que iban juntos.'}` : `Groups of ${n} points. ${k === 4 ? '4 fits: that is how many there really are.' : k < 4 ? 'Different groups get mixed.' : 'Groups that belong together get split.'}`; },
      draw(g, w, h, t){
        if ((t - last > .7 || t < last) && still < 2){ last = t; step(); }
        P.forEach(p => { const c = K[p.k]; if (!c) return; g.globalAlpha = .2; path(g, [[p.x * w, p.y * h], [c.vx * w, c.vy * h]], COL[p.k], 1); g.globalAlpha = 1; dot(g, p.x * w, p.y * h, w < 480 ? 3 : 4, COL[p.k]); });
        K.forEach((c, i) => { c.vx = mix(c.vx, c.x, .09); c.vy = mix(c.vy, c.y, .09); if (c.tr.length) path(g, [...c.tr.map(q => [q[0] * w, q[1] * h]), [c.vx * w, c.vy * h]], COL[i], 1.4, [2, 5]);
          g.strokeStyle = COL[i]; g.lineWidth = 2; g.beginPath(); g.arc(c.vx * w, c.vy * h, 13 + Math.sin(t * 2.4 + i) * 2, 0, TAU); g.stroke();
          path(g, [[c.vx * w - 6, c.vy * h], [c.vx * w + 6, c.vy * h]], C.fg, 2); path(g, [[c.vx * w, c.vy * h - 6], [c.vx * w, c.vy * h + 6]], C.fg, 2); });
      }};
  }

  /* 4 · scraping: a messy page on one side, tidy rows on the other */
  function scrape(L){
    const r = rng(12), all = [], towns = ['Arrasate', 'Aretxabaleta', 'Oñati', 'Bergara', 'Eskoriatza']; let pages = 3, t0 = 0;
    for (let i = 0; i < 48; i++){ const b = r(); all.push({town: towns[Math.floor(r() * 5)], m2: 55 + Math.floor(r() * 70), eur: 160 + Math.floor(r() * 190), bad: b < .14 ? 1 : b < .24 ? 2 : 0}); }
    return {ctl: {type: 'range', min: 1, max: 8, val: 3, label: ['Pages to read', 'Páginas que leer'][L], unit: ''}, set(x){ pages = +x; t0 = 0; },
      say(){ const a = all.slice(0, pages * 6), d = a.filter(x => x.bad === 1).length, m = a.filter(x => x.bad === 2).length;
        return L ? `${a.length} anuncios leídos, ${a.length - d - m} filas útiles. Fuera: ${d} repetidos y ${m} sin precio.` : `${a.length} ads read, ${a.length - d - m} usable rows. Out: ${d} duplicates and ${m} without a price.`; },
      draw(g, w, h, t){
        if (!t0 || t < t0) t0 = t; const a = all.slice(0, pages * 6), done = ((t - t0) % (a.length * .22 + 2.6)) / .22, sm = w < 480, lw = w * .34, x0 = w * .04, y0 = h * .08, ph = h * .84, pg = clamp(Math.floor(done / 6), 0, pages - 1), fs = sm ? 10.5 : 13;
        box(g, x0 + 8, y0 - 7, lw, ph, 12, C.soft, C.line); box(g, x0, y0, lw, ph, 12, C.card, C.line); if (!sm) [0, 1, 2].forEach(i => dot(g, x0 + 16 + i * 12, y0 + 15, 3, C.line)); txt(g, `${['page', 'página'][L]} ${pg + 1}/${pages}`, x0 + lw - 12, y0 + 15, C.dim, 11, 'right');
        for (let i = 0; i < 6; i++){ const rr = Math.floor(i / 2), cw = (lw - 36) / 2, ch = (ph - 58) / 3, x = x0 + 12 + i % 2 * (cw + 12), y = y0 + 34 + rr * (ch + 6), on = Math.floor(done) === pg * 6 + i, ok = done > pg * 6 + i;
          box(g, x, y, cw, ch, 7, on ? C.mint + '33' : C.soft, on ? C.mint : null); box(g, x + 6, y + 6, cw - 12, ch * .42, 4, ok ? C.mint + '40' : C.line); box(g, x + 6, y + ch * .62, cw * .6, 4, 2, C.line); box(g, x + 6, y + ch * .78, cw * .36, 4, 2, C.line); }
        const tx = w * .46, tw = w * .5, cols = [0, .56, .78], rows = Math.floor((ph - 30) / 25), rh = (ph - 30) / rows;
        box(g, tx, y0, tw, 26, 6, C.mint); [['town', 'pueblo'], ['m²', 'm²'], ['k€', 'mil €']].forEach((s, i) => txt(g, s[L], tx + 10 + cols[i] * tw, y0 + 13, C.bg, sm ? 10.5 : 12, 'left', 700));
        const vis = a.map((x, i) => ({...x, i})).filter(x => x.i < done);
        vis.slice(Math.max(0, vis.length - rows)).forEach((x, j) => { const k = ease((done - x.i) * .7), y = y0 + 30 + j * rh, X = mix(x0 + lw * .5, tx, k), c = x.bad ? C.coral : C.fg; g.globalAlpha = k * (x.bad ? .5 : 1);
          box(g, X, y + 2, tw, rh - 4, 5, C.soft); txt(g, sm ? x.town.slice(0, 10) : x.town, X + 10, y + rh / 2, c, fs); txt(g, x.m2, X + 10 + cols[1] * tw, y + rh / 2, c, fs); txt(g, x.bad === 2 ? '?' : x.eur, X + 10 + cols[2] * tw, y + rh / 2, c, fs);
          if (x.bad && k > .9) path(g, [[X + 6, y + rh / 2], [X + tw - 6, y + rh / 2]], C.coral, 1.4); g.globalAlpha = 1; });
      }};
  }

  /* 5 · cleaning: the same column of readings after each rule */
  function clean(L){
    const r = rng(71), P = [], pos = []; let s = 0, mean = null;
    for (let i = 0; i < 72; i++){ const b = r(); P.push({v: 20 + Math.sin(i / 8) * 3 + norm(r) * .9, k: b < .09 ? 'dup' : b < .2 ? 'gap' : b < .26 ? 'out' : 'ok', o: r()}); }
    const val = p => p.k === 'out' ? (s >= 3 ? p.v : p.o > .4 ? 39 : 4) : p.k === 'gap' ? (s >= 2 ? p.v : 0) : p.v, inn = p => !(p.k === 'dup' && s >= 1), avg = a => a.reduce((q, p) => q + val(p), 0) / a.length;
    return {ctl: {type: 'seg', val: 0, label: ['Rules applied', 'Reglas aplicadas'][L], opts: [['Raw', 'En bruto'], ['No duplicates', 'Sin repetidos'], ['No gaps', 'Sin huecos'], ['No errors', 'Sin errores']].map(o => o[L])}, set(x){ s = +x; },
      say(){ const a = P.filter(inn), m = avg(a).toFixed(1);
        return L ? `${a.length} filas y una media de ${m.replace('.', ',')} °C. ${['Hay repetidos, ceros y lecturas imposibles.', 'Los repetidos ya no cuentan dos veces.', 'Los ceros eran huecos: se rellenan con las lecturas de al lado.', 'Ahora la media sí dice lo que pasó.'][s]}`
          : `${a.length} rows and a mean of ${m} °C. ${['There are duplicates, zeros and impossible readings.', 'Duplicates no longer count twice.', 'The zeros were gaps: they are filled from the readings next to them.', 'Now the mean does say what happened.'][s]}`; },
      draw(g, w, h){
        const a = P.filter(inn), Y = v => h * (.93 - v / 44 * .84), m = avg(a), sm = w < 480; let k = 0; [0, 10, 20, 30, 40].forEach(v => { path(g, [[w * .08, Y(v)], [w * .97, Y(v)]], C.soft, 1); txt(g, v + '°', w * .065, Y(v), C.dim, 11, 'right'); });
        mean = mean == null ? m : mix(mean, m, .1);
        P.forEach((p, i) => { const on = inn(p), X = w * .09 + (on ? k++ : k) / (a.length - 1) * w * .87, y = Y(val(p)), q = pos[i] || (pos[i] = [X / w, y / h, 1]); q[0] = mix(q[0], X / w, .1); q[1] = mix(q[1], y / h, .1); q[2] = mix(q[2], on ? 1 : 0, .1);
          const bad = p.k === 'dup' ? s < 1 : p.k === 'gap' ? s < 2 : p.k === 'out' ? s < 3 : false; g.globalAlpha = q[2]; dot(g, q[0] * w, q[1] * h, sm ? 3 : 4.4, p.k === 'ok' ? C.mint : bad ? C.coral : C.sun);
          if (bad){ g.strokeStyle = C.coral; g.lineWidth = 1; g.beginPath(); g.arc(q[0] * w, q[1] * h, sm ? 6 : 9, 0, TAU); g.stroke(); } g.globalAlpha = 1; });
        path(g, [[w * .08, Y(mean)], [w * .97, Y(mean)]], C.fg, 1.4, [6, 5]); txt(g, ['mean ', 'media '][L] + mean.toFixed(1).replace('.', L ? ',' : '.') + '°', w * .97, Y(30), C.fg, 14, 'right', 700);
      }};
  }

  /* 6 · pipelines and SQL: packets go through the stages, the query reads what arrives */
  function sql(L){
    const QS = [{q: ['SELECT machine, AVG(temp)', 'FROM readings', 'GROUP BY machine;'], b: [64, 71, 58, 69], n: ['M1', 'M2', 'M3', 'M4'], u: ' °C'},
      {q: ['SELECT hour, COUNT(*)', 'FROM readings WHERE temp > 70', 'GROUP BY hour;'], b: [2, 5, 11, 4], n: ['08 h', '10 h', '12 h', '14 h'], u: ''},
      {q: ['SELECT machine, now() - MAX(ts)', 'FROM readings', 'GROUP BY machine;'], b: [4, 2, 37, 3], n: ['M1', 'M2', 'M3', 'M4'], u: ' s'}], cur = [0, 0, 0, 0]; let k = 0, t0 = 0;
    return {ctl: {type: 'seg', val: 0, label: ['What I ask', 'Qué pregunto'][L], opts: [['Average per machine', 'Media por máquina'], ['Alerts by hour', 'Avisos por hora'], ['Last reading', 'Última lectura']].map(o => o[L])}, set(x){ k = +x; t0 = 0; },
      say(){ return (L ? ['La M2 es la que más se calienta: 71 °C de media.', 'A las 12 h saltan 11 avisos: ahí hay que mirar.', 'La M3 lleva 37 segundos callada: puede que el sensor haya fallado.'] : ['M2 runs hottest: 71 °C on average.', '11 alerts go off at noon: that is where to look.', 'M3 has been silent for 37 seconds: its sensor may have failed.'])[k]; },
      draw(g, w, h, t){
        if (!t0 || t < t0) t0 = t; const st = [['Sources', 'Fuentes'], ['Clean', 'Limpiar'], ['Database', 'Base de datos'], ['Query', 'Consulta']], y = h * .18, X = i => w * (.11 + i * .26), sm = w < 480;
        path(g, [[X(0), y], [X(3), y]], C.line, 2);
        for (let i = 0; i < 14; i++){ const u = (t * .12 + i / 14) % 1, bad = i % 5 === 2; if (bad && u > .34){ const d = (u - .34) * 3; if (d < .5){ g.globalAlpha = 1 - d * 2; dot(g, X(1), y + d * h * .3, 3.4, C.coral); g.globalAlpha = 1; } continue; } dot(g, mix(X(0), X(3), u), y, 3.4, bad ? C.coral : u > .34 ? C.mint : C.blue); }
        st.forEach((s, i) => { const R = sm ? 15 : 24; g.fillStyle = C.bg; g.beginPath(); g.arc(X(i), y, R, 0, TAU); g.fill(); g.strokeStyle = i === 3 ? C.sun : C.mint; g.lineWidth = 1.6; g.stroke(); txt(g, i + 1, X(i), y + 1, C.fg, sm ? 12 : 15, 'center', 800); txt(g, s[L], X(i), y + R + 14, C.fg, sm ? 10 : 13, 'center'); });
        const Q = QS[k], n = Math.floor((t - t0) * 38), y1 = h * .45, qw = w * (sm ? .54 : .47), fs = sm ? Math.min(10.5, w / 34) : 15; let c = 0; box(g, w * .04, y1, qw, h * .5, 12, C.card, C.line);
        Q.q.forEach((l, i) => { const s = l.slice(0, Math.max(0, n - c)); c += l.length; let x = w * .04 + (sm ? 8 : 20); s.split(/(\s+)/).forEach(p => { txt(g, p, x, y1 + h * .12 + i * h * .13, /^(SELECT|FROM|WHERE|GROUP|BY|AVG|COUNT|MAX)/.test(p) ? C.mint : C.fg, fs); x += g.measureText(p).width; }); });
        const bx = w * (sm ? .62 : .58), mx = Math.max(...Q.b), lx = sm ? 28 : 44; Q.b.forEach((v, i) => { cur[i] = mix(cur[i], n > c ? v / mx : 0, .1); const yy = y1 + h * (.03 + i * .125), bw = (w * .96 - bx - lx) * cur[i] * .66; txt(g, Q.n[i], bx, yy + h * .04, C.dim, sm ? 10.5 : 13); box(g, bx + lx, yy, bw, h * .08, 4, v === mx ? C.sun : C.mint + '8c'); if (cur[i] > .03) txt(g, v + Q.u, bx + lx + 8 + bw, yy + h * .04, C.fg, sm ? 10.5 : 13, 'left', 700); });
      }};
  }

  /* 7 · live data: three machines talking, and the line above which they shout */
  function live(L){
    let lim = 74, last = 0; const f = (i, t) => 62 + i * 3 + Math.sin(t * (.5 + i * .17) + i * 2) * 7 + Math.sin(t * 2.3 + i * 5) * 2.4 + Math.sin(t * .13 + i) * 4, hist = [0, 1, 2].map(i => Array.from({length: 90}, (_, k) => f(i, k * .12 - 10.8)));
    return {ctl: {type: 'range', min: 60, max: 84, val: 74, label: ['Warn me above', 'Avísame a partir de'][L], unit: ' °C'}, set(x){ lim = +x; }, living: true,
      say(){ const s = hist.reduce((q, a) => q + a.filter((v, i) => i && v > lim && a[i - 1] <= lim).length, 0), on = hist.map((a, i) => a[a.length - 1] > lim ? 'M' + (i + 1) : '').filter(Boolean);
        return L ? `${s} ${s === 1 ? 'aviso' : 'avisos'} en los últimos segundos. ${on.length ? 'Ahora mismo: ' + on.join(', ') + '.' : 'Ahora está todo en calma.'}` : `${s} ${s === 1 ? 'alert' : 'alerts'} in the last few seconds. ${on.length ? 'Right now: ' + on.join(', ') + '.' : 'All quiet now.'}`; },
      draw(g, w, h, t){
        if (t - last > .12 || t < last){ last = t; hist.forEach((a, i) => { a.push(f(i, t)); a.shift(); }); } const sm = w < 480, lh = h / 3;
        hist.forEach((a, i) => { const y0 = i * lh + lh * .1, hh = lh * .8, x0 = w * (sm ? .2 : .16), ww = w * (sm ? .6 : .68), Y = v => y0 + hh * (1 - (v - 50) / 40), now = a[a.length - 1], hot = now > lim, line = a.map((v, k) => [x0 + k / 89 * ww, Y(v)]);
          box(g, x0, y0, ww, hh, 8, C.soft); path(g, [[x0, Y(lim)], [x0 + ww, Y(lim)]], C.coral, 1, [4, 5]);
          g.save(); g.beginPath(); g.rect(x0, y0, ww, hh); g.clip(); path(g, line, C.mint, 2); g.beginPath(); g.rect(x0, y0, ww, Y(lim) - y0); g.clip(); path(g, line, C.coral, 3); g.restore();
          const cx = w * (sm ? .09 : .075), cy = y0 + hh / 2, R = Math.min(hh * .36, w * .05), u = (t * .9 + i * .3) % 1;
          for (let q = 0; q < 2; q++){ const z = (t * .7 + q * .5 + i * .2) % 1; g.globalAlpha = 1 - z; g.strokeStyle = hot ? C.coral : C.mint; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, R * (.6 + z * .9), 0, TAU); g.stroke(); g.globalAlpha = 1; }
          dot(g, cx, cy, R * .6, hot ? C.coral : C.mint); txt(g, 'M' + (i + 1), cx, cy + 1, C.bg, sm ? 9 : 13, 'center', 800); dot(g, mix(cx + R, x0, u), cy, 2.6, C.sun); txt(g, now.toFixed(0) + '°', w * .975, cy, hot ? C.coral : C.fg, sm ? 20 : 32, 'right', 800); });
      }};
  }

  /* 8 · visuals: the same ten towns, three questions, three charts */
  function bars(L){
    const r = rng(5), D = Array.from({length: 10}, (_, i) => ({n: 'ABCDEFGHIJ'[i], v: .25 + r() * .7, x: 0})), pos = []; D.forEach(d => d.x = clamp(d.v * .8 + (r() - .5) * .3 + .1, .05, .97));
    const rank = D.map((d, i) => i).sort((a, b) => D[b].v - D[a].v); rank.forEach((d, i) => pos[d] = i); let m = 0, cur = null;
    return {ctl: {type: 'seg', val: 0, label: ['The question', 'La pregunta'][L], opts: [['Who leads?', '¿Quién va primero?'], ['How does it change?', '¿Cómo cambia?'], ['Do they go together?', '¿Van juntas?']].map(o => o[L])}, set(x){ m = +x; },
      say(){ return (L ? [`Barras ordenadas: ${D[rank[0]].n} va primero y se ve sin leer ni un número.`, 'Una línea en orden: importa el recorrido, no cada punto.', 'Cada punto junta dos medidas. Suben a la vez, pero eso no dice cuál causa cuál.']
        : [`Sorted bars: ${D[rank[0]].n} leads and you see it without reading a number.`, 'A line in order: the path matters, not each point.', 'Each point joins two measures. They rise together, but that doesn\'t say which causes which.'])[m]; },
      draw(g, w, h){
        const x0 = w * .08, W = w * .86, y0 = h * .86, H = h * .74, goal = D.map((d, i) => m === 0 ? [(pos[i] + .5) / 10, d.v, .062, d.v, 5] : m === 1 ? [(i + .5) / 10, d.v, 0, 0, 7] : [d.x, d.v, 0, 0, 7]);
        cur = cur ? cur.map((c, i) => c.map((v, j) => mix(v, goal[i][j], .1))) : goal; const B = cur.map(c => [x0 + c[0] * W, y0 - c[1] * H, Math.max(13, c[2] * W), Math.max(13, c[3] * H), c[4]]);
        path(g, [[x0, y0], [x0 + W, y0]], C.dim, 1); if (m) path(g, [[x0, y0], [x0, y0 - H * 1.05]], C.dim, 1); if (m === 1) path(g, B.map(c => [c[0], c[1]]), C.mint, 3); if (m === 2) path(g, [[x0 + W * .12, y0 - H * .1], [x0 + W * .95, y0 - H * .98]], C.line, 2, [5, 6]);
        B.forEach((c, i) => { const k = c[3] > 14; box(g, c[0] - c[2] / 2, k ? c[1] : c[1] - 6.5, c[2], c[3], c[4], i === rank[0] && m === 0 ? C.sun : m === 2 ? C.coral : C.mint); txt(g, D[i].n, c[0], m === 2 ? c[1] - 16 : y0 + 16, C.dim, 12, 'center'); });
      }};
  }

  /* 9 · business: how much to order when nobody knows how much will sell */
  function heat(L){
    const S = 2600, r = rng(404), dem = Array.from({length: S}, () => Math.max(0, 100 + norm(r) * 24)), cur = []; let q = 110, H = [], mean = 0, loss = 0, best = 0, bm = -1e9, vm = null;
    const prof = (d, q) => 12 * Math.min(d, q) - 7 * q - 180, run = () => { H = Array(36).fill(0); mean = 0; loss = 0; dem.forEach(d => { const p = prof(d, q); mean += p / S; if (p < 0) loss += 100 / S; H[clamp(Math.floor((p + 500) / 1100 * 36), 0, 35)]++; }); };
    for (let x = 60; x <= 160; x += 2){ const a = dem.reduce((s, d) => s + prof(d, x), 0) / S; if (a > bm){ bm = a; best = x; } } run();
    return {ctl: {type: 'range', min: 60, max: 160, val: 110, label: ['Units I order', 'Unidades que pido'][L], unit: ''}, set(x){ q = +x; run(); },
      say(){ const m = Math.round(mean), l = Math.round(loss), z = Math.abs(q - best) < 6 ? 0 : q > best ? 1 : 2;
        return L ? `De media deja ${m} € y pierde dinero en el ${l} % de los casos. ${['Está cerca del mejor pedido.', 'Sobra género: probaría con menos.', 'Falta género: probaría con más.'][z]}` : `It makes €${m} on average and loses money in ${l}% of cases. ${['Close to the best order.', 'Too much stock: I would try less.', 'Too little stock: I would try more.'][z]}`; },
      draw(g, w, h, t){
        const mx = Math.max(...H), x0 = w * .05, W = w * .9, y0 = h * .86, bw = W / 36, X = p => x0 + (p + 500) / 1100 * W;
        H.forEach((v, i) => { cur[i] = mix(cur[i] || 0, v / mx, .12); box(g, x0 + i * bw + 1.5, y0 - cur[i] * h * .62, bw - 3, cur[i] * h * .62, 3, i < 16 ? C.coral : C.mint); });
        path(g, [[x0, y0], [x0 + W, y0]], C.dim, 1); (w < 480 ? [-400, 0, 400] : [-400, -200, 0, 200, 400]).forEach(v => txt(g, v + ' €', X(v), y0 + 16, C.dim, 11.5, 'center'));
        path(g, [[X(0), h * .07], [X(0), y0]], C.dim, 1, [3, 5]); txt(g, ['loses', 'pierde'][L], X(0) - 10, h * .07, C.coral, 13, 'right', 700); txt(g, ['earns', 'gana'][L], X(0) + 10, h * .07, C.mint, 13, 'left', 700);
        vm = vm == null ? mean : mix(vm, mean, .1); path(g, [[X(vm), h * .18], [X(vm), y0]], C.sun, 2); txt(g, ['average', 'media'][L], X(vm), h * .145, C.sun, 12, 'center', 700);
        for (let i = 0; i < 7; i++){ const p = prof(dem[(Math.floor(t * 5) * 7 + i) % S], q), u = (t * 5) % 1; g.globalAlpha = 1 - u; dot(g, X(clamp(p, -490, 590)), mix(h * .2, y0, u * u), 2.6, C.fg); g.globalAlpha = 1; }
      }};
  }
  return {network, forecast, clusters, scrape, clean, sql, live, bars, heat};
})();
