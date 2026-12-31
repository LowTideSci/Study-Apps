/* app.js — UI: practice, Pencil pad, sheet (formulas/tables), exam mode, progress */
{
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const strip = s => String(s).replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };
  const KEYS = Object.keys(GEN), LET = 'abcdefghijklmnopqrstuvwxyz';
  const hashOf = k => k.replace(/_/g, '-'), keyOf = h => h.replace(/-/g, '_');
  let prog = store.get('b2701-prog', { sec: {}, miss: [] });
  const saveProg = () => store.set('b2701-prog', prog);
  const record = (key, part, ok) => {
    const s = prog.sec[key] || (prog.sec[key] = { att: 0, cor: 0 }); s.att++; if (ok) s.cor++;
    if (!ok) { prog.miss.unshift({ key, q: strip(part.q).slice(0, 140), t: Date.now() }); prog.miss = prog.miss.slice(0, 40); }
    saveProg(); renderDrawer();
  };
  const acc = k => { const s = prog.sec[k]; return s && s.att ? Math.round(100 * s.cor / s.att) : null; };

  /* ---------------- answer checking ---------------- */
  const parseNum = s => { s = String(s).trim().replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/%$/, '').replace(/^[=≈]/, '');
    if (/^-?\d*,\d+$/.test(s)) s = s.replace(',', '.'); s = s.replace(/,/g, ''); if (s === '' || s === '-' || s === '.') return NaN; return Number(s); };
  const judge = (p, raw) => {
    const v = parseNum(raw); if (!isFinite(v)) return { ok: false, msg: 'Write a number in the box.' };
    const thr = c => p.tol === 0 ? Math.max(p.abs, 1e-9) : Math.max(p.abs, p.tol * Math.abs(c), 0.51 * 10 ** -p.dp);
    const near = (x, c) => Math.abs(x - c) <= thr(c), vs = p.anySign ? [v, -v] : [v];
    for (const c of [p.ans, ...p.alts]) for (const x of vs) if (near(x, c)) return { ok: true, exact: Math.abs(x - p.ans) > 0.5 * 10 ** -p.dp ? S.f(p.ans, p.dp) : null };
    if (p.unit === '%' && near(v * 100, p.ans)) return { ok: false, msg: 'Right value, but give it as a percentage (× 100).' };
    if (p.pct && (near(v * 100, p.ans) || near(v / 100, p.ans))) return { ok: true };
    if (!p.anySign && near(-v, p.ans)) return { ok: false, msg: 'Check the sign (+/−).' };
    if (near(v * v, p.ans) || near(Math.sqrt(Math.abs(v)), p.ans)) return { ok: false, msg: 'Close: did you mix up a variance and a standard deviation (square / square root)?' };
    return { ok: false, msg: 'Not quite. Try a hint.' };
  };

  /* ---------------- question context ---------------- */
  const modeOf = key => GEN[key].modes ? store.get('b2701-mode-' + key, 'mix') : undefined;
  const newCtx = (key, exam) => { const g = GEN[key], st = g.make(exam ? 'mix' : modeOf(key)); const q = g.build(st); return { key, g, st, q, exam, ps: q.parts.map(() => ({})) }; };
  const rebuild = qc => { qc.q = qc.g.build(qc.st); qc.ps = qc.q.parts.map(() => ({})); };

  const tableHTML = (t, ti, ex) => `<div class="tw"><table class="dt">${t.caption ? `<caption>${t.caption}</caption>` : ''}<thead><tr>${t.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${t.rows.map((row, ri) => `<tr>${row.map((c, ci) => {
    if (c && typeof c === 'object') return ex ? `<td>${esc(c.v)}</td>` : `<td><input data-t="${ti}" data-r="${ri}" data-c="${ci}" value="${esc(c.v)}" inputmode="decimal" autocomplete="off" aria-label="data value"></td>`;
    const s = String(c ?? ''); return /^[A-Z]$/.test(s) && ci > 0 ? `<td class="L">${s}</td>` : `<td>${s}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
  const routHTML = r => esc(r).replace(/(^|[\s=])([A-H])(?=[\s,]|$)(?!\s+value)/gm, '$1<span class="L">$2</span>');

  function partHTML(qc, i) {
    const p = qc.q.parts[i], s = qc.ps[i], L = LET[i], ex = qc.exam && !qc.done;
    const cls = s.ok === true ? 'ok' : s.ok === false ? 'bad' : '';
    let body = '';
    if (p.type === 'num') body = `<div class="arow"><input class="ans" data-i="${i}" value="${esc(s.val || '')}" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Answer ${L}" placeholder="answer">${p.unit ? `<span class="unit">${p.unit}</span>` : ''}${ex ? '' : `<button data-act="check" data-i="${i}">Check</button>`}</div>`;
    else body = `<div class="opts">${p.opts.map((o, k) => { let c = ''; if (s.sel === k) c = ex ? 'sel' : (k === p.ans ? 'right' : 'wrong'); if (!ex && s.ok && k === p.ans) c = 'right'; if (qc.done && k === p.ans) c = 'right'; return `<button class="${c}" data-act="opt" data-i="${i}" data-k="${k}">${o}</button>`; }).join('')}</div>`;
    let fb = '';
    if (s.ok === true) fb = `<div class="fb ok">✓ Correct${s.exact ? ` <span class="ex">(exact value ${s.exact})</span>` : ''}</div>`;
    else if (s.ok === false) fb = `<div class="fb bad">✗ ${s.msg || 'Not quite.'}${qc.done && p.type === 'num' ? ` <span class="ex">Answer: ${S.f(p.ans, p.dp)}${p.unit}</span>` : ''}</div>`;
    const hints = (p.hints || []).filter(Boolean), hn = s.hint || 0;
    const tools = ex ? '' : `<div class="tools">${hints.length && hn < hints.length && !qc.done ? `<button data-act="hint" data-i="${i}">Hint${hints.length > 1 ? ` (${hn + 1}/${hints.length})` : ''}</button>` : ''}<button data-act="sol" data-i="${i}">${s.sol ? 'Hide' : 'Show'} worked answer</button></div>`;
    const hintBox = !ex && hn ? hints.slice(0, hn).map(h => `<div class="hint">${h}</div>`).join('') : '';
    const solBox = (!ex && (s.sol || qc.done)) && p.sol ? `<div class="sol">${p.sol}</div>` : '';
    return `<li class="part ${cls}" id="p${i}"><div class="pq"><span class="pl">${L}.</span><div>${p.q}</div></div>${body}${fb}${tools}${hintBox}${solBox}</li>`;
  }

  function questionHTML(qc, n) {
    const { q, g } = qc, ex = qc.exam;
    const forms = (FORM[g.formula] || '') + (g.group === 'R output' ? FORM.rread : '');
    const tbtn = (g.tables || []).map(t => `<button class="ghost" data-act="table" data-tab="${t}">${{ t: 't table', z: 'Z table', f: 'F table', chi: 'χ² table', mw: 'U table' }[t]}</button>`).join('');
    const edit = (q.tables || []).some(t => t.editable) && !ex;
    return `<div class="card"><div class="qhead"><div style="margin-right:auto"><div class="grp">${n ? `Question ${n} · ` : ''}${g.group}</div><h2>${g.name}</h2></div>${ex ? tbtn : `<button class="pri" data-act="new">↻ New numbers</button>${tbtn}`}</div>${!ex && g.modes ? `<div class="modes" role="group" aria-label="Question style">${g.modes.map(([m, l]) => `<button data-act="mode" data-mode="${m}" class="${modeOf(qc.key) === m ? 'cur' : ''}">${l}</button>`).join('')}</div>` : ''}
      <p class="scen">${q.scenario}</p>${(q.tables || []).map((t, ti) => tableHTML(t, ti, ex)).join('')}${edit ? '<div class="edit-note">Tip: tap any dashed number in the table to change it. The answers update to match.</div>' : ''}
      ${q.rout ? `<pre class="rout">${routHTML(q.rout)}</pre>` : ''}
      ${!ex && forms ? `<div class="fbox"><button class="fbtn" data-act="form" aria-expanded="false">∑ Show formulas</button><div class="fbody" hidden>${forms}</div></div>` : ''}</div>
      <ol class="parts">${q.parts.map((_, i) => partHTML(qc, i)).join('')}</ol>
      ${ex ? '' : `<div class="card" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center"><span class="score" id="sc"></span><span style="flex:1"></span><button class="pri" data-act="new">Next question: new numbers ↻</button></div>`}`;
  }

  function wireQuestion(el, qc, onNew) {
    const rerenderPart = i => { const li = el.querySelector('#p' + i); if (li) { li.outerHTML = partHTML(qc, i); } score(); };
    const score = () => { const sc = el.querySelector('#sc'); if (!sc) return; const done = qc.ps.filter(s => s.first !== undefined).length, ok = qc.ps.filter(s => s.first === true).length; sc.textContent = done ? `${ok} of ${done} answered parts right on the first try (${qc.q.parts.length} parts)` : `${qc.q.parts.length} parts`; };
    const doCheck = i => { const p = qc.q.parts[i], s = qc.ps[i], inp = el.querySelector(`input.ans[data-i="${i}"]`); s.val = inp ? inp.value : s.val; const j = judge(p, s.val);
      if (!isFinite(parseNum(s.val))) { s.ok = false; s.msg = j.msg; rerenderPart(i); return; }
      s.ok = j.ok; s.msg = j.msg; s.exact = j.exact; if (s.first === undefined) { s.first = j.ok; record(qc.key, p, j.ok); } rerenderPart(i);
      if (j.ok) { const nx = el.querySelector(`input.ans[data-i="${i + 1}"]`); if (nx && matchMedia('(pointer:fine)').matches) nx.focus(); } };
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i, act = b.dataset.act;
      if (act === 'new') return onNew();
      if (act === 'mode') { store.set('b2701-mode-' + qc.key, b.dataset.mode); return onNew(); }
      if (act === 'table') return openSheet(b.dataset.tab);
      if (act === 'form') { const body = b.nextElementSibling, show = body.hidden; body.hidden = !show; b.textContent = show ? '∑ Hide formulas' : '∑ Show formulas'; b.setAttribute('aria-expanded', show); return; }
      if (act === 'check') return doCheck(i);
      if (act === 'hint') { qc.ps[i].hint = (qc.ps[i].hint || 0) + 1; return rerenderPart(i); }
      if (act === 'sol') { qc.ps[i].sol = !qc.ps[i].sol; if (qc.ps[i].first === undefined) { qc.ps[i].first = false; record(qc.key, qc.q.parts[i], false); } return rerenderPart(i); }
      if (act === 'opt') { const k = +b.dataset.k, s = qc.ps[i], p = qc.q.parts[i]; s.sel = k;
        if (qc.exam) return rerenderPart(i);
        s.ok = k === p.ans; s.msg = s.ok ? '' : 'Not that one. Try again or tap a hint.'; if (s.first === undefined) { s.first = s.ok; record(qc.key, p, s.ok); } return rerenderPart(i); }
    };
    el.onkeydown = e => { if (e.key === 'Enter' && e.target.matches('input.ans') && !qc.exam) { e.preventDefault(); doCheck(+e.target.dataset.i); } };
    el.oninput = e => { if (e.target.matches('input.ans')) qc.ps[+e.target.dataset.i].val = e.target.value; };
    el.onchange = e => { const t = e.target; if (!t.matches('table.dt input')) return; const v = parseNum(t.value), cell = qc.q.tables[+t.dataset.t].rows[+t.dataset.r][+t.dataset.c];
      if (!isFinite(v)) { t.value = cell.v; return; } cell.set(v); rebuild(qc); el.innerHTML = questionHTML(qc); score(); };
    score();
  }

  /* ---------------- Pencil pad ---------------- */
  function makePad(host, H0) {
    host.innerHTML = `<div class="pad"><div class="padbar">
      ${[['#1b2230', 'Black'], ['#1f5fbf', 'Blue'], ['#c0392b', 'Red'], ['#1d7a4c', 'Green']].map((c, i) => `<button class="sw${i ? '' : ' cur'}" data-c="${c[0]}" style="background:${c[0]}" aria-label="${c[1]} pen"></button>`).join('')}
      <button class="tog" data-a="erase">Eraser</button><button data-a="undo" aria-label="Undo">↶</button><button data-a="redo" aria-label="Redo">↷</button>
      <span class="sep"></span><button class="tog" data-a="finger">Finger draws</button><button data-a="more">+ Space</button><button data-a="clear">Clear</button></div>
      <div class="paper"><canvas></canvas></div><div class="padnote">Apple Pencil writes here, fingers scroll. Write your final answer in the boxes (Scribble turns handwriting into numbers).</div></div>`;
    const paper = host.querySelector('.paper'), cv = host.querySelector('canvas'), ctx = cv.getContext('2d'), bar = host.querySelector('.padbar');
    let H = H0, strokes = [], redo = [], cleared = null, color = '#1b2230', erase = false, cur = null, finger = store.get('b2701-finger', false);
    const setFinger = () => { cv.classList.toggle('fd', finger); bar.querySelector('[data-a=finger]').classList.toggle('cur', finger); }; setFinger();
    const seg = (s, a, p) => { ctx.lineWidth = s.e ? 24 : s.w * (0.45 + (p.p ?? 0.5)); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(p.x, p.y); ctx.stroke(); };
    const style = s => { ctx.globalCompositeOperation = s.e ? 'destination-out' : 'source-over'; ctx.strokeStyle = s.c; ctx.fillStyle = s.c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
    const drawStroke = s => { style(s); if (s.pts.length === 1) { const p = s.pts[0]; ctx.beginPath(); ctx.arc(p.x, p.y, s.e ? 12 : 1.6, 0, 7); ctx.fill(); return; } for (let i = 1; i < s.pts.length; i++) seg(s, s.pts[i - 1], s.pts[i]); };
    const redraw = () => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.restore(); strokes.forEach(drawStroke); ctx.globalCompositeOperation = 'source-over'; };
    const size = () => { const dpr = Math.min(window.devicePixelRatio || 1, 2.5), w = paper.clientWidth; if (!w) return; cv.width = Math.round(w * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); redraw(); };
    const pt = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, p: e.pointerType === 'mouse' ? 0.5 : (e.pressure || 0.5) }; };
    cv.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' && !finger) return; if (e.button > 0) return;
      e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
      cur = { id: e.pointerId, c: color, e: erase, w: 2.1, pts: [pt(e)] }; style(cur);
    });
    cv.addEventListener('pointermove', e => { if (!cur || e.pointerId !== cur.id) return; e.preventDefault();
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; style(cur);
      for (const ev of (evs.length ? evs : [e])) { const p = pt(ev), a = cur.pts[cur.pts.length - 1]; if (Math.abs(p.x - a.x) + Math.abs(p.y - a.y) < 0.6) continue; cur.pts.push(p); seg(cur, a, p); } });
    const end = e => { if (!cur || e.pointerId !== cur.id) return; if (cur.pts.length === 1) drawStroke(cur); strokes.push(cur); redo = []; cleared = null; cur = null; ctx.globalCompositeOperation = 'source-over'; };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    const stylus = e => { if ([...e.touches].some(t => t.touchType === 'stylus') || finger) e.preventDefault(); };
    cv.addEventListener('touchstart', stylus, { passive: false }); cv.addEventListener('touchmove', stylus, { passive: false });
    bar.onclick = e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.c) { color = b.dataset.c; erase = false; bar.querySelectorAll('.sw').forEach(x => x.classList.toggle('cur', x === b)); bar.querySelector('[data-a=erase]').classList.remove('cur'); return; }
      const a = b.dataset.a;
      if (a === 'erase') { erase = !erase; b.classList.toggle('cur', erase); }
      if (a === 'undo') { if (strokes.length) redo.push(strokes.pop()); else if (cleared) { strokes = cleared; cleared = null; } redraw(); }
      if (a === 'redo') { if (redo.length) strokes.push(redo.pop()); redraw(); }
      if (a === 'clear') { if (strokes.length) { cleared = strokes; strokes = []; redo = []; redraw(); } }
      if (a === 'more') { H += 500; size(); }
      if (a === 'finger') { finger = !finger; store.set('b2701-finger', finger); setFinger(); }
    };
    const ro = new ResizeObserver(() => size()); ro.observe(paper); size();
    return { clear() { strokes = []; redo = []; cleared = null; H = H0; size(); }, ro };
  }

  /* ---------------- sheet: formulas + tables ---------------- */
  const TABS = [['form', '∑ Formulas'], ['t', 't'], ['z', 'Z'], ['f', 'F'], ['chi', 'χ²'], ['mw', 'U (Mann-Whitney)']];
  /* statistical tables, built from js/tables.js (values computed from the distributions) */
  const tr = cells => `<tr>${cells.join('')}</tr>`;
  const TBL = {
    t() { const T = TABLES.t;
      return { title: 't table (critical values)', note: 'Pick the column by tails: two-tailed α = 0.05 → "Two tails 0.05" (t<sub>.975</sub>); one-tailed α = 0.05 → "One tail 0.05" (t<sub>.95</sub>). Row = degrees of freedom. If your df is not listed, use the next lower row. The bottom row (z) gives normal-curve values.',
        html: `<thead>${tr(['<th>Cum. prob</th>', ...T.cum.map(c => `<th>t<sub>${c.replace(/^0/, '')}</sub></th>`)])}${tr(['<th>One tail</th>', ...T.one.map(c => `<th>${c}</th>`)])}${tr(['<th>Two tails</th>', ...T.two.map(c => `<th>${c}</th>`)])}</thead>
          <tbody>${T.rows.map(r => tr([`<th>${r[0] === 'z' ? 'z' : r[0]}</th>`, ...r.slice(1).map(v => `<td>${v}</td>`)])).join('')}</tbody>
          <tfoot>${tr(['<th>Confidence</th>', ...T.conf.map(c => `<th>${c}</th>`)])}</tfoot>` }; },
    z() { const T = TABLES.z;
      return { title: 'Z table (area to the left of z)', note: 'Gives P(Z &lt; z), the area to the LEFT. Row = z to one decimal, column = the second decimal (z = 1.37 → row 1.3, column 0.07). Larger than z: 1 − value. Negative z: 1 − value for the positive z.',
        html: `<thead>${tr(['<th>z</th>', ...T.cols.map(c => `<th>${c}</th>`)])}</thead><tbody>${T.rows.map(r => tr([`<th>${r[0]}</th>`, ...r.slice(1).map(v => `<td>${v}</td>`)])).join('')}</tbody>` }; },
    f() { const T = TABLES.f, half = Math.ceil(T.cols.length / 2);
      const part = (lo, hi) => `<thead>${tr(['<th>df2 \\ df1</th>', ...T.cols.slice(lo, hi).map(c => `<th>${c}</th>`)])}</thead><tbody>${T.rows.map(r => tr([`<th>${r[0]}</th>`, ...r.slice(1 + lo, 1 + hi).map(v => `<td>${v}</td>`)])).join('')}</tbody>`;
      return { title: 'F table (α = 0.05)', note: 'df1 runs across the top (df between, or the effect\'s df). df2 runs down the side (df within / residuals). The table is split in two: df1 = 1 to ' + T.cols[half - 1] + ' first, then df1 = ' + T.cols[half] + ' to 1000 below it. If your df is not listed, use the closest lower one.',
        html: part(0, half), after: `<h3 class="sub">df1 = ${T.cols[half]} to ${T.cols[T.cols.length - 1]}</h3><table>${part(half, T.cols.length)}</table>`, pre: `<h3 class="sub">df1 = 1 to ${T.cols[half - 1]}</h3>` }; },
    chi() { const row = T => `<thead>${tr(['<th>df</th>', ...T.cols.map(c => `<th>${c}</th>`)])}</thead><tbody>${T.rows.map(r => tr([`<th>${r[0]}</th>`, ...r.slice(1).map(v => `<td>${v}</td>`)])).join('')}</tbody>`;
      return { title: 'Chi-square table (critical values)', note: 'Columns are the area to the RIGHT. For α = 0.05 use the 0.05 column. Row = degrees of freedom (goodness of fit: categories − 1; contingency: (rows − 1) × (columns − 1)). Kruskal-Wallis H uses this table too, with df = groups − 1. For df above 6, open the larger table.',
        html: row(TABLES.chi), big: { title: 'Larger chi-square table (df 1 to 100)', html: row(TABLES.chiBig) } }; },
    mw() { const T = TABLES.mw;
      return { title: 'Mann-Whitney U table (critical values of U<sub>s</sub>)', note: 'n = the larger sample, n\' = the smaller. Columns are two-tailed α. <b>Bold</b> = critical value of U<sub>s</sub> (the larger of U and U\'); reject H₀ if U<sub>s</sub> ≥ it. <i>Italics</i> = the exact two-tailed P. For a one-tailed test, halve the P. A dash means that α can\'t be reached with samples this small.',
        html: `<thead>${tr(['<th>n</th>', '<th>n\'</th>', ...T.cols.map(c => `<th>${c}</th>`)])}</thead><tbody>${T.rows.map(([n, m, cells], i) => `<tr class="${i && T.rows[i - 1][0] !== n ? 'ng' : ''}"><th>${i && T.rows[i - 1][0] === n ? '' : n}</th><td>${m}</td>${cells.map(c => c ? `<td><b>${c[0]}</b><i>${c[1]}</i></td>` : '<td class="na">–</td>').join('')}</tr>`).join('')}</tbody>` }; }
  };
  let sheetTab = 'form', zoomPct = store.get('b2701-zoom', {}), curFormula = 'desc', examFormOK = false;
  let showNote = false, chiBig = false;
  function renderSheet() {
    $('#sheet').classList.toggle('wide', sheetTab !== 'form');
    $('#stabs').innerHTML = TABS.map(([k, l]) => `<button class="${k === sheetTab ? 'cur' : ''}" data-tab="${k}">${l}</button>`).join('') + '<span style="flex:1"></span><button data-tab="x" aria-label="Close">✕</button>';
    const zoom = $('#zoom');
    if (sheetTab === 'form') { zoom.hidden = true;
      if (view === 'exam' && exam && !exam.done && !examFormOK) { $('#sbody').innerHTML = `<p class="mute" style="padding:10px">Formulas are hidden in exam mode (the real exam only gives a short cheat sheet).</p><button data-act="allowf">Show formulas anyway</button>`; return; }
      const g = GEN[curFormula]; const f = (g && FORM[g.formula]) || FORM.desc;
      $('#sbody').innerHTML = `<div style="padding:6px"><h3 style="margin:4px 0 8px">${g ? g.name : 'Formulas'}</h3>${f}${g && g.group === 'R output' ? FORM.rread : ''}<details style="margin-top:14px"><summary><b>All formula sheets</b></summary>${[...new Set(KEYS.map(k => GEN[k].formula))].map(fk => `<h4 style="margin:14px 0 4px">${fk}</h4>${FORM[fk] || ''}`).join('')}</details></div>`;
      return; }
    zoom.hidden = false; const z = zoomPct[sheetTab] || 100; $('#zl').textContent = z + '%';
    const t = TBL[sheetTab]();
    $('#sbody').innerHTML = `<div class="stbl" style="font-size:${z}%"><div class="sthead"><h3>${t.title}</h3><button class="tip" data-act="note" aria-expanded="${showNote}">${showNote ? 'Hide' : 'Show'} how to read this table</button></div>${showNote ? `<p class="note">${t.note}</p>` : ''}${t.pre || ''}<table>${t.html}</table>${t.after || ''}
      ${t.big ? `<button class="more" data-act="big" aria-expanded="${chiBig}">${chiBig ? 'Hide' : 'Show'} the larger chi-square table</button>${chiBig ? `<h3>${t.big.title}</h3><table>${t.big.html}</table>` : ''}` : ''}</div>`;
  }
  function openSheet(tab) { if (tab) sheetTab = tab; if (sheetTab === 'chi') chiBig = false; $('#sheet').classList.add('open'); renderSheet(); }
  $('#stabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.tab === 'x') { $('#sheet').classList.remove('open'); return; } sheetTab = b.dataset.tab; if (sheetTab === 'chi') chiBig = false; renderSheet(); };
  $('#sbody').onclick = e => { if (e.target.closest('[data-act=allowf]')) { examFormOK = true; renderSheet(); return; }
    if (e.target.closest('[data-act=note]')) { showNote = !showNote; renderSheet(); return; }
    if (e.target.closest('[data-act=big]')) { chiBig = !chiBig; renderSheet(); if (chiBig) $('#sbody').querySelectorAll('.stbl table')[1].scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const cell = e.target.closest('.stbl td, .stbl tbody th'); if (!cell) return; const tb = cell.closest('table'), row = cell.parentElement, ci = cell.cellIndex;
    const was = cell.classList.contains('hx'); tb.querySelectorAll('.hr,.hc,.hx').forEach(x => x.classList.remove('hr', 'hc', 'hx')); if (was) return;
    row.querySelectorAll('td,th').forEach(x => x.classList.add('hr'));
    if (cell.tagName === 'TD') { tb.querySelectorAll('tr').forEach(r => { const c = r.cells[ci]; if (c) c.classList.add('hc'); }); cell.classList.add('hx'); } };
  $('#zoom').onclick = e => { const b = e.target.closest('button'); if (!b) return; const z = Math.min(200, Math.max(70, (zoomPct[sheetTab] || 100) + 15 * +b.dataset.z)); zoomPct[sheetTab] = z; store.set('b2701-zoom', zoomPct); renderSheet(); };
  $('#bForm').onclick = () => { const s = $('#sheet'); if (s.classList.contains('open') && sheetTab === 'form') s.classList.remove('open'); else openSheet('form'); };
  $('#bTab').onclick = () => { const s = $('#sheet'); if (s.classList.contains('open') && sheetTab !== 'form') { s.classList.remove('open'); return; } const g = GEN[curFormula]; openSheet((g && g.tables && g.tables[0]) || 't'); };

  /* ---------------- drawer ---------------- */
  let view = 'practice', cur = null, pad = null, exam = null, timerId = 0, mix = false;
  function renderDrawer() {
    const item = (k, label, extra) => `<button data-go="${k}" class="${(view === 'practice' && cur && cur.key === k && !mix) || (k === 'mix' && mix && view === 'practice') || view === k ? 'cur' : ''}"><span>${label}</span><span class="acc">${extra || ''}</span></button>`;
    $('#drawer').innerHTML = item('home', 'All topics') + item('mix', '🔀 Mixed practice (random topic)') + item('exam', '⏱ Exam mode') + item('progress', '✓ My progress') +
      GROUPS.map(gr => `<h3>${gr}</h3>` + KEYS.filter(k => GEN[k].group === gr).map(k => { const a = acc(k); return item(k, GEN[k].name, a == null ? '' : a + '%'); }).join('')).join('');
  }
  const closeDrawer = () => { $('#drawer').classList.remove('open'); $('#scrim').classList.remove('on'); };
  $('#bTopics').onclick = () => { const d = $('#drawer'); const o = !d.classList.contains('open'); d.classList.toggle('open', o); $('#scrim').classList.toggle('on', o); };
  $('#scrim').onclick = closeDrawer;
  $('#drawer').onclick = e => { const b = e.target.closest('[data-go]'); if (!b) return; closeDrawer(); go(b.dataset.go); };
  $('#bExam').onclick = () => go('exam'); $('#bProg').onclick = () => go('progress');

  /* ---------------- views ---------------- */
  function go(k) { if (timerId && k !== 'exam') { clearInterval(timerId); timerId = 0; }
    location.hash = k === 'mix' ? 'mix' : hashOf(k); }
  function route() {
    const h = keyOf(location.hash.slice(1)); window.scrollTo(0, 0);
    if (h === 'home') return showHome(); if (h === 'progress') return showProgress(); if (h === 'exam') return showExam();
    if (h === 'mix') { mix = true; return showPractice(pickMix()); }
    mix = false; const last = store.get('b2701-last', 'paired'); showPractice(GEN[h] ? h : (GEN[last] ? last : 'paired'));
  }
  const pickMix = () => { const pool = KEYS.filter(k => GEN[k].group !== 'Skills' && (!cur || k !== cur.key)); return pool[Math.floor(Math.random() * pool.length)]; };
  const setTop = () => { ['bExam', 'bProg'].forEach(id => $('#' + id).classList.remove('on')); if (view === 'exam') $('#bExam').classList.add('on'); if (view === 'progress') $('#bProg').classList.add('on'); renderDrawer(); };

  function showPractice(key) {
    view = 'practice'; store.set('b2701-last', key); curFormula = key;
    if (!cur || cur.key !== key || cur.exam) cur = newCtx(key, false);
    $('#main').innerHTML = `<div class="work${GEN[key].group === 'R output' ? ' wide' : ''}"><div class="qcol" id="qcol"></div><div class="padcol" id="padcol"></div></div>`;
    const qcol = $('#qcol'); qcol.innerHTML = questionHTML(cur);
    const onNew = () => { if (mix) { const k = pickMix(); cur = newCtx(k, false); curFormula = k; renderDrawer(); $('.work').classList.toggle('wide', GEN[k].group === 'R output'); } else cur = newCtx(key, false); qcol.innerHTML = questionHTML(cur); wireQuestion(qcol, cur, onNew); pad.clear(); window.scrollTo({ top: 0, behavior: 'smooth' }); if ($('#sheet').classList.contains('open')) renderSheet(); };
    wireQuestion(qcol, cur, onNew);
    if (pad) pad.ro.disconnect(); pad = makePad($('#padcol'), 1100);
    document.title = GEN[key].name + ' · BioStats Practice'; setTop(); if ($('#sheet').classList.contains('open')) renderSheet();
  }

  function showHome() {
    view = 'home'; setTop(); document.title = 'BioStats Practice';
    const tot = Object.values(prog.sec).reduce((a, s) => [a[0] + s.att, a[1] + s.cor], [0, 0]);
    $('#main').innerHTML = `<div class="card" style="margin-bottom:14px"><div class="grp">Fall 2026 · Intro biostatistics</div><h2 style="margin:2px 0 6px;font-size:30px">Pick a test to practise</h2>
      <p class="mute" style="margin:0">Every question uses new numbers but the same method as the midterms. Open <b>Formulas</b> and <b>Tables</b> from the top bar at any time. ${tot[0] ? `So far: ${tot[1]} of ${tot[0]} parts right on the first try.` : ''}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="pri" data-go="mix">🔀 Mixed practice</button><button data-go="exam">⏱ Practice exam</button><button data-go="which">"Which test?" drill</button></div></div>` +
      GROUPS.map(gr => `<h3 style="margin:18px 4px 8px">${gr}</h3><div class="grid">${KEYS.filter(k => GEN[k].group === gr).map(k => { const a = acc(k); return `<button class="tile" data-go="${k}"><b>${GEN[k].name}</b><span>${a == null ? 'Not tried yet' : a + '% right first try'}</span>${a == null ? '' : `<div class="bar"><i style="width:${a}%"></i></div>`}</button>`; }).join('')}</div>`).join('');
    $('#main').onclick = e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); };
  }

  function showProgress() {
    view = 'progress'; setTop(); document.title = 'Progress · BioStats Practice';
    const rows = KEYS.map(k => ({ k, s: prog.sec[k], a: acc(k) })), tried = rows.filter(r => r.s), weak = tried.filter(r => r.s.att >= 3).sort((x, y) => x.a - y.a).slice(0, 3);
    $('#main').innerHTML = `<div class="card"><div class="grp">Your progress</div><h2 style="margin:2px 0 10px;font-size:28px">${tried.length ? 'Where to focus next' : 'Nothing tracked yet'}</h2>
      ${weak.length ? `<p>Lowest first-try accuracy: ${weak.map(r => `<button data-go="${r.k}">${GEN[r.k].name} · ${r.a}%</button>`).join(' ')}</p>` : '<p class="mute">Answer a few parts and your first-try accuracy for each topic shows up here. Progress is saved in this browser only.</p>'}
      ${rows.map(r => `<div class="prow"><span>${GEN[r.k].name}</span><div class="bar"><i style="width:${r.a || 0}%"></i></div><span class="n">${r.s ? `${r.s.cor}/${r.s.att}` : '—'}</span></div>`).join('')}</div>
      <div class="card" style="margin-top:14px"><h3 style="margin:0 0 8px">Recent mistakes</h3>${prog.miss.filter(m => GEN[m.key]).length ? prog.miss.filter(m => GEN[m.key]).slice(0, 15).map(m => `<div class="prow" style="grid-template-columns:minmax(0,1fr) auto"><span><b>${GEN[m.key] ? GEN[m.key].name : m.key}:</b> ${esc(m.q)}</span><button data-go="${m.key}">Practise</button></div>`).join('') : '<p class="mute">None yet.</p>'}
      <p style="margin-top:14px"><button id="reset">Reset progress</button></p></div>`;
    $('#main').onclick = e => { const b = e.target.closest('[data-go]'); if (b) return go(b.dataset.go);
      if (e.target.id === 'reset') { if (e.target.dataset.sure) { prog = { sec: {}, miss: [] }; saveProg(); showProgress(); } else { e.target.dataset.sure = 1; e.target.textContent = 'Tap again to erase all progress'; } } };
  }

  /* ---------------- exam ---------------- */
  function examHead() {
    const ex = exam;
    return `<div class="card" style="position:sticky;top:var(--top);z-index:10;display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px"><b>Practice exam</b><span class="timer" id="timer"></span><span style="flex:1"></span>${ex.done ? `<button data-x="new" class="pri">New exam</button>` : `<button data-x="submit" class="pri">Submit exam</button>`}</div>
      ${ex.done ? `<div class="card" style="margin-bottom:14px"><div class="grp">Result</div><div class="big">${ex.score[0]} / ${ex.score[1]}</div><p class="mute" style="margin:0">${Math.round(100 * ex.score[0] / ex.score[1])}% · worked answers are now shown under every part, and your marks were added to Progress.</p></div>` : ''}`;
  }
  function showExam() {
    view = 'exam'; setTop(); document.title = 'Exam mode · BioStats Practice';
    if (!exam) return examSetup();
    const ex = exam, m = $('#main');
    m.innerHTML = `<div id="exhead">${examHead()}</div>${ex.qs.map((qc, n) => `<div class="work" style="margin-bottom:28px"><div class="qcol" id="eq${n}"></div><div class="padcol" id="ep${n}"></div></div>`).join('')}
      <div class="card" id="exfoot">${ex.done ? '<button class="pri" data-x="new">New exam</button>' : '<button class="pri" data-x="submit">Submit exam</button> <span class="mute">Unanswered parts count as wrong.</span>'}</div>`;
    ex.qs.forEach((qc, n) => { const el = $('#eq' + n); el.innerHTML = questionHTML(qc, n + 1); wireQuestion(el, qc, () => {}); el.onfocusin = () => { curFormula = qc.key; }; el.onpointerdown = () => { curFormula = qc.key; }; makePad($('#ep' + n), 700); });
    m.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return;
      if (b.dataset.x === 'new') { exam = null; return showExam(); }
      if (b.dataset.x === 'submit') { if (!b.dataset.sure && ex.qs.some(qc => qc.ps.some(s => (s.val == null || s.val === '') && s.sel == null))) { b.dataset.sure = 1; b.textContent = 'Some parts are blank. Tap again to submit'; return; } submitExam(); } };
    startTimer();
  }
  function startTimer() {
    const ex = exam; const tick = () => { const t = $('#timer'); if (!t) return; const s = Math.floor(((ex.end || Date.now()) - ex.start) / 1000); t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} / ${ex.mins}:00`; t.style.color = !ex.end && s > ex.mins * 60 ? 'var(--bad)' : ''; };
    tick(); clearInterval(timerId); timerId = ex.done ? 0 : setInterval(tick, 1000);
  }
  function submitExam() {
    const ex = exam; let ok = 0, all = 0;
    ex.qs.forEach(qc => { qc.done = true; qc.q.parts.forEach((p, i) => { const s = qc.ps[i]; all++;
      let good;
      if (p.type === 'num') { const j = (s.val != null && s.val !== '') ? judge(p, s.val) : { ok: false, msg: 'Left blank.' }; good = j.ok; s.ok = j.ok; s.msg = j.ok ? '' : (j.msg || ''); s.exact = j.exact; }
      else { good = s.sel === p.ans; s.ok = good; s.msg = good ? '' : (s.sel == null ? 'Left blank.' : 'Wrong choice.'); }
      if (good) ok++; s.first = good; record(qc.key, p, good); }); });
    ex.done = true; ex.end = Date.now(); ex.score = [ok, all]; clearInterval(timerId); timerId = 0;
    $('#exhead').innerHTML = examHead(); $('#exfoot').innerHTML = '<button class="pri" data-x="new">New exam</button>';
    ex.qs.forEach((qc, n) => { const el = $('#eq' + n); el.innerHTML = questionHTML(qc, n + 1); wireQuestion(el, qc, () => {}); });
    startTimer(); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function examSetup() {
    const sel = store.get('b2701-exgroups', GROUPS.filter(g => g !== 'Skills')).filter(g => GROUPS.includes(g));
    $('#main').innerHTML = `<div class="card" style="max-width:760px"><div class="grp">Exam mode</div><h2 style="margin:2px 0 8px;font-size:28px">Timed practice exam</h2>
      <p class="mute">No hints or worked answers until you submit. Tables stay available (like the real exam). Each question gets its own writing pad.</p>
      <h3>Topics</h3><div class="chk">${GROUPS.map(g => `<label><input type="checkbox" value="${g}" ${sel.includes(g) ? 'checked' : ''}> ${g}</label>`).join('')}</div>
      <h3>Length</h3><div class="chk">${[[3, 25], [4, 40], [6, 75]].map(([n, m], i) => `<label><input type="radio" name="len" value="${n},${m}" ${i === 1 ? 'checked' : ''}> ${n} questions · ${m} min</label>`).join('')}</div>
      <p style="margin-top:16px"><button class="pri" id="startEx">Start exam</button></p></div>`;
    $('#startEx').onclick = () => {
      const groups = [...document.querySelectorAll('.chk input[type=checkbox]:checked')].map(x => x.value); if (!groups.length) return;
      store.set('b2701-exgroups', groups); const [n, mins] = document.querySelector('input[name=len]:checked').value.split(',').map(Number);
      const pool = S.shuffle(KEYS.filter(k => groups.includes(GEN[k].group))), keys = []; while (keys.length < n) keys.push(pool[keys.length % pool.length]);
      exam = { qs: keys.map(k => newCtx(k, true)), start: Date.now(), mins }; examFormOK = false; showExam();
    };
  }

  /* floating pad button (narrow screens) */
  $('#bFloat').onclick = () => { const p = document.querySelector('.padcol'); if (!p) return; const top = p.getBoundingClientRect().top; if (top > 80) { p.scrollIntoView({ behavior: 'smooth' }); $('#bFloat').textContent = '↑ Questions'; } else { window.scrollTo({ top: 0, behavior: 'smooth' }); $('#bFloat').textContent = '✎ Pad'; } };
  const setTopVar = () => document.documentElement.style.setProperty('--top', $('.top').offsetHeight + 'px'); setTopVar(); addEventListener('resize', setTopVar);
  /* drawing pad on/off: remembered per device; first visit = on for touch screens, off for desktop */
  let padOn = store.get('b2701-pad', matchMedia('(pointer: coarse)').matches);
  const applyPad = () => { document.body.classList.toggle('nopad', !padOn); const b = $('#bPad'); b.classList.toggle('on', padOn); b.setAttribute('aria-pressed', padOn); b.title = padOn ? 'Hide the drawing pad' : 'Show the drawing pad'; };
  $('#bPad').onclick = () => { padOn = !padOn; store.set('b2701-pad', padOn); applyPad(); };
  applyPad();
  addEventListener('hashchange', route);
  route();
}
