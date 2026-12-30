"use strict";
/* ============ helpers ============ */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const uniq = a => [...new Set(a)];
const RUBY = /\{([^|}]+)\|([^}]+)\}/g;
const reading = t => t.replace(RUBY, "$2");          // kana only (for speech / spelling)
const plain = t => t.replace(RUBY, "$1");            // kanji, no furigana
function jp(t, furi) {                                // html with optional furigana
  if (furi === false) return esc(t).replace(/\{([^|}]+)\|([^}]+)\}/g, "$1");
  return esc(t).replace(/\{([^|}]+)\|([^}]+)\}/g, (_, k, r) => `<ruby${furi === true ? ' class="fs"' : ""}>${k}<rt>${r}</rt></ruby>`);
}
const kataToHira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const hiraToKata = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
const isKatakanaWord = s => /[゠-ヿ]/.test(s) && !/[ぁ-ゖ]/.test(reading(s).replace(/[、。 ]/g, ""));

/* ============ data parsing ============ */
const VOCAB = VOCAB_RAW.trim().split("\n").map(l => { const [j, e, n] = l.split("|"); return { id: "v:" + j, jp: j, en: e, lesson: +n }; });
// The vocab line separator is "|" but ruby also uses "|": re-parse safely
VOCAB.length = 0;
VOCAB_RAW.trim().split("\n").forEach(l => {
  const m = l.match(/^(.*)\|([^|]*)\|(\d+)$/);
  VOCAB.push({ id: "v:" + m[1], jp: m[1], en: m[2], lesson: +m[3] });
});
function splitTiles(s) { // split on | that is not inside {...}
  const out = []; let cur = "", depth = 0;
  for (const c of s) { if (c === "{") depth++; if (c === "}") depth--; if (c === "|" && !depth) { out.push(cur); cur = ""; } else cur += c; }
  out.push(cur); return out;
}
const SENTS = SENT_RAW.trim().split("\n").map((l, i) => {
  const [n, body, en] = l.split("::");
  const orders = body.split(/\|\|(?![^{]*\})/).map(splitTiles);
  return { id: "s:" + i, lesson: +n, tiles: orders[0], alts: orders, en };
});
const QA = QA_RAW.trim().split("\n").map((l, i) => {
  const [n, cat, q, a, qe, ae] = l.split("::");
  return { id: "q:" + i, lesson: +n, cat, q, a, qe, ae };
});
function sentJP(s) { // natural spacing like the textbook: particle attached to the word before it
  let out = "";
  s.tiles.forEach((t, i) => {
    const isP = PARTICLES.includes(t) || t === "か" || t === "ね" || /^(です|じゃないです)/.test(t);
    out += (i && !isP && !/[。、]$/.test(s.tiles[i - 1]) ? " " : "") + t;
  });
  return out;
}
const PARTICLES = ["は", "が", "を", "に", "で", "と", "も", "の", "には", "へ", "から", "や"];

/* ============ kana ============ */
const H_ROWS = [
  ["あ","い","う","え","お"],["か","き","く","け","こ"],["さ","し","す","せ","そ"],["た","ち","つ","て","と"],
  ["な","に","ぬ","ね","の"],["は","ひ","ふ","へ","ほ"],["ま","み","む","め","も"],["や","","ゆ","","よ"],
  ["ら","り","る","れ","ろ"],["わ","","","","を"],["ん","","","",""],
];
const H_DAK = [["が","ぎ","ぐ","げ","ご"],["ざ","じ","ず","ぜ","ぞ"],["だ","ぢ","づ","で","ど"],["ば","び","ぶ","べ","ぼ"],["ぱ","ぴ","ぷ","ぺ","ぽ"]];
const H_YOON = ["き","し","ち","に","ひ","み","り","ぎ","じ","び","ぴ"].map(c => [c + "ゃ", c + "ゅ", c + "ょ"]);
const KANA_BASIC = H_ROWS.flat().filter(Boolean);
const KANA_DAK = H_DAK.flat();
const KANA_YOON = H_YOON.flat();
const HOMOPHONE = { "を": "お", "ぢ": "じ", "づ": "ず" };
const CONFUSE_K = ["シツ", "ソンリ", "クケタワ", "ヌスフ", "ウワフ", "チテナ", "ノメヌ", "コユロ", "マムア", "ヲテ", "ヨユ", "セサ", "ハル", "トド", "ヘペベ", "ーニ", "エユ", "ラヲフ"];
const CONFUSE_H = ["ぬめあお", "ねれわ", "るろ", "はほま", "さきちち", "いりこ", "くへし", "ぬね", "われね", "たな", "うつ", "けは", "ゆよ", "そろ"];
function kanaPool(opts) {
  let p = KANA_BASIC.slice();
  if (opts.dak) p = p.concat(KANA_DAK);
  if (opts.yoon) p = p.concat(KANA_YOON);
  return p;
}
function confusables(ch, kata) {
  const groups = kata ? CONFUSE_K : CONFUSE_H;
  const c = kata ? ch : ch;
  return uniq(groups.filter(g => g.includes(c)).join("").split("")).filter(x => x !== c);
}

/* ============ state & persistence ============ */
const DEFAULT = {
  v: 1, updated: 0,
  settings: { furi: true, petals: false, rate: 0.85, voice: "", lessons: JP.nums(), dak: true, yoon: true, past: false, autoplay: true, round: 10 },
  items: {},   // id -> [right, wrong, lastTime]
  sec: {},     // section -> [right, wrong]
  days: {},    // yyyy-mm-dd -> answered count
};
let S;
try { S = JSON.parse(localStorage.getItem("jstudy") || "null"); } catch (e) { S = null; }
S = Object.assign(structuredClone(DEFAULT), S || {});
S.settings = Object.assign(structuredClone(DEFAULT.settings), S.settings || {});
{ // turn on lessons added since the last visit
  const known = S.settings.known || JP.nums(), fresh = JP.nums().filter(n => !known.includes(n));
  if (fresh.length) S.settings.lessons = [...new Set(S.settings.lessons.concat(fresh))].sort((a, b) => a - b);
  S.settings.known = JP.nums();
}
let saveTimer = null;
function save() {
  S.updated = Date.now();
  try { localStorage.setItem("jstudy", JSON.stringify(S)); } catch (e) { }
  clearTimeout(saveTimer); saveTimer = setTimeout(syncPush, 4000);
}
function record(id, sec, ok) {
  if (ok) noteRight(id);
  const it = S.items[id] || [0, 0, 0];
  it[ok ? 0 : 1]++; it[2] = Date.now(); S.items[id] = it;
  const s = S.sec[sec] || [0, 0]; s[ok ? 0 : 1]++; S.sec[sec] = s;
  const d = new Date().toISOString().slice(0, 10); S.days[d] = (S.days[d] || 0) + 1;
  save();
}
function weight(id) { // weak and unseen items come up more
  const it = S.items[id]; if (!it) return 3;
  const [r, w] = it; return 1 + (w * 3 + 1) / (r + 1);
}
function weightedPick(arr, idf = x => x.id, n = 1) {
  const pool = arr.slice(), out = [];
  while (out.length < n && pool.length) {
    const ws = pool.map(x => weight(idf(x))); const tot = ws.reduce((a, b) => a + b, 0);
    let r = Math.random() * tot, i = 0; while (i < ws.length - 1 && r > ws[i]) { r -= ws[i]; i++; }
    out.push(pool.splice(Math.min(i, pool.length - 1), 1)[0]);
  }
  return out;
}
const inLessons = x => S.settings.lessons.includes(x.lesson);

/* --- cross-device sync (iPad <-> laptop) through the artifact's private per-user store --- */
let syncDoc = null, syncBusy = false, syncState = "local";
async function syncInit() {
  return; // no account sync outside claude.ai: progress stays in this browser
  try {
    if (!window.claude || !window.claude.use) return;
    const db = await window.claude.use("db"); const user = await window.claude.use("user");
    if (!db || !user) return;
    const uid = await user.id(); if (!uid) return;
    syncDoc = db.doc("data/users/" + uid + "/progress");
    const snap = await syncDoc.get();
    if (snap.exists) {
      const remote = JSON.parse(snap.data().json || "null");
      if (remote && remote.updated > S.updated) {
        S = Object.assign(structuredClone(DEFAULT), remote);
        S.settings = Object.assign(structuredClone(DEFAULT.settings), remote.settings || {});
        try { localStorage.setItem("jstudy", JSON.stringify(S)); } catch (e) { }
        if (view === "home") render();
      } else if (S.updated > (remote ? remote.updated : 0)) syncPush();
    } else syncPush();
    syncState = "synced"; updateSyncBadge();
  } catch (e) { syncState = "local"; updateSyncBadge(); }
}
async function syncPush() {
  if (!syncDoc || syncBusy) return;
  syncBusy = true;
  try { await syncDoc.set({ json: JSON.stringify(S), updated: S.updated }); syncState = "synced"; }
  catch (e) { syncState = "local"; }
  syncBusy = false; updateSyncBadge();
}
function updateSyncBadge() { const b = $("#sync"); if (b) b.textContent = syncState === "synced" ? "synced" : "saved on this device"; }

/* ============ speech ============ */
let jaVoices = [];
// iOS sometimes reports Japanese voices as ja-JP, ja_JP or only by name, so match generously
const JA_NAMES = /kyoko|otoya|o-ren|hattori|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|日本|japan/i;
function loadVoices() {
  try {
    const all = speechSynthesis.getVoices();
    jaVoices = all.filter(v => /^ja/i.test(v.lang) || (/ja/i.test(v.lang) && JA_NAMES.test(v.name)));
    // best quality first: premium > enhanced > the rest
    const q = v => /premium/i.test(v.voiceURI + v.name) ? 0 : /enhanced/i.test(v.voiceURI + v.name) ? 1 : 2;
    jaVoices.sort((a, b) => q(a) - q(b));
  } catch (e) { }
}
function voiceLabel(v) { const t = /premium/i.test(v.voiceURI + v.name) ? " (Premium)" : /enhanced/i.test(v.voiceURI + v.name) ? " (Enhanced)" : /compact/i.test(v.voiceURI) ? " (Compact)" : ""; return v.name.replace(/\s*\((enhanced|premium)\)/i, "") + t; }
function chosenVoice() {
  const want = S.settings.voice;
  return (want && (jaVoices.find(v => v.voiceURI === want) || jaVoices.find(v => v.name === want))) || jaVoices[0];
}
try { loadVoices(); speechSynthesis.onvoiceschanged = () => { loadVoices(); if (view === "settings" && !round && !SC && !TK && !LC) renderSettings(); }; } catch (e) { }
let currentUtter = null, audioLog = { tries: 0, started: 0, errors: [] };
function speak(text, rate) {
  const ss = window.speechSynthesis; if (!ss) return;
  try {
    // iPad Safari bug: cancel() immediately followed by speak() silently drops the new speech.
    // Only cancel when something is actually playing, and keep a reference so iOS doesn't garbage-collect it.
    if (ss.speaking || ss.pending) ss.cancel();
    if (ss.paused) ss.resume();
    const u = new SpeechSynthesisUtterance(reading(text).replace(/[〜~…]/g, ""));
    u.lang = "ja-JP"; u.rate = rate || S.settings.rate; u.volume = 1;
    if (!jaVoices.length) loadVoices();
    const v = chosenVoice(); if (v) { u.voice = v; u.lang = v.lang; } // iOS ignores the voice unless lang matches it
    u.onstart = () => { audioLog.started++; };
    u.onerror = e => { audioLog.errors.push(e.error || "error"); };
    currentUtter = u; audioLog.tries++;
    ss.speak(u);
  } catch (e) { audioLog.errors.push(String(e)); }
}
const hasSpeech = "speechSynthesis" in window;
// furigana: hidden by default, one tap shows it for the current question / passage
const hasKanji = x => /\{[^|}]+\|[^}]+\}|<ruby>/.test(typeof x === "string" ? x : JSON.stringify(x));
const furiOn = () => document.body.classList.contains("furi-on");
function furiBtn(show = true) { return show ? `<button class="chip furi-btn ${furiOn() ? "on" : ""}" data-furi>${furiOn() ? "Hide furigana" : "Show furigana"}</button>` : ""; }
// keeps each word together, so a long line wraps whole words (食べます never splits)
function wordsJP(t) { return String(t).split(" ").map(w => `<span class="nwr">${jp(w)}</span>`).join(" "); }
function furiReset() { document.body.classList.remove("furi-on"); }

/* ============ handwriting pad ============ */
function makePad(container, cells, model) {
  const wrap = document.createElement("div"); wrap.className = "pad-wrap";
  wrap.innerHTML = `<div class="pad-tools">
     <button class="chip" data-a="ghost">Guide</button>
     <button class="chip" data-a="undo">Undo</button>
     <button class="chip" data-a="clear">✕ Clear</button>
     <span class="pad-hint">Write with your Apple Pencil</span></div>
     <div class="pad-area"><canvas></canvas></div>`;
  container.appendChild(wrap);
  const cv = $("canvas", wrap), area = $(".pad-area", wrap), ctx = cv.getContext("2d");
  let strokes = [], cur = null, ghost = false, penSeen = false;
  const n = Math.max(1, Math.min(cells, 8));
  function size() {
    const w = area.clientWidth; const cell = Math.min(w / n, 220);
    const dpr = window.devicePixelRatio || 1;
    cv.style.width = cell * n + "px"; cv.style.height = cell + "px";
    cv.width = cell * n * dpr; cv.height = cell * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cv._cell = cell; draw();
  }
  function draw() {
    const c = cv._cell, W = c * n; ctx.clearRect(0, 0, W, c);
    ctx.strokeStyle = getCss("--line"); ctx.lineWidth = 1;
    for (let i = 0; i < n; i++) {
      ctx.setLineDash([]); ctx.strokeRect(i * c + .5, .5, c - 1, c - 1);
      ctx.setLineDash([4, 5]); ctx.beginPath();
      ctx.moveTo(i * c + c / 2, 4); ctx.lineTo(i * c + c / 2, c - 4); ctx.moveTo(i * c + 4, c / 2); ctx.lineTo(i * c + c - 4, c / 2); ctx.stroke();
    }
    ctx.setLineDash([]);
    if (ghost && model) {
      const chars = [...model].slice(0, n);
      ctx.fillStyle = getCss("--ghost"); ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = `${c * .78}px "Klee One", "Hiragino Mincho ProN", serif`;
      chars.forEach((ch, i) => {
        if ("ゃゅょっャュョッ".includes(ch)) { ctx.font = `${c * .45}px "Klee One", "Hiragino Mincho ProN", serif`; ctx.fillText(ch, i * c + c * .4, c * .62); ctx.font = `${c * .78}px "Klee One", "Hiragino Mincho ProN", serif`; }
        else ctx.fillText(ch, i * c + c / 2, c / 2 + c * .04);
      });
    }
    ctx.strokeStyle = getCss("--ink"); ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const s of strokes.concat(cur ? [cur] : [])) {
      for (let i = 1; i < s.length; i++) {
        ctx.lineWidth = Math.max(2.5, s[i][2] * c * .075); ctx.beginPath();
        ctx.moveTo(s[i - 1][0], s[i - 1][1]); ctx.lineTo(s[i][0], s[i][1]); ctx.stroke();
      }
      if (s.length === 1) { ctx.beginPath(); ctx.arc(s[0][0], s[0][1], 2.5, 0, 7); ctx.fillStyle = getCss("--ink"); ctx.fill(); }
    }
  }
  const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, e.pressure && e.pointerType === "pen" ? .35 + e.pressure * .9 : .7]; };
  cv.addEventListener("pointerdown", e => {
    if (e.pointerType === "pen") penSeen = true;
    if (penSeen && e.pointerType === "touch") return; // palm rejection once a pencil is used
    e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = [pt(e)]; draw();
  });
  cv.addEventListener("pointermove", e => { if (!cur) return; e.preventDefault(); (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(ev => cur.push(pt(ev))); draw(); });
  const end = () => { if (cur) { strokes.push(cur); cur = null; draw(); } };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  wrap.addEventListener("click", e => {
    const a = e.target.closest("[data-a]"); if (!a) return;
    if (a.dataset.a === "ghost") { ghost = !ghost; a.classList.toggle("on", ghost); }
    if (a.dataset.a === "undo") strokes.pop();
    if (a.dataset.a === "clear") strokes = [];
    draw();
  });
  requestAnimationFrame(size); window.addEventListener("resize", size, { passive: true });
  return { hasInk: () => strokes.length > 0, clear: () => { strokes = []; draw(); } };
}
function getCss(v) { return getComputedStyle(document.body).getPropertyValue(v).trim() || "#000"; }

/* ============ exercise generators ============ */
// A card: {sec, id, kind:'mc'|'tiles'|'pad'|'flash', prompt(html), audio, autoplay, en, options:[{html, ok, en}], answerHtml, answerAudio}
const vocabPool = () => VOCAB.filter(inLessons);
const singleWords = () => vocabPool().filter(v => !/[ 、]/.test(v.jp) && reading(v.jp).length <= 9);


/* ---- similar-answer picking ---- */
const WORD_GROUP = {};
Object.entries(WORD_GROUPS).forEach(([g, list]) => splitTiles(list).forEach(w => { if (!WORD_GROUP[w]) WORD_GROUP[w] = g; }));
VOCAB_QWORDS.trim().split("\n").forEach(l => { const m = l.match(/^(.*)\|([^|]*)\|(\d+)$/); if (!VOCAB.some(v => v.jp === m[1])) VOCAB.push({ id: "v:" + m[1], jp: m[1], en: m[2], lesson: +m[3] }); });
const groupOf = v => WORD_GROUP[v.jp] || "misc";
// distractors: same meaning-group first, then related groups, then same lesson, then anything
function similarItems(v, pool, n = 3, keyFn = x => x.en) {
  const g = groupOf(v), used = new Set([keyFn(v)]), out = [];
  const take = list => { for (const x of shuffle(list)) { if (out.length >= n) return; const k = keyFn(x); if (x === v || used.has(k)) continue; used.add(k); out.push(x); } };
  take(pool.filter(x => groupOf(x) === g));
  take(pool.filter(x => (GROUP_NEAR[g] || []).includes(groupOf(x))));
  take(VOCAB.filter(x => groupOf(x) === g || (GROUP_NEAR[g] || []).includes(groupOf(x))));
  take(pool.filter(x => x.lesson === v.lesson));
  take(pool);
  return out;
}
function mcFrom(correct, distract, n = 4) { return shuffle([correct, ...shuffle(distract).slice(0, n - 1)]); }

const GEN = {
  /* ---- kana ---- */
  kanaHear(o) { // hear a kana, pick it
    const kata = o.script === "k" ? true : o.script === "h" ? false : Math.random() < .5;
    const pool = kanaPool(S.settings).filter(c => !HOMOPHONE[c]);
    const [c] = weightedPick(pool, c => "k:" + (kata ? hiraToKata(c) : c));
    const show = x => kata ? hiraToKata(x) : x;
    let ds = confusables(show(c), kata).map(x => kata ? kataToHira(x) : x).filter(x => pool.includes(x) && !HOMOPHONE[x]);
    ds = uniq(ds.concat(shuffle(pool.filter(x => x !== c && x.length === c.length)).slice(0, 6))).filter(x => x !== c);
    return {
      sec: "kana", id: "k:" + show(c), kind: "mc", big: true,
      prompt: `<button class="listen-prompt" data-play>🔊 Tap to hear it again</button>`, audio: c, autoplay: true, en: null,
      options: mcFrom({ html: show(c), ok: true }, ds.slice(0, 5).map(x => ({ html: show(x) }))),
      answerHtml: `<span class="jp xl">${show(c)}</span>`, answerAudio: c,
    };
  },
  kanaMatch(o) { // see hiragana -> pick katakana (or reverse)
    const toK = o.dir === "hk" ? true : o.dir === "kh" ? false : Math.random() < .5;
    const pool = kanaPool(S.settings);
    const [c] = weightedPick(pool, c => "km:" + c);
    const from = toK ? c : hiraToKata(c), to = toK ? hiraToKata(c) : c;
    let ds = confusables(to, toK).filter(x => toK ? pool.includes(kataToHira(x)) : pool.includes(x));
    ds = uniq(ds.concat(shuffle(pool).slice(0, 6).map(x => toK ? hiraToKata(x) : x))).filter(x => x !== to);
    return {
      sec: "kana", id: "km:" + c, kind: "mc", big: true,
      prompt: `<div class="jp xxl">${from}</div>`, audio: c, en: toK ? "Pick the matching katakana" : "Pick the matching hiragana",
      options: mcFrom({ html: to, ok: true }, ds.map(x => ({ html: x }))),
      answerHtml: `<span class="jp xl">${from} = ${to}</span>`, answerAudio: c,
    };
  },
  kataWord() { // read a katakana word -> meaning
    const pool = VOCAB.filter(v => isKatakanaWord(v.jp));
    const [v] = weightedPick(pool);
    return {
      sec: "kana", id: v.id + ":read", kind: "mc",
      prompt: `<div class="jp xl">${jp(v.jp)}</div>`, audio: v.jp, autoplay: false, en: "What does this katakana word mean?",
      options: mcFrom({ html: esc(v.en), ok: true }, similarItems(v, pool).map(x => ({ html: esc(x.en) }))),
      answerHtml: `<span class="jp">${jp(v.jp)}</span> = ${esc(v.en)}`, answerAudio: v.jp,
    };
  },
  kanaWrite(o) { // hear (and see the other script) -> write it
    const kata = o.script === "k" ? true : o.script === "h" ? false : Math.random() < .5;
    const pool = kanaPool(S.settings).filter(c => !HOMOPHONE[c] || c === "を");
    const [c] = weightedPick(pool, c => "kw:" + (kata ? hiraToKata(c) : c));
    const target = kata ? hiraToKata(c) : c, other = kata ? c : hiraToKata(c);
    return {
      sec: "kana", id: "kw:" + target, kind: "pad", cells: target.length, model: target,
      prompt: `<div class="muted">Write the <b>${kata ? "katakana" : "hiragana"}</b> for</div><div class="jp xxl">${other}</div>`,
      audio: c, autoplay: true, en: `Write it in ${kata ? "katakana" : "hiragana"}`,
      answerHtml: `<span class="jp model">${target}</span>`, answerAudio: c,
    };
  },
  /* ---- vocab ---- */
  vocabFlash(o) {
    const [v] = weightedPick(vocabPool());
    const rev = o.dir === "ej";
    return {
      sec: "vocab", id: v.id, kind: "flash",
      front: rev ? `<div class="en-big">${esc(v.en)}</div>` : `<div class="jp xl">${jp(v.jp)}</div>`,
      back: rev ? `<div class="jp xl">${jp(v.jp)}</div>` : `<div class="en-big">${esc(v.en)}</div>`,
      audio: v.jp, autoplay: !rev && S.settings.autoplay, lesson: v.lesson,
    };
  },
  vocabMeaning() {
    const pool = vocabPool(); const [v] = weightedPick(pool);
    return {
      sec: "vocab", id: v.id, kind: "mc",
      prompt: `<div class="jp xl">${jp(v.jp)}</div>`, audio: v.jp, en: "What does it mean?",
      options: mcFrom({ html: esc(v.en), ok: true }, similarItems(v, pool).map(x => ({ html: esc(x.en) }))),
      answerHtml: `<span class="jp">${jp(v.jp)}</span> = ${esc(v.en)}`, answerAudio: v.jp,
    };
  },
  vocabJapanese() {
    const pool = vocabPool(); const [v] = weightedPick(pool);
    const ds = similarItems(v, pool, 3, x => reading(x.jp));
    return {
      sec: "vocab", id: v.id + ":ej", kind: "mc",
      prompt: `<div class="en-big">${esc(v.en)}</div>`, en: null,
      options: mcFrom({ html: `<span class="jp">${jp(v.jp)}</span>`, ok: true }, ds.map(x => ({ html: `<span class="jp">${jp(x.jp)}</span>` }))),
      answerHtml: `<span class="jp">${jp(v.jp)}</span> = ${esc(v.en)}`, answerAudio: v.jp,
    };
  },
  /* ---- listening ---- */
  listenMeaning() {
    const pool = vocabPool(); const [v] = weightedPick(pool, v => v.id + ":hear");
    return {
      sec: "listen", id: v.id + ":hear", kind: "mc", hideJP: true,
      prompt: `<button class="listen-prompt" data-play>🔊 Tap to hear it again</button>`, audio: v.jp, autoplay: true, en: null,
      options: mcFrom({ html: esc(v.en), ok: true }, similarItems(v, pool).map(x => ({ html: esc(x.en) }))),
      answerHtml: `<span class="jp">${jp(v.jp)}</span> = ${esc(v.en)}`, answerAudio: v.jp,
    };
  },
  listenSpelling() { // hear a word, pick the exact kana spelling (long vowels, small っ, dakuten...)
    const pool = singleWords(); const [v] = weightedPick(pool, v => v.id + ":spell");
    const word = reading(v.jp);
    let ds = spellingVariants(word).filter(x => !VOCAB.some(y => reading(y.jp) === x));
    if (ds.length < 3) ds = ds.concat(shuffle(pool.filter(x => x !== v)).slice(0, 3 - ds.length).map(x => reading(x.jp)));
    return {
      sec: "listen", id: v.id + ":spell", kind: "mc",
      prompt: `<button class="listen-prompt" data-play>🔊 Tap to hear it again</button>`, audio: v.jp, autoplay: true, en: null,
      options: mcFrom({ html: `<span class="jp">${word}</span>`, ok: true }, shuffle(ds).slice(0, 3).map(x => ({ html: `<span class="jp">${x}</span>` }))),
      answerHtml: `<span class="jp">${jp(v.jp)}</span> = ${esc(v.en)}`, answerAudio: v.jp,
    };
  },
  listenSentence() {
    const s = getSentence(":hear"); const t = sentJP(s);
    const cand = uniq([...SENTS.filter(inLessons), ...Array.from({ length: 30 }, templateSentence)].filter(x => x.en !== s.en));
    const pool = shuffle(cand.filter(x => x.lesson === s.lesson)).slice(0, 3).concat(shuffle(cand.filter(x => Math.abs(x.lesson - s.lesson) === 1))).concat(shuffle(cand));
    return {
      sec: "listen", id: s.id + ":hear", kind: "mc",
      prompt: `<button class="listen-prompt" data-play>🔊 Tap to hear it again</button><button class="chip slow" data-slow>Slower</button>`, audio: t, autoplay: true, en: null,
      options: shuffle([{ html: esc(s.en), ok: true }, ...uniq(pool.map(x => x.en)).filter(e => e !== s.en).slice(0, 3).map(e => ({ html: esc(e) }))]),
      answerHtml: `<span class="jp">${jp(t)}</span><br>${esc(s.en)}`, answerAudio: t,
    };
  },
  listenBuild() { const c = GEN.buildEnglish(); return Object.assign(c, { sec: "listen", id: c.sid + ":lb", hideEnglish: true, autoplay: true, prompt: `<button class="listen-prompt" data-play>🔊 Listen, then build what you heard</button><button class="chip slow" data-slow>Slower</button>` }); },
  listenWrite() { // book-style きいて かきましょう
    const pool = singleWords().filter(v => reading(v.jp).length <= 6); const [v] = weightedPick(pool, v => v.id + ":write");
    const word = reading(v.jp);
    return {
      sec: "listen", id: v.id + ":write", kind: "pad", cells: [...word].length, model: word, noGhost: true,
      prompt: `<button class="listen-prompt" data-play>🔊 Listen and write it (${[...word].length} boxes)</button><button class="chip slow" data-slow>Slower</button>`,
      audio: v.jp, autoplay: true, en: v.en,
      answerHtml: `<span class="jp model">${word}</span><div>${esc(v.en)}</div>`, answerAudio: v.jp,
    };
  },
  /* ---- grammar ---- */
  particle() {
    let s, idxs = [], tries = 0;
    do { s = getSentence(":p"); idxs = s.tiles.map((t, i) => PARTICLES.includes(t) && !(s.noBlank || []).includes(i) ? i : -1).filter(i => i >= 0); } while (!idxs.length && ++tries < 20);
    const i = pick(idxs), ans = s.tiles[i];
    const html = s.tiles.map((t, j) => j === i ? `<span class="blank">（　）</span>` : jp(t)).join(" ");
    // も can replace は/が, so never offer them as "wrong" next to each other
    const neg = /(ない|ません)/.test(reading(s.tiles.join("")));
    const banned = ans === "も" ? ["は", "が"] : (neg && (ans === "は" || ans === "が")) ? ["も", ans === "は" ? "が" : "は"] : ["も"];
    const opts = uniq([ans, ...shuffle(["は", "が", "を", "に", "で", "と", "も", "の"].filter(p => p !== ans && !banned.includes(p)))]).slice(0, 4);
    return {
      sec: "grammar", id: s.id + ":p" + i, kind: "mc",
      prompt: `<div class="jp lg">${html}</div>`, en: s.en,
      options: shuffle(opts).map(p => ({ html: `<span class="jp">${p}</span>`, ok: p === ans })),
      answerHtml: `<span class="jp">${jp(sentJP(s))}</span><br>${esc(s.en)}`, answerAudio: sentJP(s), particleNote: ans,
    };
  },
  adjForm() {
    const pool = ADJ.filter(a => S.settings.lessons.includes(a[2])).concat(S.settings.lessons.includes(7) ? NA_ADJ.map(a => [...a, 7, "na"]) : []);
    const a = pick(pool); const stem = a[0].slice(0, -1), isNa = a[3] === "na", isIi = a[0] === "いい";
    const forms = isNa ? { neg: a[0] + "じゃないです", past: a[0] + "でした" }
      : isIi ? { neg: "よくないです", past: "よかったです" }
        : { neg: stem + "くないです", past: stem + "かったです" };
    const which = Math.random() < .65 ? "neg" : "past";
    const label = which === "neg" ? "is NOT" : "WAS";
    const wrong = isNa ? [a[0] + "くないです", a[0] + "かったです", a[0] + "ないです"]
      : [a[0] + "じゃないです", stem + "くです", (which === "neg" ? forms.past : forms.neg), a[0] + "でした", (isIi ? "いくないです" : stem + "ないです")];
    return {
      sec: "grammar", id: "adj:" + a[0] + ":" + which, kind: "mc",
      prompt: `<div class="jp xl">${jp(a[0])}です</div><div class="muted">Change it to “${label} ${esc(a[1])}”</div>`, en: null, audio: a[0] + "です",
      options: mcFrom({ html: `<span class="jp">${jp(forms[which])}</span>`, ok: true }, uniq(wrong).filter(w => w !== forms[which]).map(w => ({ html: `<span class="jp">${jp(w)}</span>` }))),
      answerHtml: `<span class="jp">${jp(forms[which])}</span> (${label} ${esc(a[1])})${isNa ? "<div class='muted'>きれい looks like an い-adjective but it isn't! It uses じゃないです.</div>" : isIi ? "<div class='muted'>いい is irregular: it changes to よ.</div>" : ""}`,
      answerAudio: forms[which],
    };
  },
  verbForm() {
    const pool = VERBS.filter(v => S.settings.lessons.includes(v[2]));
    const v = pick(pool); const stem = v[0].replace(/ます$/, "");
    const types = ["neg"]; if (v[3]) types.push("te", "te"); if (S.settings.past) types.push("past");
    const t = pick(types);
    const forms = { neg: stem + "ません", past: stem + "ました", te: v[3] ? v[3] + " ください" : "" };
    const labels = { neg: "negative (don't ~)", past: "past (did ~)", te: "please ~ (て ください)" };
    const wrong = { neg: [stem + "ないです", stem + "ますない", stem + "ませ", stem + "ましょう"], past: [stem + "ませんでした", stem + "ますた", stem + "ません"], te: teWrong(v) };
    return {
      sec: "grammar", id: "verb:" + v[0] + ":" + t, kind: "mc",
      prompt: `<div class="jp xl">${jp(v[0])}</div><div class="muted">${esc(v[1])} → make it <b>${labels[t]}</b></div>`, en: null, audio: v[0],
      options: mcFrom({ html: `<span class="jp">${jp(forms[t])}</span>`, ok: true }, uniq(wrong[t]).filter(w => w && w !== forms[t]).map(w => ({ html: `<span class="jp">${jp(w)}</span>` }))),
      answerHtml: `<span class="jp">${jp(forms[t])}</span>`, answerAudio: forms[t],
    };
  },
  /* ---- sentences ---- */
  buildEnglish() {
    const s = getSentence(":b");
    return {
      sec: "sentence", id: s.id + ":b", sid: s.id, kind: "tiles", sent: s,
      prompt: `<div class="en-big">${esc(s.en)}</div>`, audio: sentJP(s), autoplay: false, en: null,
      answerHtml: `<span class="jp">${jp(sentJP(s))}</span><br>${esc(s.en)}`, answerAudio: sentJP(s),
    };
  },
  /* ---- conversation ---- */
  qaPick(o) {
    const pool = QA.filter(inLessons); const [q] = weightedPick(pool, q => q.id + (o.listen ? ":l" : ""));
    const others0 = QA.filter(x => x.cat !== q.cat && x.a !== q.a);
    const near = shuffle(others0.filter(x => x.lesson === q.lesson)), others = near.slice(0, 3).concat(shuffle(others0.filter(x => !near.slice(0, 3).includes(x) && Math.abs(x.lesson - q.lesson) <= 1))).concat(shuffle(others0)).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
    return {
      sec: "convo", id: q.id + (o.listen ? ":l" : ""), kind: "mc", hideJP: !!o.listen,
      prompt: o.listen ? `<button class="listen-prompt" data-play>🔊 Someone says this to you. Tap to hear again.</button><button class="chip slow" data-slow>Slower</button>` : `<div class="jp xl">${jp(q.q)}</div>`,
      promptJP: q.q, audio: q.q, autoplay: !!o.listen || S.settings.autoplay, en: q.qe,
      options: mcFrom({ html: `<span class="jp">${jp(q.a)}</span>`, ok: true, en: q.ae }, others.map(x => ({ html: `<span class="jp">${jp(x.a)}</span>`, en: x.ae }))),
      answerHtml: `<span class="jp">${jp(q.q)}</span> → <span class="jp">${jp(q.a)}</span><br><span class="muted">${esc(q.qe)} → ${esc(q.ae)}</span>`, answerAudio: q.a,
    };
  },
  /* ---- kanji ---- */
  kanjiReading() {
    const items = kanjiItems(); const [k] = weightedPick(items);
    return {
      sec: "kanji", id: k.id, kind: "mc",
      prompt: `<div class="jp xxl">${plain(k.jp)}</div>`, en: "How do you read it?",
      options: mcFrom({ html: `<span class="jp">${reading(k.jp)}</span>`, ok: true }, similarItems(k, items.concat(VOCAB.filter(x => ["food", "drink", "verb", "homeAdj"].includes(groupOf(x)))), 3, x => reading(x.jp)).map(x => ({ html: `<span class="jp">${reading(x.jp)}</span>` }))),
      answerHtml: `<span class="jp xl">${jp(k.jp, true)}</span> = ${esc(k.en)}`, answerAudio: k.jp,
    };
  },
  kanjiMeaning() {
    const items = kanjiItems(); const [k] = weightedPick(items, k => k.id + ":m");
    return {
      sec: "kanji", id: k.id + ":m", kind: "mc",
      prompt: `<div class="jp xxl">${plain(k.jp)}</div>`, en: null,
      options: mcFrom({ html: esc(k.en), ok: true }, similarItems(k, items.concat(VOCAB.filter(x => ["food", "drink", "verb", "homeAdj"].includes(groupOf(x))))).map(x => ({ html: esc(x.en) }))),
      answerHtml: `<span class="jp xl">${jp(k.jp, true)}</span> = ${esc(k.en)}`, answerAudio: k.jp,
    };
  },
  kanjiWrite() {
    const items = kanjiItems().filter(k => k.single); const [k] = weightedPick(items, k => k.id + ":w");
    const ch = plain(k.jp).match(/[一-鿿]/)[0];
    return {
      sec: "kanji", id: k.id + ":w", kind: "pad", cells: 1, model: ch,
      prompt: `<div class="muted">Write the kanji for</div><div class="jp xl">${reading(k.jp)}</div><div>${esc(k.en)}</div>`, audio: k.jp, en: null,
      answerHtml: `<span class="jp model">${ch}</span>`, answerAudio: k.jp,
    };
  },
};
function kanjiItems() {
  return VOCAB.filter(v => /\{/.test(v.jp)).map(v => ({ ...v, single: true }));
}
function teWrong(v) {
  if (!v[3]) return [];
  const st = v[0].replace(/ます$/, "");
  return [st + "て ください", st + "って ください", st + "んで ください", st + "いて ください", st + "して ください"].filter(x => x !== v[3] + " ください");
}
const DAK = { か: "が", き: "ぎ", く: "ぐ", け: "げ", こ: "ご", さ: "ざ", し: "じ", す: "ず", せ: "ぜ", そ: "ぞ", た: "だ", て: "で", と: "ど", は: "ば", ひ: "び", ふ: "ぶ", へ: "べ", ほ: "ぼ" };
const UNDAK = Object.fromEntries(Object.entries(DAK).map(([a, b]) => [b, a]));
function vowelOf(c) {
  const h = kataToHira(c); const rows = { a: "あかさたなはまやらわがざだばぱぁゃ", i: "いきしちにひみりぎじぢびぴぃ", u: "うくすつぬふむゆるぐずづぶぷぅゅ", e: "えけせてねへめれげぜでべぺぇ", o: "おこそとのほもよろをごぞどぼぽぉょ" };
  for (const k in rows) if (rows[k].includes(h)) return k; return "";
}
function spellingVariants(w) {
  const out = new Set(), ch = [...w];
  const kata = /[゠-ヿ]/.test(w);
  ch.forEach((c, i) => {
    const h = kataToHira(c), conv = x => kata ? hiraToKata(x) : x;
    const rep = x => { const a = ch.slice(); a[i] = x; out.add(a.join("")); };
    if (DAK[h]) rep(conv(DAK[h])); if (UNDAK[h]) rep(conv(UNDAK[h]));
    if (h === "ぱ" || h === "ぴ" || h === "ぷ" || h === "ぺ" || h === "ぽ") rep(conv(String.fromCharCode(h.charCodeAt(0) - 1)));
    if (c === "ー" || c === "っ" || c === "ッ") { const a = ch.slice(); a.splice(i, 1); out.add(a.join("")); }
    if ("ゃゅょャュョ".includes(c)) rep(String.fromCharCode(c.charCodeAt(0) + 1));
    if (h === "う" && i > 0 && /[おこそとのほもよろごぞどぼぽょ]/.test(kataToHira(ch[i - 1]))) { const a = ch.slice(); a.splice(i, 1); out.add(a.join("")); }
  });
  const LOOK = { "ソ": "ン", "ン": "ソ", "シ": "ツ", "ツ": "シ", "ル": "レ", "レ": "ル", "ス": "ヌ", "ヌ": "ス", "テ": "ラ", "ラ": "テ", "ク": "ケ", "ケ": "ク", "ワ": "ウ", "ウ": "ワ", "ド": "ト", "ベ": "ヘ", "ぬ": "め", "め": "ぬ", "ね": "れ", "れ": "ね", "る": "ろ", "ろ": "る", "は": "ほ", "ほ": "は", "わ": "れ", "さ": "き", "き": "さ" };
  ch.forEach((c, i) => {
    const rep = x => { const a = ch.slice(); a[i] = x; out.add(a.join("")); };
    if (LOOK[c]) rep(LOOK[c]);
    if (c === "っ") rep("つ"); if (c === "ッ") rep("ツ");                                  // ざっし → ざつし
    const h = kataToHira(c);
    if (h === "う" && i > 0 && /[おこそとのほもよろごぞどぼぽょ]/.test(kataToHira(ch[i - 1]))) { rep(kata ? "オ" : "お"); if (!kata) rep("ー"); } // とうきょう → とうきょお / ぎゅーにゅー
    if (h === "う" && !kata && i > 0 && vowelOf(ch[i - 1]) === "u") rep("ー");                                   // ぎゅうにゅう → ぎゅーにゅう
    if (h === "い" && i > 0 && /[えけせてねへめれげぜでべぺ]/.test(kataToHira(ch[i - 1]))) { rep(kata ? "エ" : "え"); }     // とけい → とけえ
    if (c === "ー" && i > 0) { const v = { a: "ア", i: "イ", u: "ウ", e: "エ", o: "オ" }[vowelOf(ch[i - 1])]; if (v) rep(kata ? v : kataToHira(v)); } // コーヒー → コオヒイ
  });
  if (kata && !w.includes("ー")) { let i = 1 + (Math.random() * (ch.length - 1) | 0); if ("ァィゥェォャュョッ".includes(ch[i])) i = Math.min(ch.length, i + 1); const a = ch.slice(); a.splice(i, 0, "ー"); out.add(a.join("")); }
  if (w.length > 2) { // small っ only makes sense before k/s/t/p sounds
    const spots = ch.map((c, i) => i > 0 && /[かきくけこさしすせそたちつてとぱぴぷぺぽ]/.test(kataToHira(c)) && !/[っッー]/.test(ch[i - 1]) ? i : -1).filter(i => i > 0);
    if (spots.length) { const i = pick(spots); const a = ch.slice(); a.splice(i, 0, kata ? "ッ" : "っ"); out.add(a.join("")); }
  }
  out.delete(w);
  return [...out].filter(x => !/^[ーっッ]/.test(x));
}


/* ============ v2: bigger banks + quiz-style drills ============ */
// merge extra vocab / QA
VOCAB_MORE.trim().split("\n").forEach(l => {
  const m = l.match(/^(.*)\|([^|]*)\|(\d+)$/);
  if (!VOCAB.some(v => v.jp === m[1])) VOCAB.push({ id: "v:" + m[1], jp: m[1], en: m[2], lesson: +m[3] });
});
QA_MORE.trim().split("\n").forEach((l, i) => {
  const [n, cat, q, a, qe, ae] = l.split("::");
  QA.push({ id: "q2:" + i, lesson: +n, cat, q, a, qe, ae });
});
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const PLURAL = e => /(eggs|apples|bananas|oranges|vegetables)$/.test(e);
const T_ORDER = [["コーヒー","coffee","coffees"],["ジュース","juice","juices"],["ラーメン","ramen","ramens"],["うどん","udon","udons"],["カレー","curry","curries"],["ピザ","pizza","pizzas"],
  ["ハンバーガー","hamburger","hamburgers"],["サンドイッチ","sandwich","sandwiches"],["りんご","apple","apples"],["バナナ","banana","bananas"],["みかん","mandarin orange","mandarin oranges"],
  ["こうちゃ","black tea","black teas"],["ビール","beer","beers"]];
const subj = p => p[2] ? "I" : p[1];
const s3 = (p, base, third) => p[2] ? base : third;   // English verb agreement

// Each template: [lesson, fn() -> {tiles, alts?, en, noBlank?}]
const TEMPLATES = JP.all("templates"); // built from the lesson files
function templateSentence() {
  const pool = TEMPLATES.filter(t => S.settings.lessons.includes(t[0]));
  const [lesson, fn] = pick(pool.length ? pool : TEMPLATES);
  const r = fn();
  return { id: "t:" + r.tiles.join(""), lesson, tiles: r.tiles, alts: [r.tiles].concat(r.alts || []), en: r.en, noBlank: r.noBlank || [], tpl: true };
}
// mix hand-written sentences (weighted to weak ones) with generated ones
function getSentence(tag) {
  const hand = SENTS.filter(inLessons);
  if (!hand.length || Math.random() < .6) return templateSentence();
  return weightedPick(hand, s => s.id + tag)[0];
}
function bankSize() {
  let combos = 0; // rough count of distinct generated sentences
  const n = a => a.length;
  combos = n(T_PEOPLE) * (n(T_NAT) + n(T_JOB) * 2 + n(T_LANG) * 3) + n(T_PEOPLE) * n(T_FOOD.concat(T_DRINK)) * 4 + n(T_PEOPLE) * (n(T_FOOD) + n(T_DRINK)) * n(T_FREQ)
    + n(T_ROOMS) * n(T_THING) * (n(T_COUNT) + 2) + n(T_SMALL) * n(T_BIG) * n(T_POS) + n(T_PEOPLE) * n(T_SHOP) * n(T_MEAL) + n(T_PEOPLE) * n(T_PLACES) + n(T_FAM) * (n(T_AGE) + n(T_PLACES));
  return combos;
}

/* ---- new generators ---- */
Object.assign(GEN, {
  // Yes/no answers: はい、〜です / いいえ、〜じゃないです (and できます / できません)
  yesNo() {
    const kind = pick(["noun", "noun", "can", "like"]);
    const yes = Math.random() < .5;
    if (kind === "noun") {
      const which = pick(["job", "nat", "lang"]);
      const set = which === "job" ? T_JOB : which === "nat" ? T_NAT : T_LANG.map(l => [l[0], l[1] + " (the language)"]);
      const [x, other] = shuffle(set);
      const who = which === "lang" ? ["これ", "this"] : pick([["Bさん", "B-san"], ["やまださん", "Yamada-san"], ["カーラさん", "Carla"]]);
      const q = `${who[0]}は ${x[0]}ですか`;
      const correct = yes ? `はい、${x[0]}です` : `いいえ、${x[0]}じゃないです`;
      const ctx = yes ? `(Yes, it's true.)` : `(No. Actually: ${other[1]}.)`;
      const opts = [`はい、${x[0]}です`, `はい、${x[0]}じゃないです`, `いいえ、${x[0]}です`, `いいえ、${x[0]}じゃないです`];
      return yesNoCard("yn:" + x[0], q, `Is ${who[1]} ${x[1]}?`, ctx, correct, opts);
    }
    if (kind === "can") {
      const l = pick(T_LANG), little = Math.random() < .4;
      const q = `${l[0]}が できますか`;
      const correct = yes ? (little ? "はい、すこし できます" : "はい、できます") : "いいえ、できません";
      const ctx = yes ? (little ? "(Yes, a little.)" : "(Yes.)") : "(No.)";
      const opts = little && yes ? ["はい、すこし できます", "はい、すこし できません", "いいえ、すこし できます", "いいえ、すこし できません"] : ["はい、できます", "はい、できません", "いいえ、できます", "いいえ、できません"];
      return yesNoCard("yn:can", q, `Can you speak ${l[1]}?`, ctx, correct, opts);
    }
    const f = pick(T_FOOD.concat(T_DRINK));
    const q = `${f[0]}が すきですか`;
    const correct = yes ? "はい、すきです" : "いいえ、あまり すきじゃないです";
    return yesNoCard("yn:like", q, `Do you like ${f[1]}?`, yes ? "(Yes.)" : "(No, not really.)", correct, ["はい、すきです", "はい、すきじゃないです", "いいえ、あまり すきじゃないです", "いいえ、すきです"]);
  },
  oddOne() {
    const rivals = CAT_RIVALS.filter(([a, b]) => S.settings.lessons.includes(CATEGORIES[a][1]) && S.settings.lessons.includes(CATEGORIES[b][1]));
    const [ai, bi] = shuffle(pick(rivals.length ? rivals : CAT_RIVALS));
    const A = CATEGORIES[ai], B = CATEGORIES[bi];
    const three = shuffle(A[2]).slice(0, 3), odd = pick(B[2].filter(w => !A[2].includes(w)));
    return {
      sec: "vocab", id: "odd:" + odd, kind: "mc",
      prompt: `<div class="en-big">Which is different?</div>`, en: null,
      options: shuffle([...three.map(w => ({ html: `<span class="jp">${jp(w)}</span>` })), { html: `<span class="jp">${jp(odd)}</span>`, ok: true }]),
      answerHtml: `<span class="jp">${jp(odd)}</span> is ${esc(B[0])}. The others are each ${esc(A[0])}.`, answerAudio: odd,
    };
  },
  familyPair() {
    const [p] = weightedPick(FAMILY_PAIRS, p => "fam:" + p[0]); const toOther = Math.random() < .6;
    const from = toOther ? p[0] : p[1], to = toOther ? p[1] : p[0];
    const ds = FAMILY_PAIRS.filter(x => x !== p).map(x => toOther ? x[1] : x[0]);
    return {
      sec: "vocab", id: "fam:" + p[0], kind: "mc",
      prompt: toOther ? `<div class="muted">わたしの (my) …</div><div class="jp xl">${from}</div><div class="muted">→ やまださんの (Yamada-san's) …?</div>`
        : `<div class="muted">やまださんの (Yamada-san's) …</div><div class="jp xl">${from}</div><div class="muted">→ わたしの (my) …?</div>`,
      en: p[2], audio: from,
      options: mcFrom({ html: `<span class="jp">${to}</span>`, ok: true }, ds.map(x => ({ html: `<span class="jp">${x}</span>` }))),
      answerHtml: `my ${esc(p[2])}: <span class="jp">${p[0]}</span> · someone else's ${esc(p[2])}: <span class="jp">${p[1]}</span>`, answerAudio: to,
    };
  },
  freqVerb() { // いつも/よく/ときどき + ます, あまり/ぜんぜん + ません
    const p = pick(T_PEOPLE), isFood = Math.random() < .6, x = pick(isFood ? T_FOOD : T_DRINK), fr = pick(T_FREQ);
    const ans = (isFood ? "{食|た}べ" : "{飲|の}み") + (fr[2] ? "ます" : "ません");
    const ptc = fr[2] ? "を" : "は";
    const s = `${p[0]}は ${fr[0]} ${x[0]}${ptc}`;
    return {
      sec: "grammar", id: "freq:" + fr[0] + (isFood ? "f" : "d"), kind: "mc",
      prompt: `<div class="jp lg">${jp(s)} <span class="blank">（　　）</span>。</div>`, en: `${cap(subj(p))}: ${fr[1]} + ${x[1]}`,
      options: shuffle(["{食|た}べます", "{食|た}べません", "{飲|の}みます", "{飲|の}みません"]).map(o => ({ html: `<span class="jp">${jp(o)}</span>`, ok: o === ans })),
      answerHtml: `<span class="jp">${jp(s + " " + ans)}。</span><div class="tip">いつも・よく・ときどき take 〜ます. あまり・ぜんぜん take 〜ません. Food → {食|た}べます, drinks → {飲|の}みます.</div>`.replace(/\{([^|}]+)\|([^}]+)\}/g, (_, k, r) => `<ruby>${k}<rt>${r}</rt></ruby>`),
      answerAudio: s + " " + ans,
    };
  },
  picSpell(o) { // picture → spell it with kana tiles (like the quiz)
    const pool = VOCAB.filter(v => EMOJI[v.jp] && (o.kata === undefined || isKatakanaWord(v.jp) === o.kata));
    const [v] = weightedPick(pool, v => v.id + ":pic");
    const word = reading(v.jp), chars = [...word];
    const kata = /[゠-ヿ]/.test(word);
    let extra = chars.flatMap(c => confusables(c, kata)).filter(c => !chars.includes(c));
    const fill = shuffle([...(kata ? "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモラリルレロワン" : "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもらりるれろわん")]).filter(c => !chars.includes(c));
    extra = uniq(shuffle(extra).concat(fill)).slice(0, Math.max(3, Math.min(5, 9 - chars.length)));
    return {
      sec: "kana", id: v.id + ":pic", kind: "tiles", spell: true, sent: { tiles: chars, alts: [chars], en: v.en }, extra,
      prompt: `<div class="emoji">${EMOJI[v.jp]}</div><div class="muted">Spell it with the kana tiles</div>`, audio: v.jp, en: v.en,
      answerHtml: `<span class="jp xl">${word}</span>${word !== plain(v.jp) ? ` (${jp(v.jp)})` : ""} = ${esc(v.en)}`, answerAudio: v.jp,
    };
  },
  picPick() { // picture → choose the correct spelling (like the テレビ / ジュース quiz)
    const pool = VOCAB.filter(v => EMOJI[v.jp]); const [v] = weightedPick(pool, v => v.id + ":pp");
    const word = reading(v.jp);
    let ds = spellingVariants(word).filter(x => !VOCAB.some(y => reading(y.jp) === x));
    if (ds.length < 3) ds = ds.concat(shuffle(pool.filter(x => x !== v)).slice(0, 3 - ds.length).map(x => reading(x.jp)));
    return {
      sec: "kana", id: v.id + ":pp", kind: "mc",
      prompt: `<div class="emoji">${EMOJI[v.jp]}</div>`, audio: v.jp, en: v.en,
      options: mcFrom({ html: `<span class="jp">${word}</span>`, ok: true }, shuffle(ds).slice(0, 3).map(x => ({ html: `<span class="jp">${x}</span>` }))),
      answerHtml: `<span class="jp">${jp(v.jp)}</span> = ${esc(v.en)}`, answerAudio: v.jp,
    };
  },
  spellEnglish() { // English → correct spelling (like coffee / beer / milk quiz)
    const pool = singleWords(); const [v] = weightedPick(pool, v => v.id + ":se");
    const word = reading(v.jp);
    let ds = spellingVariants(word).filter(x => !VOCAB.some(y => reading(y.jp) === x));
    if (ds.length < 3) ds = ds.concat(shuffle(pool.filter(x => x !== v)).slice(0, 3 - ds.length).map(x => reading(x.jp)));
    return {
      sec: "kana", id: v.id + ":se", kind: "mc",
      prompt: `<div class="en-big">${esc(v.en)}</div><div class="muted">Pick the correct spelling</div>`, en: null,
      options: mcFrom({ html: `<span class="jp">${word}</span>`, ok: true }, shuffle(ds).slice(0, 3).map(x => ({ html: `<span class="jp">${x}</span>` }))),
      answerHtml: `<span class="jp">${jp(v.jp)}</span> = ${esc(v.en)}`, answerAudio: v.jp,
    };
  },
  dialogueOrder() {
    const pool = DIALOGUES.filter(d => S.settings.lessons.includes(d[0]));
    const d = pick(pool.length ? pool : DIALOGUES), i = DIALOGUES.indexOf(d);
    return {
      sec: "convo", id: "dlg:" + i, kind: "tiles", lines: true, sent: { tiles: d[1], alts: [d[1]], en: d[2] },
      prompt: `<div class="en-big">Put the conversation in order</div><div class="muted">${esc(d[2])}</div>`, en: null,
      audio: d[1].map(l => l.slice(3)).join("。"),
      answerHtml: d[1].map(l => `<div class="jp dl">${jp(l)}</div>`).join(""), answerAudio: d[1].map(l => l.slice(3)).join("。"),
    };
  },
  readingTF() {
    const pool = READINGS.filter(r => S.settings.lessons.includes(r[0]));
    const r = pick(pool.length ? pool : READINGS), ri = READINGS.indexOf(r), [st, truth] = pick(r[3]);
    return {
      sec: "convo", id: "rd:" + ri + ":" + st, kind: "mc",
      prompt: `<div class="passage jp">${jp(r[1])}</div><div class="en-big stmt">${esc(st)}</div>`, en: r[2], audio: r[1],
      options: [{ html: "○ True", ok: !!truth }, { html: "✗ False", ok: !truth }],
      answerHtml: `${truth ? "True" : "False"}: ${esc(st)}<div class="muted">${esc(r[2])}</div>`, answerAudio: null,
    };
  },
});
function yesNoCard(id, q, qe, ctx, correct, opts) {
  return {
    sec: "grammar", id, kind: "mc",
    prompt: `<div class="jp xl">${jp(q)}。</div><div class="ctx">${esc(ctx)}</div>`, en: qe, audio: q,
    options: shuffle(uniq(opts)).map(o => ({ html: `<span class="jp">${jp(o)}。</span>`, ok: o === correct })),
    answerHtml: `<span class="jp">${jp(q)}。</span> → <span class="jp">${jp(correct)}。</span><div class="tip">はい goes with the positive (です / できます). いいえ goes with the negative (じゃないです / できません).</div>`,
    answerAudio: correct,
  };
}


/* ============ v3: build-your-reply scenes + talk ============ */
const slotName = t => (t.match(/^@([a-z]+?)(\d?)$/) || [])[1];
const isSlot = t => /^@/.test(t);
const SCENE_DISTRACT = ["は", "が", "を", "に", "で", "と", "の", "も", "です", "ます", "じゃないです", "ません"];
let SC = null;   // active scene
function startScene(keys, style) {
  const scenes = SCENES.filter(s => keys.includes(s.key));
  let turns = [];
  scenes.forEach(sc => sc.turns.forEach((t, i) => turns.push({ sc, i, t })));
  if (keys.length > 1) turns = shuffle(turns).slice(0, 8);
  SC = { title: scenes.length === 1 ? scenes[0].jp + " · " + scenes[0].en : "Mixed conversation", keys, style, turns, i: 0, log: [], showEn: false, right: 0 };
  round = null; prepTurn(); renderScene(); sayA();
}
function startSceneTurns(turns, style, retry) {
  SC = { title: "Needs work · Build replies", keys: [turns[0].sc.key], style: style === "fill" ? "fill" : "tiles", turns, i: 0, log: [], showEn: false, right: 0, retry: !!retry };
  round = null; prepTurn(); renderScene(); sayA();
}
function prepTurn() {
  const T = SC.turns[SC.i], [a, ae, variants] = T.t;
  const [tokens, en] = pick(variants);
  let mode = SC.style === "mixed" ? pick(["tiles", "tiles", "fill"]) : SC.style;
  // a concrete random fill (used by fill mode, and as a model answer)
  const used = {};
  const fill = tokens.map(t => { if (!isSlot(t)) return t; const pool = SLOTS[slotName(t)].filter(x => !(used[slotName(t)] || []).includes(x[0])); const x = pick(pool.length ? pool : SLOTS[slotName(t)]); (used[slotName(t)] = used[slotName(t)] || []).push(x[0]); return x[0]; });
  const blankable = tokens.map((t, i) => !isSlot(t) && tokens.length > 1 && (PARTICLES.includes(t) || /^(です|ます|ません|すきです|きらいです|できます|あります|います|すんでいます|ください|ですから)/.test(t) || /(ます|ません)$/.test(reading(t))) ? i : -1).filter(i => i >= 0);
  if (mode === "fill" && !blankable.length) mode = "tiles";
  const lead = SC.i > 0 && Math.random() < .45 && !/^(いらっしゃい|はじめまして)/.test(a) ? "そうですか。" : "";
  const st = { a: lead + a, ae: (lead ? "I see. " : "") + ae, tokens, en, fill, mode, answered: false };
  if (mode === "tiles") {
    let bank = tokens.map(t => isSlot(t) ? null : { t }).filter(Boolean);
    const slotsSeen = {};
    tokens.filter(isSlot).forEach(t => { const n = slotName(t); slotsSeen[n] = (slotsSeen[n] || 0) + 1; });
    Object.entries(slotsSeen).forEach(([n, k]) => shuffle(SLOTS[n]).slice(0, Math.min(SLOTS[n].length, k + 2)).forEach(x => bank.push({ t: x[0], slot: n })));
    const fixed = new Set(tokens);
    shuffle(SCENE_DISTRACT.filter(d => !fixed.has(d))).slice(0, tokens.length > 2 ? 2 : 1).forEach(d => bank.push({ t: d, decoy: true }));
    st.bank = shuffle(bank.map((b, i) => ({ ...b, k: i }))); st.chosen = [];
  } else {
    const nb = Math.min(blankable.length, tokens.length >= 4 ? 2 : 1);
    st.blanks = shuffle(blankable).slice(0, nb).sort((x, y) => x - y);
    const answers = st.blanks.map(i => fill[i]);
    const decoys = shuffle(SCENE_DISTRACT.filter(d => !answers.includes(d))).slice(0, 3);
    st.bank = shuffle(answers.concat(decoys).map((t, k) => ({ t, k }))); st.filled = st.blanks.map(() => null);
  }
  SC.cur = st; furiReset();
}
function sayA() { if (SC && SC.cur) speak(SC.cur.a); }
function joinJP(tokens) { return sentJP({ tiles: tokens }); }
function joinMarked(tokens, bad) { // html with wrong pieces in red
  let out = "";
  tokens.forEach((t, i) => {
    const isP = PARTICLES.includes(t) || t === "か" || t === "ね" || /^(です|じゃないです)/.test(t);
    out += (i && !isP && !/[。、]$/.test(tokens[i - 1]) ? " " : "") + (bad.has(i) ? `<span class="wrongw">${jp(t)}</span>` : jp(t));
  });
  return out;
}
function englishFor(en, tokens, chosen) {
  const vals = {}, counts = {};
  tokens.forEach((t, i) => { if (!isSlot(t)) return; const n = slotName(t); counts[n] = (counts[n] || 0) + 1; const key = counts[n] > 1 ? n + counts[n] : n; const x = SLOTS[n].find(x => x[0] === chosen[i]); vals[key] = x ? x[1] : "___"; });
  return en.replace(/\{(\w+)\}/g, (_, k) => vals[k] || "___");
}
function renderScene() {
  const st = SC.cur, n = SC.turns.length;
  const bubble = (who, jpText, enText, extra = "") => `<div class="bub ${who}"><div class="who">${who === "a" ? "A" : "B (you)"}</div><div class="jp">${jp(jpText)}</div>${SC.showEn && enText ? `<div class="bub-en">${esc(enText)}</div>` : ""}${extra}</div>`;
  let work = "";
  if (!st.answered) {
    const cue = st.mode === "tiles" ? `<div class="muted small">Build your answer. Words in <span class="slotc">purple</span> are your choice. Any of them is correct.</div>` : `<div class="muted small">Fill in the blanks.</div>`;
    if (st.mode === "tiles") {
      work = `${cue}${SC.showEn ? `<div class="bub-en">Say something like: ${esc(st.en.replace(/\{\w+\}/g, "___"))}</div>` : ""}
      <div class="answer-line">${st.chosen.map((b, j) => `<button class="tile-w chosen ${b.slot ? "slot" : ""}" data-scun="${j}">${jp(b.t)}</button>`).join("") || `<span class="muted">Tap the tiles in order</span>`}</div>
      <div class="tiles">${st.bank.map((b, j) => `<button class="tile-w ${b.slot ? "slot" : ""}" data-scpick="${j}">${jp(b.t)}</button>`).join("")}</div>
      <div class="row big-row"><button class="btn" data-schint>Hint</button><button class="btn primary" data-sccheck ${st.chosen.length < st.tokens.length ? "disabled" : ""}>Check</button></div>`;
    } else {
      let bi = 0;
      const line = st.fill.map((t, i) => st.blanks.includes(i) ? `<button class="blank-slot ${st.filled[bi] !== null ? "full" : ""}" data-scclear="${bi}">${st.filled[bi++] !== null ? jp(st.bank[st.filled[bi - 1]].t) : "　　"}</button>` : `<span class="jp">${jp(t)}</span>`).join(" ");
      work = `${cue}${SC.showEn ? `<div class="bub-en">${esc(englishFor(st.en, st.tokens, st.fill))}</div>` : ""}
      <div class="fill-line jp">${line}</div>
      <div class="tiles">${st.bank.map((b, j) => `<button class="tile-w" data-scfill="${j}" ${st.filled.includes(j) ? "disabled" : ""}>${jp(b.t)}</button>`).join("")}</div>
      <div class="row big-row"><button class="btn primary" data-sccheck ${st.filled.includes(null) ? "disabled" : ""}>Check</button></div>`;
    }
  } else {
    work = `<div class="feedback ${st.ok ? "ok" : "bad"}"><div class="fb-title">${st.ok ? "✓ いいですね！" : "✗ Not quite. The red part is what's wrong."}</div>
      <div class="row"><button class="chip" data-scsay>🔊 ${st.ok ? "Hear your answer" : "Hear the correct answer"}</button><button class="btn primary" data-scnext>${SC.i + 1 < n ? "Next →" : "Finish"}</button></div></div>`;
  }
  app().innerHTML = `<div class="round">
    <div class="round-head"><button class="chip" data-scquit>✕ Quit</button><div class="prog"><div style="width:${100 * SC.i / n}%"></div></div><span class="count">${SC.i + 1}/${n}</span></div>
    <div class="round-title">${esc(SC.title)}</div>
    <div class="chat">${SC.log.map(l => bubble("a", l.a, l.ae) + bBubble(l)).join("")}
      ${bubble("a", st.a, st.ae, `<div class="bub-tools"><button class="chip" data-scsaya>🔊</button></div>`)}
      ${st.answered ? bBubble({ b: st.final, be: st.finalEn, ok: st.ok, attempt: st.attempt }) : ""}</div>
    <div class="row"><button class="chip ${SC.showEn ? "on" : ""}" data-scen>${SC.showEn ? "Hide English" : "Show English"}</button>${furiBtn(hasKanji([st, SC.log]))}</div>
    <div class="card work">${work}</div></div>`;
  const chat = $(".chat"); if (chat) chat.scrollTop = chat.scrollHeight;
}
function bBubble(l) {
  if (l.ok) return `<div class="bub b"><div class="who">B (you)</div><div class="jp">${jp(l.b)}</div>${SC.showEn && l.be ? `<div class="bub-en">${esc(l.be)}</div>` : ""}</div>`;
  return `<div class="bub b wrongb"><div class="who">B (you)</div><div class="jp">${l.attempt}</div><div class="corr"><span class="lbl">Correct</span> <span class="jp">${jp(l.b)}</span>${SC.showEn && l.be ? `<div class="bub-en">${esc(l.be)}</div>` : ""}</div></div>`;
}
function checkScene() {
  const st = SC.cur; let ok, final, chosenTokens;
  if (st.mode === "tiles") {
    chosenTokens = st.chosen.map(b => b.t);
    ok = chosenTokens.length === st.tokens.length && st.tokens.every((t, i) => isSlot(t) ? SLOTS[slotName(t)].some(x => x[0] === chosenTokens[i]) : t === chosenTokens[i]);
    // model answer keeps the words you chose where they fit
    const model = st.tokens.map((t, i) => isSlot(t) ? (SLOTS[slotName(t)].some(x => x[0] === chosenTokens[i]) ? chosenTokens[i] : st.fill[i]) : t);
    st.model = joinJP(model); st.modelEn = englishFor(st.en, st.tokens, model);
    const bad = new Set(st.tokens.map((t, i) => (isSlot(t) ? SLOTS[slotName(t)].some(x => x[0] === chosenTokens[i]) : t === chosenTokens[i]) ? -1 : i).filter(i => i >= 0));
    final = ok ? joinJP(chosenTokens) : st.model; st.finalEn = ok ? englishFor(st.en, st.tokens, chosenTokens) : st.modelEn;
    st.attempt = joinMarked(chosenTokens, bad);
  } else {
    ok = st.blanks.every((i, k) => st.bank[st.filled[k]].t === st.fill[i]);
    st.model = joinJP(st.fill); st.modelEn = englishFor(st.en, st.tokens, st.fill);
    final = st.model; st.finalEn = st.modelEn;
    const tries = st.fill.slice(), bad = new Set(); st.blanks.forEach((i, k) => { tries[i] = st.bank[st.filled[k]].t; if (tries[i] !== st.fill[i]) bad.add(i); });
    st.attempt = joinMarked(tries, bad);
  }
  st.ok = ok; st.final = final; st.answered = true;
  if (ok) SC.right++;
  const scid = "sc:" + SC.turns[SC.i].sc.key + ":" + SC.turns[SC.i].i;
  record(scid, "build", ok);
  if (!ok) noteMistake(scid, "build", { kind: "scene", key: SC.turns[SC.i].sc.key, i: SC.turns[SC.i].i, style: st.mode, prompt: `<div class="jp">A：${jp(st.a)}</div>`, answerHtml: `<span class="jp">${jp(st.model)}</span><div class="muted small">${esc(st.modelEn)}</div>`, audio: st.model }, `<span class="jp">${st.attempt}</span>`);
  renderScene(); speak(final);
}
function finishScene() {
  const n = SC.turns.length;
  app().innerHTML = `<div class="round"><div class="card summary"><div class="big-score">${SC.right}/${n}</div><div>${SC.right === n ? "すごい！ Perfect conversation!" : "いいですね！ Here's your whole conversation:"}</div>
   <div class="chat full">${SC.log.map(l => `<div class="bub a"><div class="who">A</div><div class="jp">${jp(l.a)}</div><div class="bub-en">${esc(l.ae)}</div></div><div class="bub b ${l.ok ? "" : "wrongb"}"><div class="who">B (you)</div><div class="jp">${l.ok ? jp(l.b) : l.attempt}</div>${l.ok ? "" : `<div class="corr"><span class="lbl">Correct</span> <span class="jp">${jp(l.b)}</span></div>`}<div class="bub-en">${esc(l.be)}</div></div>`).join("")}</div>
   <div class="row big-row"><button class="btn" data-scquit>Back</button><button class="btn" data-scplay>🔊 Play it all</button><button class="btn primary" data-scagain>Again </button></div></div></div>`;
}
function sceneClick(d) {
  if (!SC) return false;
  const st = SC.cur;
  if (d.scquit !== undefined) { const wasRetry = SC.retry; SC = null; if (wasRetry) view = "progress"; render(); return true; }
  if (d.scagain !== undefined) { if (SC.retry) { SC = null; view = "progress"; render(); return true; } startScene(SC.keys, SC.style); return true; }
  if (d.scplay !== undefined) { speak(SC.log.map(l => l.a + "。" + l.b).join("。")); return true; }
  if (d.scsaya !== undefined) { sayA(); return true; }
  if (d.scsay !== undefined) { speak(st.final); return true; }
  if (d.scen !== undefined) { SC.showEn = !SC.showEn; renderScene(); return true; }
  if (d.scpick !== undefined) { st.chosen.push(st.bank.splice(+d.scpick, 1)[0]); renderScene(); return true; }
  if (d.scun !== undefined) { st.bank.push(st.chosen.splice(+d.scun, 1)[0]); renderScene(); return true; }
  if (d.scfill !== undefined) { const k = st.filled.indexOf(null); if (k >= 0) st.filled[k] = +d.scfill; renderScene(); return true; }
  if (d.scclear !== undefined) { st.filled[+d.scclear] = null; renderScene(); return true; }
  if (d.schint !== undefined) {
    // put the next correct tile in place (for a slot, any of its words)
    let k = 0; while (k < st.chosen.length && (isSlot(st.tokens[k]) ? st.chosen[k].slot === slotName(st.tokens[k]) : st.chosen[k].t === st.tokens[k])) k++;
    st.bank.push(...st.chosen.splice(k));
    const want = st.tokens[k]; const j = st.bank.findIndex(b => isSlot(want) ? b.slot === slotName(want) : b.t === want);
    if (j >= 0) st.chosen.push(st.bank.splice(j, 1)[0]); renderScene(); return true;
  }
  if (d.sccheck !== undefined) { checkScene(); return true; }
  if (d.scnext !== undefined && st.answered) {
    SC.log.push({ a: st.a, ae: st.ae, b: st.final, be: st.finalEn, ok: st.ok, attempt: st.attempt });
    SC.i++; if (SC.i >= SC.turns.length) { finishScene(); return true; }
    prepTurn(); renderScene(); sayA(); return true;
  }
  return false;
}
function buildBlock() {
  const style = S.settings.buildStyle || "mixed";
  return `<section class="card"><div class="muted">Person A asks. You build Person B's answer, with your own words.</div><div class="lesson-chips" style="margin-top:8px">
   ${[["tiles", "Word blocks"], ["fill", "Fill the blanks"], ["mixed", "Mix of both"]].map(([k, t]) => `<button class="chip ${style === k ? "on" : ""}" data-bstyle="${k}">${t}</button>`).join("")}</div>
   <p class="muted small" style="margin:0">In word blocks, the <span class="slotc">purple</span> tiles are your choice: pick the one that's true for you.</p></section>
  <section class="modes">${SCENES.map(s => `<button class="mode" data-scene="${s.key}"><b class="jp">${jp(s.jp)}</b><span>${esc(s.en)} · L${s.lesson} · ${s.turns.length} exchanges</span></button>`).join("")}
   <button class="mode" data-scene="mix"><b>Mixed conversation</b><span>8 questions from all topics you have turned on</span></button></section>`;
}

/* ---- Talk: spoken conversation ---- */
let TK = null, sampleFn = undefined, dictation = undefined;
async function capInit() {
  if (!round && !SC && !TK && !LC && !KG && !(RD && RD.p) && !ES) render(); return; // no Claude features in this version
  try { if (window.claude && window.claude.use) { sampleFn = await window.claude.use("sample"); dictation = await window.claude.use("dictation"); } } catch (e) { }
  if (!round && !SC && !TK && !LC && !KG && !(RD && RD.p) && !ES) render();
}
const TALK_TOPICS = SCENES.map(s => [s.key, s.jp, s.en, s.lesson]).concat([["any", "なんでも", "Anything from lessons " + JP.range(), JP.max()]]);
function talkPrompt(topic) {
  return `You are "Person A" in a speaking-practice app for a beginner learning Japanese at university (textbook: Marugoto Starter A1, lessons 1-8: greetings, classroom language, self-introduction, family, food and drink, eating out, homes and rooms, things in a room and visiting a home). He lives in Kyoto, Vancouver.
Topic for this conversation: ${topic[2]} (${topic[1]}).
STRICT RULES for every Japanese line you write:
- Use ONLY hiragana and katakana, with a space between words like a beginner textbook (example: "たべものは なにが すきですか。").
- The ONLY kanji you may ever use are 魚 肉 卵 水 食 飲 大 小 新 古 (as in 食べます, 飲みます, 大きい, 小さい, 新しい, 古い). Never write any other kanji.
- Never use romaji.
- Use only beginner grammar: です / じゃないです / ですか, 〜ます / 〜ません, すき / きらい, あります / います, すんでいます, できます, い-adjectives with 〜くないです and 〜かったです, particles は が を に で と も の か ね, and simple question words (なに, どこ, だれ, いくつ, なんにん, どんな, どうですか, どうしてですか).
- Keep each line short (under 15 words) and ask ONE question at a time, staying on the topic.
The learner's reply may come from voice dictation, so it may contain kanji or small recognition errors. Judge his meaning and grammar, not the spelling or the kanji.
Reply with ONLY a JSON object, no other text:
{"ok": true or false (was his reply understandable and correct for this level?),
 "feedback": "one short, encouraging English sentence: praise, or the single most useful fix",
 "better": "a corrected, natural version of his reply in kana (empty string if it was already good)",
 "next": "your next line as Person A: a short reaction (like そうですか。 or いいですね。) then ONE new question",
 "next_en": "English translation of next",
 "done": false}
After about 6 of his replies, make "next" a friendly closing (for example "そうですか。ありがとうございました。じゃあ また。") and set "done": true.`;
}
async function askClaude(extra) {
  const t = TK.topic;
  const transcript = TK.log.map(l => (l.who === "a" ? "A: " : "B: ") + l.text).join("\n");
  const input = talkPrompt(t) + "\n\nConversation so far:\n" + (transcript || "(none yet)") + "\n\n" + extra;
  const res = await sampleFn(input, { modelTier: "quick", cache: false });
  const m = (res.text || "").match(/\{[\s\S]*\}/); if (!m) throw new Error("no json");
  return JSON.parse(m[0]);
}
function startTalk(key) {
  const topic = TALK_TOPICS.find(t => t[0] === key);
  TK = { topic, log: [], busy: false, ai: false, input: "", turn: 0, showEn: false };
  startScripted();
}
function startTalkTurns(turns, topicKey) { // retry from Needs work
  TK = { topic: TALK_TOPICS.find(t => t[0] === topicKey) || TALK_TOPICS[TALK_TOPICS.length - 1], log: [], busy: false, ai: false, input: "", turn: 0, showEn: false, retry: true };
  TK.script = turns; const t = turns[0]; TK.log.push({ who: "a", text: t[0], en: t[1] }); renderTalk(); speak(t[0]);
}
function startScripted() {
  if (TK.script && TK.retry) return;
  const sc = TK.topic[0] === "any" ? null : SCENES.find(s => s.key === TK.topic[0]);
  TK.script = shuffle((sc ? [sc] : SCENES).flatMap(s => s.turns)).slice(0, sc ? sc.turns.length : 6);
  TK.turn = 0; TK.busy = false;
  const t = TK.script[0]; TK.log.push({ who: "a", text: t[0], en: t[1] }); renderTalk(); speak(t[0]);
}
async function sendTalk() {
  const box = $("#talkInput"); const text = (box ? box.value : "").trim(); if (!text || TK.busy) return;
  TK.log.push({ who: "b", text }); TK.input = ""; TK.busy = true; renderTalk();
  if (TK.ai) {
    try {
      const r = await askClaude(`The learner just replied: "${text}"\nEvaluate it and continue.`);
      const last = TK.log[TK.log.length - 1]; last.ok = r.ok; last.feedback = r.feedback; last.better = r.better;
      record("talk:" + TK.topic[0], "talk", !!r.ok);
      TK.log.push({ who: "a", text: r.next, en: r.next_en }); TK.done = !!r.done; TK.busy = false; renderTalk(); speak(r.next);
    } catch (e) { TK.busy = false; TK.error = e && e.code === "rate_limited" ? "Claude is busy. Wait a moment and send again." : "Couldn't reach Claude. Try sending again."; TK.log.pop(); TK.input = text; renderTalk(); }
  } else {
    const t = TK.script[TK.turn]; const last = TK.log[TK.log.length - 1];
    last.models = t[2].map(v => ({ jp: joinJP(v[0].map(x => isSlot(x) ? "（" + SLOTS[slotName(x)].slice(0, 3).map(y => y[0]).join(" / ") + "）" : x)), en: v[1].replace(/\{\w+\}/g, "___") }));
    last.selfGrade = true; TK.busy = false; renderTalk();
  }
}
function nextScripted(ok) {
  const last = TK.log[TK.log.length - 1]; last.selfGrade = false; last.ok = ok;
  const t0 = TK.script[TK.turn], tid = "talk:" + reading(t0[0]);
  record(tid, "talk", ok);
  if (!ok) noteMistake(tid, "talk", { kind: "talk", turn: t0, topic: TK.topic[0], prompt: `<div class="jp">A：${jp(t0[0])}</div>`, answerHtml: (last.models || []).map(m => `<div class="jp">${jp(m.jp)}</div><div class="muted small">${esc(m.en)}</div>`).join(""), audio: t0[0] }, `<span class="jp">${jp(last.text)}</span>`);
  TK.turn++;
  if (TK.turn >= TK.script.length) { TK.done = true; TK.log.push({ who: "a", text: "ありがとうございました。じゃあ また。", en: "Thank you. See you." }); renderTalk(); speak("ありがとうございました。じゃあ また。"); return; }
  const t = TK.script[TK.turn]; const a = (Math.random() < .5 ? "そうですか。" : "") + t[0];
  furiReset(); TK.log.push({ who: "a", text: a, en: t[1] }); renderTalk(); speak(a);
}
function renderTalk() {
  const L = TK.log;
  const bubbles = L.map((l, i) => l.who === "a"
    ? `<div class="bub a"><div class="who">A</div>${l.shown ? `<div class="jp">${jp(l.text)}</div>` : `<div class="muted small hidden-line">🔊 Listen first. Text is hidden.</div>`}${TK.showEn && l.en ? `<div class="bub-en">${esc(l.en)}</div>` : ""}<div class="bub-tools"><button class="chip" data-tksay="${i}">🔊 Play audio</button><button class="chip ${l.shown ? "on" : ""}" data-tkshow="${i}">${l.shown ? "Hide text" : "Show text"}</button></div></div>`
    : `<div class="bub b"><div class="who">B (you)</div><div class="jp">${jp(l.text)}</div>
       ${l.feedback ? `<div class="tfb ${l.ok ? "ok" : "bad"}">${l.ok ? "✓" : "✗"} ${esc(l.feedback)}</div>` : ""}
       ${l.better ? `<div class="tfb"><span class="muted small">Better:</span> <span class="jp">${esc(l.better)}</span> <button class="chip" data-tksaytext="${esc(l.better)}">🔊</button></div>` : ""}
       ${l.models ? `<div class="tfb"><span class="muted small">A good answer looks like:</span>${l.models.map(m => `<div class="jp">${jp(m.jp)}</div><div class="muted small">${esc(m.en)}</div>`).join("")}</div>` : ""}
       ${l.selfGrade ? `<div class="row"><button class="btn bad" data-tkgrade="0">✗ Mine was off</button><button class="btn good" data-tkgrade="1">✓ Mine matched</button></div>` : ""}</div>`).join("");
  const canType = !TK.done && !L.some(l => l.selfGrade);
  if (TK.retry && TK.turn >= TK.script.length) TK.done = true;
  app().innerHTML = `<div class="round">
   <div class="round-head"><button class="chip" data-tkquit>✕ End</button><div class="round-title" style="margin:0">${jp(TK.topic[1])} · ${esc(TK.topic[2])}</div></div>
   ${TK.note ? `<p class="warn small">${esc(TK.note)}</p>` : ""}
   <div class="row"><button class="chip ${TK.showEn ? "on" : ""}" data-tken>${TK.showEn ? "Hide English" : "Show English"}</button>${furiBtn(hasKanji(TK.log))}</div>
   <div class="chat talk">${bubbles}${TK.busy ? `<div class="bub a typing">…</div>` : ""}</div>
   ${canType ? `<div class="card talkbox">
     <textarea id="talkInput" lang="ja" rows="2" placeholder="Answer here: tap 🎤 on your Japanese keyboard and speak, or type in kana">${esc(TK.input || "")}</textarea>
     ${TK.error ? `<div class="warn small">${esc(TK.error)}</div>` : ""}
     <div class="row">${dictation ? `<button class="btn" data-tkmic>🎤 <span id="micState">Speak</span></button>` : ""}<button class="btn primary" data-tksend ${TK.busy ? "disabled" : ""}>Send </button></div>
     ${dictation ? "" : `<p class="muted small">On iPad: add the Japanese keyboard once (Settings → General → Keyboard → Keyboards → Add New Keyboard → Japanese → Kana). Then tap the globe key to switch to it and tap 🎤 to talk.</p>`}
   </div>` : TK.done ? `<div class="row big-row"><button class="btn" data-tkquit>Back</button><button class="btn primary" data-tkagain>Talk again </button></div>` : ""}
  </div>`;
  const chat = $(".chat"); if (chat) chat.scrollTop = chat.scrollHeight;
  const box = $("#talkInput"); if (box) { box.addEventListener("input", () => { TK.input = box.value; }); }
}
async function micClick() {
  if (!dictation) return;
  const box = $("#talkInput"); const ms = $("#micState");
  try {
    if (TK.listening) { await dictation.stop(); return; }
    dictation.onFinal(({ text }) => { const b = $("#talkInput"); if (b) { b.value = (b.value + " " + text).trim(); TK.input = b.value; } });
    dictation.onState(({ state }) => { TK.listening = state === "listening"; const m = $("#micState"); if (m) m.textContent = TK.listening ? "Listening… tap to stop" : "Speak"; });
    dictation.start().catch(e => { if (e && e.code === "not_granted") { dictation = null; renderTalk(); } });
    if (ms) ms.textContent = "Listening…";
  } catch (e) { }
}
function talkClick(d) {
  if (d.tktopic) { startTalk(d.tktopic); return true; }
  if (!TK) return false;
  if (d.tkquit !== undefined) { const wasRetry = TK.retry; TK = null; if (wasRetry) { view = "progress"; return render(), true; } try { if (dictation && dictation.stop) dictation.stop(); } catch (e) { } render(); return true; }
  if (d.tkagain !== undefined) { startTalk(TK.topic[0]); return true; }
  if (d.tken !== undefined) { TK.showEn = !TK.showEn; renderTalk(); return true; }
  if (d.tksay !== undefined) { speak(TK.log[+d.tksay].text); return true; }
  if (d.tkshow !== undefined) { const l = TK.log[+d.tkshow]; l.shown = !l.shown; const y = $(".chat") && $(".chat").scrollTop; renderTalk(); if ($(".chat")) $(".chat").scrollTop = y; return true; }
  if (d.tksaytext !== undefined) { speak(d.tksaytext); return true; }
  if (d.tksend !== undefined) { sendTalk(); return true; }
  if (d.tkmic !== undefined) { micClick(); return true; }
  if (d.tkgrade !== undefined) { nextScripted(d.tkgrade === "1"); return true; }
  return false;
}
function talkBlock() {
  return `<section class="card">
   <p style="margin-top:0">Person A asks you questions out loud. The text is hidden, so tap <b>🔊 Play audio</b> to listen, and <b>Show text</b> only if you can't make it out. Answer by voice, then compare with a model answer.</p>
   <p class="muted small" style="margin-bottom:0">${dictation ? "Tap <b>🎤 Speak</b> to answer with your voice." : "To answer by voice on iPad, use 🎤 on the Japanese keyboard (Settings → General → Keyboard → Keyboards → Add New Keyboard → Japanese → Kana, then the globe key to switch)."}</p>
  </section>
  <section class="modes">${TALK_TOPICS.map(t => `<button class="mode" data-tktopic="${t[0]}"><b class="jp">${jp(t[1])}</b><span>${esc(t[2])}</span></button>`).join("")}</section>`;
}


/* ============ v4: listen to a whole conversation ============ */
let LC = null;
const LC_TOPICS = [[2, "きょうしつ", "Classroom (L1–2)"], [3, "じこしょうかい", "Introductions (L3)"], [4, "かぞく", "Family (L4)"], [5, "たべもの・のみもの", "Food & drink (L5)"],
  [6, "どこで たべますか", "Eating out (L6)"], [7, "いえ", "Homes (L7)"], [8, "へや・ともだちの いえ", "Rooms & visiting (L8)"]];
function allConvs() { return LISTEN_CONVS.map((c, i) => ({ ...c, id: "lc:" + i })).concat((S.lcGen || []).map((c, i) => ({ ...c, id: "lcg:" + i, gen: true }))); }
// two different voices for A and B when the device has them, otherwise a lower pitch for B
function voiceFor(spk) {
  const vs = jaVoices; const chosen = chosenVoice();
  if (spk === "A" || vs.length < 2) return { voice: chosen, pitch: spk === "A" ? 1.05 : 0.75 };
  const other = vs.find(v => v !== chosen && !/eloquence|grand|shelley|rocko|flo|reed|sandy/i.test(v.name)) || vs.find(v => v !== chosen);
  return { voice: other, pitch: 1 };
}
function speakLines(lines, rate) {
  const ss = window.speechSynthesis; if (!ss) return;
  try {
    if (ss.speaking || ss.pending) ss.cancel();
    if (!jaVoices.length) loadVoices();
    LC && (LC.utters = []);
    lines.forEach((l, i) => {
      const u = new SpeechSynthesisUtterance(reading(l[1]));
      const vp = voiceFor(l[0]); u.lang = "ja-JP"; if (vp.voice) { u.voice = vp.voice; u.lang = vp.voice.lang; } u.pitch = vp.pitch; u.rate = rate || S.settings.rate;
      u.onstart = () => { if (LC) { LC.playing = i; document.querySelectorAll(".tline").forEach((el, k) => el.classList.toggle("now", k === i)); } };
      u.onend = () => { if (LC && i === lines.length - 1) { LC.playing = -1; document.querySelectorAll(".tline").forEach(el => el.classList.remove("now")); } };
      LC && LC.utters.push(u); ss.speak(u);
    });
  } catch (e) { }
}
function startLC(lesson, conv) {
  furiReset();
  const pool = allConvs().filter(c => lesson === "any" ? S.settings.lessons.includes(c.lesson) || c.lesson === 2 : c.lesson === lesson);
  const c = conv || weightedPick(pool.length ? pool : allConvs(), c => c.id)[0];
  const qs = c.qs.map(q => ({ jp: q[0], en: q[1], opts: shuffle(q[2].map((o, k) => ({ en: o[0], jp: o[1], ok: k === 0 }))), pick: null }));
  LC = { c, lesson, qs, showT: false, showEn: false, plays: 0, playing: -1 };
  round = null; SC = null; TK = null; renderLC();
}
function renderLC() {
  const c = LC.c, hard = S.settings.lcLevel === "hard";
  const done = LC.qs.every(q => q.pick !== null), right = LC.qs.filter(q => q.pick !== null && q.opts[q.pick].ok).length;
  const transcript = `<div class="card transcript">${c.lines.map((l, i) => `<div class="tline ${LC.playing === i ? "now" : ""} ${l[0] === "A" ? "ta" : "tb"}"><b class="spk">${l[0]}</b><div class="rbody"><div class="jp rjp">${wordsJP(l[1])}</div>${LC.showEn || done ? `<div class="bub-en">${esc(l[2])}</div>` : ""}</div><button class="chip mini rplay" data-lcline="${i}">🔊</button></div>`).join("")}</div>`;
  app().innerHTML = `<div class="round">
   <div class="round-head"><button class="chip" data-lcquit>✕ Quit</button><div class="round-title" style="margin:0"><span class="jp">${esc(c.jp)}</span> · ${esc(c.en)} <span class="muted small">L${c.lesson}${c.gen ? " · new" : ""}</span></div></div>
   <div class="card qcard">
     <div class="row big-row"><button class="btn primary big-play" data-lcplay>${LC.plays ? "Play again" : "Play the conversation"}</button></div>
     <div class="row"><button class="chip slow" data-lcslow>Slower</button><button class="chip ${LC.showT ? "on" : ""}" data-lct>${LC.showT ? "Hide transcript" : "Show transcript"}</button><button class="chip ${LC.showEn ? "on" : ""}" data-lcen>${LC.showEn ? "Hide English" : "Show English"}</button>${furiBtn(hasKanji(LC.c))}
     <button class="chip ${hard ? "" : "on"}" data-lclevel="easy">Easy</button><button class="chip ${hard ? "on" : ""}" data-lclevel="hard">Hard</button></div>
     <div class="muted small">${hard ? "Hard: answer in Japanese." : "Easy: answer in English."} Two voices: A and B.</div>
   </div>
   ${LC.showT || done ? transcript : ""}
   <div class="lcqs">${LC.qs.map((q, qi) => `<div class="card lcq">
     <div class="jp lg">${qi + 1}. ${jp(q.jp)}</div>${LC.showEn ? `<div class="bub-en">${esc(q.en)}</div>` : ""}
     <div class="opts">${q.opts.map((o, oi) => `<button class="opt ${q.pick !== null ? (o.ok ? "right" : q.pick === oi ? "wrong" : "dim") : ""}" data-lcq="${qi}" data-lco="${oi}" ${q.pick !== null ? "disabled" : ""}>${hard ? `<span class="jp">${jp(o.jp)}</span>` : esc(o.en)}${q.pick !== null ? `<small class="opt-en">${hard ? esc(o.en) : `<span class="jp">${jp(o.jp)}</span>`}</small>` : ""}</button>`).join("")}</div></div>`).join("")}</div>
   ${done ? `<div class="card summary"><div class="big-score">${right}/${LC.qs.length}</div>
     <div class="row big-row"><button class="btn" data-lcquit>Back</button><button class="btn" data-lcnext>Next conversation →</button>${sampleFn ? `<button class="btn primary" data-lcnew="${LC.lesson}">New conversation</button>` : ""}</div></div>` : ""}
  </div>`;
}
async function newLC(lesson) {
  const topic = LC_TOPICS.find(t => t[0] === +lesson) || pick(LC_TOPICS.filter(t => S.settings.lessons.includes(t[0])).concat([LC_TOPICS[0]]));
  LC = { loading: true }; app().innerHTML = `<div class="round"><div class="card summary"><div class="big-score"></div><div>Claude is writing a new conversation about <b>${esc(topic[2])}</b>…</div></div></div>`;
  const prompt = `Write a short Japanese listening-practice conversation for a beginner (textbook Marugoto Starter A1, lessons 1-8). Topic: ${topic[2]} (${topic[1]}).
STRICT RULES for all Japanese text:
- Only hiragana and katakana, with spaces between words like a beginner textbook (e.g. "たべものは なにが すきですか。").
- The ONLY kanji allowed are 魚 肉 卵 水 食 飲 大 小 新 古. Never write any other kanji. No romaji.
- Beginner grammar only: です/じゃないです, ます/ません, すき/きらい, あります/います, すんでいます, できます, い-adjectives (〜くないです, 〜かったです), particles は が を に で と も の か ね, question words なに どこ だれ いくつ なんにん どんな どうですか どうしてですか.
- Two speakers, A and B. 6 to 9 short lines. Include concrete details (food, numbers, places, people, things) that the questions can test.
Then write 4 comprehension questions in simple Japanese (same rules), each with 4 answer options. The FIRST option must be the correct one; the other three must be plausible but clearly wrong according to the conversation.
Return ONLY JSON:
{"jp":"short title in kana","en":"short English title","lines":[["A","japanese","english"],...],"qs":[["question in japanese","question in english",[["correct answer in English","correct answer in japanese"],["wrong en","wrong jp"],["wrong en","wrong jp"],["wrong en","wrong jp"]]],...]}`;
  try {
    const res = await sampleFn(prompt, { modelTier: "default", cache: false });
    const m = (res.text || "").match(/\{[\s\S]*\}/); const c = JSON.parse(m[0]);
    if (!Array.isArray(c.lines) || !Array.isArray(c.qs) || c.qs.some(q => !Array.isArray(q[2]) || q[2].length < 2)) throw new Error("bad");
    c.lesson = topic[0];
    S.lcGen = (S.lcGen || []).concat([c]).slice(-40); save();   // keep it so it joins your bank
    startLC(topic[0], { ...c, id: "lcg:" + (S.lcGen.length - 1), gen: true });
    speakLines(LC.c.lines); LC.plays++;
  } catch (e) {
    LC = null; app().innerHTML = `<div class="round"><div class="card summary"><div>Couldn't get a new conversation from Claude right now${e && e.code === "rate_limited" ? " (too many requests, wait a minute)" : ""}.</div><div class="row big-row"><button class="btn primary" data-nav="listen">Back</button></div></div></div>`;
  }
}
function lcClick(d) {
  if (d.lcstart !== undefined) { startLC(d.lcstart === "any" ? "any" : +d.lcstart); return true; }
  if (d.lcnew !== undefined) { newLC(d.lcnew === "any" ? 0 : d.lcnew); return true; }
  if (d.lclevelset) { S.settings.lcLevel = d.lclevelset; save(); renderLCMenu(); return true; }
  if (!LC || LC.loading) return false;
  if (d.lcquit !== undefined) { LC = null; try { speechSynthesis.cancel(); } catch (e) { } render(); return true; }
  if (d.lcplay !== undefined) { LC.plays++; speakLines(LC.c.lines); renderLC(); return true; }
  if (d.lcslow !== undefined) { LC.plays++; speakLines(LC.c.lines, Math.max(.5, S.settings.rate - .3)); return true; }
  if (d.lcline !== undefined) { const l = LC.c.lines[+d.lcline]; speakLines([l]); return true; }
  if (d.lct !== undefined) { LC.showT = !LC.showT; renderLC(); return true; }
  if (d.lcen !== undefined) { LC.showEn = !LC.showEn; renderLC(); return true; }
  if (d.lclevel) { S.settings.lcLevel = d.lclevel; save(); renderLC(); return true; }
  if (d.lcq !== undefined) {
    const q = LC.qs[+d.lcq]; if (q.pick !== null) return true; q.pick = +d.lco;
    const okq = !!q.opts[q.pick].ok, hard = S.settings.lcLevel === "hard";
    record(LC.c.id + ":" + d.lcq, "listen", okq);
    if (!okq) { const right = q.opts.find(o => o.ok); noteMistake(LC.c.id + ":" + d.lcq, "listen", { kind: "mc", id: LC.c.id + ":" + d.lcq, sec: "listen", audioLines: LC.c.lines, autoplay: true,
      prompt: `<button class="listen-prompt" data-play>🔊 Listen to the conversation</button><div class="jp lg" style="margin-top:10px">${jp(q.jp)}</div>`, en: q.en,
      options: q.opts.map(o => ({ html: hard ? `<span class="jp">${jp(o.jp)}</span>` : esc(o.en), ok: o.ok })),
      answerHtml: `<b>${hard ? `<span class="jp">${jp(right.jp)}</span>` : esc(right.en)}</b><div class="muted small">${LC.c.lines.map(l => `${esc(l[0])}: ${jp(l[1])}`).join("<br>")}</div>` }, hard ? `<span class="jp">${jp(q.opts[q.pick].jp)}</span>` : esc(q.opts[q.pick].en)); }
    renderLC(); return true;
  }
  if (d.lcnext !== undefined) { startLC(LC.lesson); return true; }
  return false;
}
function renderLCMenu() {
  const hard = S.settings.lcLevel === "hard";
  const counts = l => allConvs().filter(c => c.lesson === l).length;
  $("#extra").innerHTML = `<section class="card"><h2>Listen to a conversation <span class="en">(then answer questions)</span></h2>
   <div class="lesson-chips"><button class="chip ${hard ? "" : "on"}" data-lclevelset="easy">Easy: answer in English</button><button class="chip ${hard ? "on" : ""}" data-lclevelset="hard">Hard: answer in Japanese</button></div>
   <div class="modes">${LC_TOPICS.map(t => `<div class="mode lcmode"><b class="jp">${t[1]}</b><span>${esc(t[2])} · ${counts(t[0])} conversations</span>
     <div class="row"><button class="chip on" data-lcstart="${t[0]}">Listen</button>${sampleFn ? `<button class="chip" data-lcnew="${t[0]}">New</button>` : ""}</div></div>`).join("")}
     <div class="mode lcmode"><b>Any topic</b><span>From the lessons you have turned on</span><div class="row"><button class="chip on" data-lcstart="any">Listen</button></div></div></div>
   ${sampleFn ? `<p class="muted small">New asks Claude to write a fresh conversation. It's saved, so it joins your bank for later.</p>` : ""}</section>`;
  $("#extra").scrollIntoView({ behavior: "smooth" });
}


/* ============ v5: blank kana chart, handwritten ============ */
let KG = null;
const KG_COLS = ["", "k", "s", "t", "n", "h", "m", "y", "r", "w", "n"];
const KG_VOW = ["a", "i", "u", "e", "o"];
const KG_ROMA = { si: "shi", ti: "chi", tu: "tsu", hu: "fu", wo: "wo" };
function kgKey(c, r) { if (c === 10) return "n"; const k = KG_COLS[c] + KG_VOW[r]; return KG_ROMA[k] || k; }
function kgCells(kata) {
  const out = [];
  H_ROWS.forEach((col, c) => col.forEach((h, r) => { if (h) out.push({ c, r, key: kgKey(c, r), kana: kata ? hiraToKata(h) : h }); }));
  return out;
}
function startKG(kata) {
  KG = { kata, cells: kgCells(kata), strokes: [], cur: null, mode: "write", res: null, marks: {}, erase: false, busy: false, msg: "", penSeen: false };
  round = null; SC = null; TK = null; LC = null; renderKG();
}
function kgGeom(cv) {
  const host = cv.parentElement, W = Math.min(host.clientWidth, 980);
  const gx = 34, gy = 30, cell = Math.max(44, Math.min(92, Math.floor((W - gx - 4) / 11)));
  return { gx, gy, cell, w: gx + cell * 11 + 2, h: gy + cell * 5 + 2 };
}
function kgDraw(forImage) {
  const cv = forImage || $("#kgCanvas"); if (!cv) return;
  const g = KG.geom, ctx = cv.getContext("2d"), dpr = forImage ? 2 : (window.devicePixelRatio || 1);
  const P = forImage ? { bg: "#fff", off: "#ece8dc", line: "#cfc6ad", guide: "#eee7d4", ink: "#1f2340", lab: "#5b3fb0", ok: "#e7f4dd", bad: "#fbe5e1" }
    : { bg: getCss("--surface"), off: getCss("--paper"), line: getCss("--line"), guide: getCss("--rule"), ink: getCss("--ink"), lab: getCss("--purple"), ok: "rgba(120,210,160,.18)", bad: "rgba(255,120,120,.18)" };
  if (!forImage) { cv.width = g.w * dpr; cv.height = g.h * dpr; cv.style.width = g.w + "px"; cv.style.height = g.h + "px"; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = P.bg; ctx.fillRect(0, 0, g.w, g.h);
  ctx.font = "bold 15px Nunito, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = P.lab;
  KG_COLS.forEach((k, c) => ctx.fillText(c === 0 ? "–" : k, g.gx + c * g.cell + g.cell / 2, g.gy / 2));
  KG_VOW.forEach((v, r) => ctx.fillText(v, g.gx / 2, g.gy + r * g.cell + g.cell / 2));
  for (let c = 0; c < 11; c++) for (let r = 0; r < 5; r++) {
    const x = g.gx + c * g.cell, y = g.gy + r * g.cell, cellObj = KG.cells.find(o => o.c === c && o.r === r);
    ctx.fillStyle = !cellObj ? P.off : P.bg;
    if (cellObj && KG.res && !forImage) { const ok = KG.res[cellObj.key]; ctx.fillStyle = ok === true ? P.ok : ok === false ? P.bad : P.bg; }
    ctx.fillRect(x, y, g.cell, g.cell);
    ctx.strokeStyle = P.line; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, g.cell, g.cell);
    if (cellObj && !forImage) { ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(x + g.cell / 2, y + 4); ctx.lineTo(x + g.cell / 2, y + g.cell - 4); ctx.moveTo(x + 4, y + g.cell / 2); ctx.lineTo(x + g.cell - 4, y + g.cell / 2); ctx.strokeStyle = P.guide; ctx.stroke(); ctx.setLineDash([]); }
    if (cellObj && forImage) { ctx.font = "9px sans-serif"; ctx.fillStyle = "#aaa"; ctx.textAlign = "left"; ctx.fillText(cellObj.key, x + 3, y + 8); ctx.textAlign = "center"; }
    if (cellObj && !forImage && (KG.mode === "self" || KG.res)) {
      // the correct kana, faint, behind the writing
      ctx.font = `${g.cell * .7}px "Klee One", "Hiragino Mincho ProN", serif`; ctx.fillStyle = KG.res && KG.res[cellObj.key] === false ? "rgba(255,143,143,.4)" : "rgba(159,218,185,.3)";
      ctx.fillText(cellObj.kana, x + g.cell / 2, y + g.cell / 2 + 2);
    }
    if (cellObj && KG.mode === "self" && KG.marks[cellObj.key] === false && !forImage) { ctx.strokeStyle = forImage ? "#c8402f" : getCss("--red"); ctx.lineWidth = 3; ctx.strokeRect(x + 2, y + 2, g.cell - 4, g.cell - 4); }
  }
  ctx.strokeStyle = P.ink; ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const s of KG.strokes.concat(KG.cur ? [KG.cur] : [])) {
    for (let i = 1; i < s.pts.length; i++) { ctx.lineWidth = Math.max(2, s.pts[i][2] * g.cell * .06); ctx.beginPath(); ctx.moveTo(s.pts[i - 1][0], s.pts[i - 1][1]); ctx.lineTo(s.pts[i][0], s.pts[i][1]); ctx.stroke(); }
    if (s.pts.length === 1) { ctx.beginPath(); ctx.arc(s.pts[0][0], s.pts[0][1], 2, 0, 7); ctx.fillStyle = P.ink; ctx.fill(); }
  }
}
function kgCellAt(x, y) { const g = KG.geom; const c = Math.floor((x - g.gx) / g.cell), r = Math.floor((y - g.gy) / g.cell); return KG.cells.find(o => o.c === c && o.r === r); }
function kgBind() {
  const cv = $("#kgCanvas"); KG.geom = kgGeom(cv); kgDraw();
  const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top, e.pointerType === "pen" && e.pressure ? .35 + e.pressure * .9 : .7]; };
  cv.onpointerdown = e => {
    if (e.pointerType === "pen") KG.penSeen = true;
    if (KG.penSeen && e.pointerType === "touch") return;
    e.preventDefault(); const p = pt(e), cell = kgCellAt(p[0], p[1]);
    if (KG.mode === "self") { if (cell) { KG.marks[cell.key] = KG.marks[cell.key] === false ? true : false; kgDraw(); } return; }
    if (KG.res) return;
    if (KG.erase) { if (cell) { KG.strokes = KG.strokes.filter(s => s.cell !== cell.key); kgDraw(); } return; }
    if (!cell) return;
    cv.setPointerCapture(e.pointerId); KG.cur = { cell: cell.key, pts: [p] }; kgDraw();
  };
  cv.onpointermove = e => { if (!KG.cur) return; e.preventDefault(); (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(ev => KG.cur.pts.push(pt(ev))); kgDraw(); };
  const end = () => { if (KG.cur) { KG.strokes.push(KG.cur); KG.cur = null; kgDraw(); } };
  cv.onpointerup = end; cv.onpointercancel = end;
}
function kgRescale(oldG) { // keep the writing in place when the screen rotates
  const cv = $("#kgCanvas"); if (!cv) return; const g = kgGeom(cv); if (oldG && g.cell !== oldG.cell) {
    const f = g.cell / oldG.cell; KG.strokes.forEach(s => s.pts.forEach(p => { p[0] = g.gx + (p[0] - oldG.gx) * f; p[1] = g.gy + (p[1] - oldG.gy) * f; }));
  } KG.geom = g; kgDraw();
}
window.addEventListener("resize", () => { if (KG && $("#kgCanvas")) kgRescale(KG.geom); }, { passive: true });
function renderKG() {
  const total = KG.cells.length, written = new Set(KG.strokes.map(s => s.cell)).size;
  const score = KG.res ? KG.cells.filter(c => KG.res[c.key] === true).length : null;
  const canClaude = sampleFn && KG.claudeImages !== false;
  let tools;
  if (KG.res) tools = `<div class="row"><b class="big-score-sm">${score}/${total}</b><button class="btn" data-kgagain>Try again (blank chart)</button><button class="btn" data-kgback>Back</button></div>`;
  else if (KG.mode === "self") tools = `<div class="muted">The correct kana are shown faintly behind your writing. <b>Tap every box you got wrong</b> (red outline), then save.</div><div class="row"><button class="btn" data-kgselfcancel>← Keep writing</button><button class="btn primary" data-kgselfsave>Save my score</button></div>`;
  else tools = `<div class="row"><button class="chip" data-kgundo>Undo</button><button class="chip ${KG.erase ? "on" : ""}" data-kgerase>Erase a box</button><button class="chip" data-kgclear>✕ Clear all</button><span class="muted small">${written}/${total} boxes written</span></div>
    <div class="row">${canClaude ? `<button class="btn primary" data-kgclaude ${KG.busy ? "disabled" : ""}>${KG.busy ? "Claude is reading your chart…" : "Check with Claude"}</button>` : ""}<button class="btn" data-kgself>Self-check</button></div>`;
  app().innerHTML = `<div class="round">
   <div class="round-head"><button class="chip" data-kgback>✕ Quit</button><div class="round-title" style="margin:0">Blank ${KG.kata ? "katakana" : "hiragana"} chart</div></div>
   <div class="card">${tools}${KG.msg ? `<div class="kgmsg">${KG.msg}</div>` : ""}</div>
   <div class="kg-wrap"><canvas id="kgCanvas"></canvas></div>
   <p class="muted small">A stroke belongs to the box where it starts. ${KG.kata ? "For ツ and シ, and for ソ and ン, make the angle of the strokes clear." : "Take care with ぬ/め, ね/れ/わ, る/ろ and は/ほ/ま."}</p></div>`;
  kgBind();
}
async function kgClaude() {
  if (!sampleFn || KG.busy) return;
  KG.busy = true; KG.msg = ""; renderKG();
  try {
    if (KG.claudeImages === undefined) { try { const lim = sampleFn.limits ? await sampleFn.limits() : null; KG.claudeImages = !lim || !!lim.images; } catch (e) { KG.claudeImages = true; } }
    if (!KG.claudeImages) throw { code: "no_images" };
    const off = document.createElement("canvas"); off.width = KG.geom.w * 2; off.height = KG.geom.h * 2; kgDraw(off);
    const blob = await new Promise(r => off.toBlob(r, "image/png"));
    const kind = KG.kata ? "katakana" : "hiragana";
    const prompt = `This image is a beginner's HANDWRITTEN ${kind} chart, written with an Apple Pencil. Columns are labelled across the top (– k s t n h m y r w n) and rows down the side (a i u e o). Each box the student had to fill has a tiny grey label in its top-left corner, like "ka", "shi", "tsu", "n".
For every labelled box, report the single kana the student ACTUALLY WROTE. Do not report what the box should contain, and do not fix mistakes. Write it in whichever script they used (if they wrote hiragana in the katakana chart, report the hiragana).
- Empty box: "".
- Unreadable: "?".
- Judge look-alike pairs carefully by stroke angle and position: シ vs ツ, ソ vs ン, ク vs ケ, ヌ vs ス, ワ vs ウ, ぬ vs め, ね vs れ vs わ, る vs ろ, は vs ほ. Give reasonable benefit to beginner handwriting when the intended stroke angle is clear.
Return ONLY JSON: {"cells": {"a": "...", "i": "...", ... one entry per labelled box ...}, "notes": "one or two short English sentences of handwriting tips on any shaky characters, or empty"}`;
    const res = await sampleFn(prompt, { images: [blob], modelTier: "default", cache: false });
    const m = (res.text || "").match(/\{[\s\S]*\}/); const j = JSON.parse(m[0]); const read = j.cells || j;
    KG.res = {}; const wrong = [];
    let blank = [];
    KG.cells.forEach(c => { const got = (read[c.key] || "").trim(); const ok = got === c.kana; KG.res[c.key] = ok; record("k:" + c.kana, "kana", ok); if (!ok && got) kgMistake(c, `You wrote <span class="jp">${esc(got)}</span>`); if (!ok) (got ? wrong : blank).push(got ? `${c.kana} <span class="muted">(you wrote ${esc(got)})</span>` : c.kana); });
    KG.msg = (wrong.length ? `<b>Wrong:</b> <span class="jp">${wrong.join(" · ")}</span><br>` : "") + (blank.length ? `<b>Left blank:</b> <span class="jp">${blank.join(" ")}</span>` : "") + (!wrong.length && !blank.length ? "<b>Perfect chart! すごい！</b>" : "") + (j.notes ? `<div class="muted small">${esc(j.notes)}</div>` : "");
  } catch (e) {
    KG.msg = e && e.code === "no_images" ? "Claude can't look at pictures here. Use Self-check instead." : e && e.code === "rate_limited" ? "Claude is busy. Wait a minute and try again, or use Self-check." : "Couldn't reach Claude. Try again, or use Self-check.";
    if (e && e.code === "no_images") KG.claudeImages = false;
  }
  KG.busy = false; renderKG();
}
function kgMistake(c, your) {
  const kata = KG.kata, other = kata ? kataToHira(c.kana) : hiraToKata(c.kana);
  noteMistake("k:" + c.kana, "kana", { kind: "pad", id: "k:" + c.kana, sec: "kana", cells: 1, model: c.kana, noGhost: true, audio: kataToHira(c.kana), autoplay: true,
    prompt: `<div class="muted">Write the <b>${kata ? "katakana" : "hiragana"}</b> for</div><div class="jp xxl">${other}</div>`, answerHtml: `<span class="jp model">${c.kana}</span>` }, your);
}
function kgClick(d) {
  if (d.kgstart !== undefined) { startKG(d.kgstart === "k"); return true; }
  if (!KG) return false;
  if (d.kgback !== undefined) { KG = null; render(); return true; }
  if (d.kgagain !== undefined) { startKG(KG.kata); return true; }
  if (d.kgundo !== undefined) { KG.strokes.pop(); kgDraw(); renderKG(); return true; }
  if (d.kgerase !== undefined) { KG.erase = !KG.erase; renderKG(); return true; }
  if (d.kgclear !== undefined) { if (KG.confirmClear) { KG.strokes = []; KG.confirmClear = false; } else { KG.confirmClear = true; KG.msg = "Tap ✕ Clear all again to wipe the whole chart."; renderKG(); KG.msg = ""; return true; } renderKG(); return true; }
  if (d.kgself !== undefined) { KG.mode = "self"; KG.marks = {}; KG.cells.forEach(c => { if (!KG.strokes.some(s => s.cell === c.key)) KG.marks[c.key] = false; }); KG.erase = false; renderKG(); return true; }
  if (d.kgselfcancel !== undefined) { KG.mode = "write"; renderKG(); return true; }
  if (d.kgselfsave !== undefined) {
    KG.res = {}; const wrong = [];
    KG.cells.forEach(c => { const ok = KG.marks[c.key] !== false; KG.res[c.key] = ok; record("k:" + c.kana, "kana", ok); if (!ok) { if (KG.strokes.some(st => st.cell === c.key)) kgMistake(c, "Marked wrong in the chart"); wrong.push(c.kana); } });
    KG.mode = "write"; KG.msg = wrong.length ? `<b>To review:</b> <span class="jp">${wrong.join(" ")}</span>` : "<b>Perfect chart! すごい！</b>"; renderKG(); return true;
  }
  if (d.kgclaude !== undefined) { kgClaude(); return true; }
  return false;
}


/* ============ v6: reading passages ============ */
let RD = null;
const FORMS = { conversation: "Conversation", email: "Email", diary: "Diary", blog: "Blog post", speech: "🎤 Self-introduction", profile: "Profile", postcard: "Postcard", note: "Note", review: "Review", letter: "Letter", message: "Message" };
function normPassage(p) { // older saved passages had lines as [jp, en]
  const lines = (p.lines || p.s || []).map(l => l.length === 2 ? ["", l[0], l[1]] : l);
  return { lesson: p.lesson, form: p.form || (lines.some(l => l[0]) ? "conversation" : "note"), jp: p.jp, en: p.en || "", lines };
}
function allPassages() {
  return READ_PASSAGES.map((p, i) => ({ id: "rp:" + i, lesson: p[0], form: p[1], jp: p[2], en: p[3], lines: p[4] }))
    .concat((S.readGen || []).map((p, i) => ({ ...normPassage(p), id: "rg:" + i, gen: true })));
}
const readCount = id => (S.reads || {})[id] || 0;
// reading length levels: decided by number of lines
const READ_LEN = { normal: { t: "Normal", lines: "4–7 lines", kana: "about 40–120 kana", min: 1, max: 7, ask: "4 to 7 lines" },
  long: { t: "Long", lines: "8–12 lines", kana: "about 130–200 kana", min: 8, max: 12, ask: "9 to 12 lines" },
  xl: { t: "Extra long", lines: "13–18 lines", kana: "about 200–300 kana", min: 13, max: 99, ask: "13 to 17 lines, mixing 2 or 3 topics" } };
const readLen = () => READ_LEN[S.settings.readLen] ? S.settings.readLen : "normal";
const lenOf = p => p.lines.length >= 13 ? "xl" : p.lines.length >= 8 ? "long" : "normal";
const myPassages = () => allPassages().filter(p => inLessons(p) && lenOf(p) === readLen());
if (S.readsV !== 2) { // the built-in bank was rewritten: start its read-counts fresh, keep Claude's passages' counts
  S.reads = Object.fromEntries(Object.entries(S.reads || {}).filter(([k]) => k.startsWith("rg:"))); S.readsV = 2;
}
function nextPassage() {
  const pool = myPassages();
  const list = pool.length ? pool : allPassages().filter(p => lenOf(p) === readLen());
  const min = Math.min(...list.map(p => readCount(p.id)));
  return pick(list.filter(p => readCount(p.id) === min));   // least-read first, so no repeats until you've read them all
}
function openPassage(p) {
  furiReset();
  RD = { p, showEn: false };
  S.reads = S.reads || {}; S.reads[p.id] = readCount(p.id) + 1; save();
  renderPassage();
}
function speakerSide(p, who) { const order = uniq(p.lines.map(l => l[0]).filter(Boolean)); return order.indexOf(who) === 1 ? "B" : "A"; }
function speakPassage(rate, only) {
  const ss = window.speechSynthesis; if (!ss || !RD) return;
  try {
    if (ss.speaking || ss.pending) ss.cancel();
    if (!jaVoices.length) loadVoices();
    const p = RD.p, idx = only !== undefined ? [only] : p.lines.map((_, i) => i);
    idx.forEach(i => {
      const l = p.lines[i], u = new SpeechSynthesisUtterance(reading(l[1]));
      const vp = l[0] ? voiceFor(speakerSide(p, l[0])) : { voice: chosenVoice(), pitch: 1 };
      u.lang = "ja-JP"; if (vp.voice) { u.voice = vp.voice; u.lang = vp.voice.lang; } u.pitch = vp.pitch; u.rate = rate || S.settings.rate;
      u.onstart = () => document.querySelectorAll(".rsent").forEach((el, k) => el.classList.toggle("now", k === i));
      u.onend = () => { if (i === idx[idx.length - 1]) document.querySelectorAll(".rsent").forEach(el => el.classList.remove("now")); };
      ss.speak(u);
    });
  } catch (e) { }
}
function renderPassage() {
  const p = RD.p, convo = p.lines.some(l => l[0]);
  const lineHtml = (l, i) => convo
    ? `<div class="rsent rtalk ${speakerSide(p, l[0]) === "B" ? "sb" : "sa"}"><span class="spk jp">${esc(l[0])}</span><div class="rbody"><div class="jp rjp">${wordsJP(l[1])}</div>${RD.showEn ? `<div class="bub-en">${esc(l[2])}</div>` : ""}</div><button class="chip mini rplay" data-rdline="${i}">🔊</button></div>`
    : `<div class="rsent"><div class="rbody"><div class="jp rjp">${wordsJP(l[1])}</div>${RD.showEn ? `<div class="bub-en">${esc(l[2])}</div>` : ""}</div><button class="chip mini rplay" data-rdline="${i}">🔊</button></div>`;
  app().innerHTML = `<div class="round">
   <div class="round-head"><button class="chip" data-rdback>← All passages</button><div class="round-title" style="margin:0">${FORMS[p.form] || ""} · L${p.lesson}${p.gen ? " · " : ""}</div></div>
   <div class="card passage-card ${convo ? "" : "paper"}">
     <h2 class="jp ptitle">${jp(p.jp)}</h2>${RD.showEn ? `<div class="bub-en">${esc(p.en)}</div>` : ""}
     <div class="row"><button class="btn primary" data-rdplay>🔊 Listen</button><button class="chip slow" data-rdslow>Slower</button><button class="chip ${RD.showEn ? "on" : ""}" data-rden>${RD.showEn ? "Hide English" : "Show English"}</button>${furiBtn(hasKanji(p.lines))}</div>
     <div class="rtext">${p.lines.map(lineHtml).join("")}</div>
   </div>
   <div class="row big-row"><button class="btn primary" data-rdnext>Next passage →</button></div></div>`;
}
function renderReadMenu() {
  const mine = myPassages(), unread = mine.filter(p => !readCount(p.id)).length, L = READ_LEN[readLen()];
  const by = {}; mine.forEach(p => (by[p.lesson] = by[p.lesson] || []).push(p));
  app().innerHTML = `<header class="hero small"><div><h1><span class="jp">よむ</span> <span class="en">Reading</span></h1><div class="sub">Conversations, emails, diaries and more from lessons 1–8. Listen, read, and peek at the English when you need it.</div></div></header>
  <section class="card">${lessonChips()}
   <h2>Length</h2><div class="lesson-chips">${Object.entries(READ_LEN).map(([k, v]) => `<button class="chip ${readLen() === k ? "on" : ""}" data-rdlen="${k}">${v.t} <small style="color:inherit;opacity:.75">${v.lines}</small></button>`).join("")}</div>
   <div class="muted small" style="margin:-4px 0 10px">${L.t}: ${L.lines}, ${L.kana}.</div>
   <button class="btn primary big" data-rdgo ${mine.length ? "" : "disabled"}>Next passage <span class="en">(${unread} unread of ${mine.length})</span></button>
   ${mine.length ? "" : `<p class="warn small">No ${L.t.toLowerCase()} passages for the lessons you have turned on yet. Turn on more lessons${sampleFn ? ", or tap to have Claude write some" : ""}.</p>`}
   <div class="row">${sampleFn ? `<button class="btn" data-rdgen ${RD && RD.busy ? "disabled" : ""}>${RD && RD.busy ? "Claude is writing…" : `Write ${readLen() === "xl" ? 3 : readLen() === "long" ? 4 : 5} more ${L.t.toLowerCase()} passages`}</button>` : ""}<span class="muted small" id="rdmsg">${RD && RD.msg ? RD.msg : ""}</span></div>
   ${sampleFn ? `<p class="muted small">New passages follow the lessons you have turned on and are saved to your bank.</p>` : ""}</section>
  ${Object.keys(by).sort().map(n => `<section class="card"><h2>${esc(LESSONS[n] || "L" + n)}</h2><div class="wordlist">${by[n].map(p => `<button class="word" data-rdopen="${p.id}"><span class="jp">${readCount(p.id) ? "✓ " : ""}${jp(p.jp)}${p.gen ? " " : ""}</span><span>${(FORMS[p.form] || "").split(" ")[0]} ${esc(p.en)}</span></button>`).join("")}</div></section>`).join("")}`;
}
async function genPassages() {
  if (!sampleFn) return;
  RD = { busy: true }; renderReadMenu();
  const lessons = S.settings.lessons.map(n => LESSONS[n]).join("; ");
  const titles = allPassages().map(p => p.en).join(" | ");
  const nGen = readLen() === "xl" ? 3 : readLen() === "long" ? 4 : 5;
  const prompt = `Write ${nGen} Japanese READING passages for a beginner (textbook Marugoto Starter A1). Use only content from these lessons: ${lessons}.
Each passage must be something real people would actually read or say. Pick the format that fits the subject:
- Things people SAY to each other (greetings, ordering food, visiting a home, asking about family, jobs, likes) → "conversation" between 2 named people (Japanese names in kana or foreign names in katakana, e.g. たなか, すずき, マリア, or a role like てんいん or せんせい).
- Things ONE person writes or presents (inviting someone over and describing your home, introducing yourself in class, a diary entry about a meal, a restaurant review, a postcard, a note to a roommate) → one of: "email", "speech", "diary", "blog", "postcard", "note", "review", "profile".
Never write narration that describes people talking (no "the teacher says ..."). Mix formats across them. Each passage: ${READ_LEN[readLen()].ask}, with concrete details${readLen() === "normal" ? "" : " and a natural flow from one topic to the next"}. Don't repeat these existing titles: ${titles}
STRICT RULES for the Japanese:
- Only hiragana and katakana with spaces between words like a beginner textbook (e.g. "わたしは {肉|にく}が すきです。").
- The ONLY kanji allowed are 魚 肉 卵 水 食 飲 大 小 新 古, written as {kanji|reading}: {魚|さかな}, {肉|にく}, {卵|たまご}, {水|みず}, {食|た}べます, {飲|の}みます, {大|おお}きい, {小|ちい}さい, {新|あたら}しい, {古|ふる}い (and their forms like {大|おお}きくないです, {古|ふる}かったです). Never any other kanji. No romaji.
- Beginner grammar: です/じゃないです/でした, ます/ません/ました, すき/きらい, あります/います, すんでいます, できます, い-adjectives with くないです/かったです, particles は が を に で と も の か ね や, でも, そして.
Return ONLY JSON: {"passages":[{"lesson": 1-8, "form": "conversation" | "email" | ..., "jp":"title in kana","en":"English title","lines":[["speaker name for conversations, or empty string for one-person texts","japanese","English translation"], ...]}, ...]}`;
  try {
    const res = await sampleFn(prompt, { modelTier: "default", cache: false });
    const m = (res.text || "").match(/\{[\s\S]*\}/); const j = JSON.parse(m[0]);
    const ok = (j.passages || []).map(p => ({ ...p, lines: p.lines || p.s }))
      .filter(p => p && p.jp && Array.isArray(p.lines) && p.lines.length && p.lines.every(x => Array.isArray(x) && x.length >= 2 && x[x.length - 2] && x[x.length - 1]))
      .filter(p => ![...JSON.stringify(p.lines).replace(/\{[^|}]+\|[^}]+\}/g, "")].some(c => /[\u4e00-\u9fff]/.test(c) && !KANJI_LEARNED.includes(c)))
      .map(p => normPassage({ lesson: Math.min(8, Math.max(1, +p.lesson || 1)), form: FORMS[p.form] ? p.form : undefined, jp: p.jp, en: p.en, lines: p.lines }));
    S.readGen = (S.readGen || []).concat(ok).slice(-200); save();
    RD = { msg: ok.length ? `✓ Added ${ok.length} new passages.` : "Claude's passages didn't follow the kana rules, so none were added. Try again." };
  } catch (e) { RD = { msg: e && e.code === "rate_limited" ? "Claude is busy. Try again in a minute." : "Couldn't reach Claude. Try again." }; }
  renderReadMenu();
}
function readClick(d) {
  if (d.rdgo !== undefined) { openPassage(nextPassage()); return true; }
  if (d.rdopen !== undefined) { const p = allPassages().find(x => x.id === d.rdopen); if (p) openPassage(p); return true; }
  if (d.rdgen !== undefined) { genPassages(); return true; }
  if (d.rdlen !== undefined) { S.settings.readLen = d.rdlen; save(); RD = null; renderReadMenu(); return true; }
  if (!RD || !RD.p) return false;
  if (d.rdback !== undefined) { try { speechSynthesis.cancel(); } catch (e) { } RD = null; renderReadMenu(); return true; }
  if (d.rdnext !== undefined) { try { speechSynthesis.cancel(); } catch (e) { } openPassage(nextPassage()); window.scrollTo(0, 0); return true; }
  if (d.rdplay !== undefined) { speakPassage(); return true; }
  if (d.rdslow !== undefined) { speakPassage(Math.max(.5, S.settings.rate - .3)); return true; }
  if (d.rdline !== undefined) { speakPassage(undefined, +d.rdline); return true; }
  if (d.rden !== undefined) { RD.showEn = !RD.showEn; renderPassage(); return true; }
  return false;
}


Object.assign(GEN, {
  kosoWord(o) { // question & pointing words, choices from the same family
    const rev = o.dir === "ej" || (o.dir === "mix" && Math.random() < .5);
    const [k] = weightedPick(KOSO, k => "ko:" + k[0] + (rev ? ":ej" : ""));
    const isQ = /^q/.test(k[2]);
    const fam = KOSO.filter(x => x[2] === k[2] && x !== k && x[0] !== k[0]);
    const near = isQ ? KOSO.filter(x => /^q/.test(x[2]) && x[2] !== k[2]) : KOSO.filter(x => x[2] !== k[2] && !/^q/.test(x[2]) && x[0][0] === k[0][0]);
    const ds = uniq(shuffle(fam).concat(shuffle(near))).filter(x => x[0] !== k[0] && x[1] !== k[1]).slice(0, 3);
    const say = k[0].split(" / ")[0];
    return {
      sec: "vocab", id: "ko:" + k[0] + (rev ? ":ej" : ""), kind: "mc",
      prompt: rev ? `<div class="en-big">${esc(k[1])}</div>` : `<div class="jp xxl">${esc(k[0])}</div>`, audio: rev ? null : say, en: null,
      options: shuffle([k, ...ds]).map(x => ({ html: rev ? `<span class="jp">${esc(x[0])}</span>` : esc(x[1]), ok: x === k })),
      answerHtml: `<span class="jp">${esc(k[0])}</span> = ${esc(k[1])}${!/^q/.test(k[2]) ? `<div class="tip">${k[2] === "koko" ? "ここ / そこ / あそこ / どこ are PLACES" : k[2] === "kore" ? "これ / それ / あれ / どれ stand alone: これは なんですか" : "この / その / あの / どの always come before a noun: この ほん"}. こ = near me, そ = near you, あ = far from both, ど = question.</div>` : ""}`,
      answerAudio: say,
    };
  },
  kosoSent() { // fill the blank in a sentence
    const [s] = weightedPick(KOSO_SENT, s => "kos:" + s[0]);
    const k = KOSO.find(x => x[0] === s[2]);
    const one = w => w.split(" / ")[0];
    const fam = shuffle(KOSO.filter(x => x[2] === k[2] && x[0] !== k[0]));
    const near = shuffle(KOSO.filter(x => x[2] !== k[2] && (/^q/.test(k[2]) ? /^q/.test(x[2]) : !/^q/.test(x[2]))));
    const ds = uniq(fam.concat(near).map(x => one(x[0]))).filter(x => x !== one(s[2])).slice(0, 3);
    return {
      sec: "grammar", id: "kos:" + s[0], kind: "mc",
      prompt: `<div class="jp lg">${esc(s[0]).replace("＿＿", '<span class="blank">（　　）</span>')}</div>`, en: s[1],
      options: shuffle([one(s[2]), ...ds]).map(x => ({ html: `<span class="jp">${esc(x)}</span>`, ok: x === one(s[2]) })),
      answerHtml: `<span class="jp">${esc(s[0].replace("＿＿", s[2].split(" / ")[0]))}</span><br>${esc(s[1])}`, answerAudio: s[0].replace("＿＿", s[2].split(" / ")[0]).replace(/（.*?）/, ""),
    };
  },
});

/* ============ v9: final exam practice ============ */
const LETTERS = "abcdefghij";
const lettered = opts => opts.map((o, i) => ({ ...o, html: `<b class="lt">${LETTERS[i]}.</b> ${o.html}` }));
function allConversations() { // [{lesson, lines:[[spk, jp, en]]}]
  const out = [];
  DIALOGUES.forEach(d => out.push({ lesson: d[0], lines: d[1].map(l => [l.slice(0, 1), l.slice(3), ""]) }));
  LISTEN_CONVS.forEach(c => out.push({ lesson: c.lesson, lines: c.lines }));
  READ_PASSAGES.filter(p => p[1] === "conversation").forEach(p => out.push({ lesson: p[0], lines: p[4] }));
  return out;
}
// swap one kana for a look-alike (は→ほ, わ→れ, か→が...), like the exam's wrong choices
const LOOK_H = { "は": "ほま", "ほ": "はま", "ま": "ほは", "わ": "れね", "れ": "わね", "ね": "れわ", "ぬ": "め", "め": "ぬ", "る": "ろ", "ろ": "る", "い": "り", "り": "い", "さ": "きち", "き": "さ", "ち": "さら", "ら": "ち", "う": "つ", "つ": "う", "こ": "い", "あ": "お", "お": "あ", "く": "へ", "へ": "く", "け": "は", "た": "な", "な": "た", "の": "め", "す": "む", "む": "す", "ん": "そ", "そ": "ろ", "え": "ん", "か": "が", "が": "か", "て": "で", "し": "じ", "ど": "と", "と": "ど", "ご": "こ" };
function lookAlikeVariants(w) {
  const ch = [...w], out = new Set(), kata = /[\u30a0-\u30ff]/.test(w);
  ch.forEach((c, i) => {
    const alts = kata ? confusables(c, true) : (LOOK_H[c] || "").split("").concat(confusables(c, false));
    alts.forEach(x => { if (!x) return; const a = ch.slice(); a[i] = x; out.add(a.join("")); });
  });
  out.delete(w); return [...out];
}
const QW_CONFLICT = { "どちら": ["どこ"], "どこ": ["どちら"], "なに": ["なん"], "なん": ["なに"], "おいくつ": ["いくつ"], "いくつ": ["おいくつ"] };
Object.assign(GEN, {
  exListenConv() { // hear a short conversation, answer one question
    const pool = LISTEN_CONVS.filter(inLessons).length ? LISTEN_CONVS.filter(inLessons) : LISTEN_CONVS;
    const c = pick(pool), ci = LISTEN_CONVS.indexOf(c), qi = Math.random() * c.qs.length | 0, q = c.qs[qi];
    return {
      sec: "exam", exSec: "Listening", id: "exl:" + ci + ":" + qi, kind: "mc", audioLines: c.lines, autoplay: true,
      prompt: `<button class="listen-prompt" data-play>🔊 Listen to the conversation</button><button class="chip slow" data-slow>Slower</button><div class="jp lg" style="margin-top:12px">${jp(q[0])}</div>`, en: q[1],
      options: lettered(shuffle(q[2].map((o, k) => ({ html: `<span class="jp">${jp(o[1])}</span>`, ok: k === 0, en: o[0] })))),
      answerHtml: c.lines.map(l => `<div class="jp dl">${esc(l[0])}: ${jp(l[1])}</div>`).join("") + `<div class="muted">${esc(q[1])} → ${esc(q[2][0][0])}</div>`,
    };
  },
  exRomaji() { // れい: ku → く (the exam uses romaji for this type)
    const keys = Object.keys(EX_ROMAJI), key = pick(keys), ans = EX_ROMAJI[key];
    let ds = confusables(ans, false).filter(x => Object.values(EX_ROMAJI).includes(x));
    ds = uniq(ds.concat(shuffle(Object.values(EX_ROMAJI)))).filter(x => x !== ans).slice(0, 3);
    return {
      sec: "exam", exSec: "Vocabulary and expressions", id: "exr:" + key, kind: "mc", big: true,
      prompt: `<div class="muted small">Exam style: which kana is this sound?</div><div class="en-big" style="font-size:48px">${key}</div>`, en: null, audio: ans,
      options: lettered(shuffle([ans, ...ds]).map(x => ({ html: x, ok: x === ans }))),
      answerHtml: `<span class="jp xl">${ans}</span> = ${key}`, answerAudio: ans,
    };
  },
  exSpell() { // English → which spelling is right (はい / ほい / はこ / ほこ)
    const [en, kana] = pick(EX_WRITE);
    let ds = uniq(spellingVariants(kana).concat(lookAlikeVariants(kana))).filter(x => x !== kana && !VOCAB.some(y => reading(y.jp) === x));
    if (ds.length < 3) ds = uniq(ds.concat(lookAlikeVariants(pick(ds.length ? ds : [kana])))).filter(x => x !== kana);
    if (ds.length < 3) ds = ds.concat(shuffle(EX_WRITE.map(x => x[1]).filter(x => x !== kana && x.length === kana.length))).slice(0, 3);
    return {
      sec: "exam", exSec: "Vocabulary and expressions", id: "exs:" + kana, kind: "mc",
      prompt: `<div class="en-big">${esc(en)}</div><div class="muted small">Pick the correct spelling.</div>`, en: null,
      options: lettered(shuffle([kana, ...shuffle(ds).slice(0, 3)]).map(x => ({ html: `<span class="jp">${x}</span>`, ok: x === kana }))),
      answerHtml: `<span class="jp xl">${kana}</span> = ${esc(en)}`, answerAudio: kana,
    };
  },
  exWrite() { // English → write it in the boxes with the Pencil
    const [en, kana] = weightedPick(EX_WRITE, x => "exw:" + x[1])[0];
    const n = [...kana].length;
    return {
      sec: "exam", exSec: "Vocabulary and expressions", id: "exw:" + kana, kind: "pad", cells: n, model: kana, noGhost: true,
      prompt: `<div class="muted small">Write the word in hiragana or katakana (${n} boxes).</div><div class="en-big">${esc(en)}</div>`, en: null,
      answerHtml: `<span class="jp model">${kana}</span>`, answerAudio: kana,
    };
  },
  exExpr() { // match the English to the expression (a–d)
    const [en, jpx] = pick(EX_EXPR), i = EX_EXPR.findIndex(x => x[0] === en), cls = i < 11;
    const same = EX_EXPR.filter((x, k) => (k < 11) === cls && x[0] !== en);
    return {
      sec: "exam", exSec: "Vocabulary and expressions", id: "exe:" + jpx, kind: "mc",
      prompt: `<div class="muted small">Choose the matching expression.</div><div class="en-big">${esc(en)}</div>`, en: null,
      options: lettered(shuffle([[en, jpx], ...shuffle(same).slice(0, 3)]).map(x => ({ html: `<span class="jp">${jp(x[1])}</span>`, ok: x[1] === jpx }))),
      answerHtml: `<span class="jp">${jp(jpx)}</span> = ${esc(en)}`, answerAudio: jpx,
    };
  },
  exParticle() { // A/B line with numbered particle blanks ① ②
    let s, idx = [], tries = 0;
    do { s = getSentence(":exp"); idx = s.tiles.map((t, i) => (PARTICLES.includes(t) || t === "か") && !(s.noBlank || []).includes(i) ? i : -1).filter(i => i >= 0); } while (idx.length < 1 && ++tries < 30);
    idx = shuffle(idx).slice(0, Math.min(2, idx.length)).sort((a, b) => a - b);
    const marks = ["①", "②"];
    const line = s.tiles.map((t, i) => { const k = idx.indexOf(i); return k >= 0 ? `<span class="blank">（${marks[k]}）</span>` : jp(t); });
    let out = ""; s.tiles.forEach((t, i) => { const isP = PARTICLES.includes(t) || t === "か" || t === "ね" || /^(です|じゃないです)/.test(t); out += (i && !isP ? " " : "") + line[i]; });
    const set = ["は", "が", "を", "に", "で", "と", "も", "の", "か"];
    const neg = /(ない|ません)/.test(reading(s.tiles.join("")));
    const blanks = idx.map((i, k) => { const ans = s.tiles[i]; const banned = ans === "も" ? ["は", "が"] : (neg && (ans === "は" || ans === "が")) ? ["も", ans === "は" ? "が" : "は"] : ["も"]; return { mark: marks[k], ans, opts: shuffle(uniq([ans, ...shuffle(set.filter(p => p !== ans && !banned.includes(p)))]).slice(0, 5)) }; });
    return {
      sec: "exam", exSec: "Particle", id: "exp:" + s.id + ":" + idx.join(","), kind: "blanks", blanks,
      prompt: `<div class="muted small">Fill in each blank with the right particle.</div><div class="jp lg">A：${out}</div>`, en: s.en,
      answerHtml: `<span class="jp">${jp(sentJP(s))}</span><br>${esc(s.en)}`, answerAudio: sentJP(s),
    };
  },
  exQword() { // A: (①)? B: エンジニアです。  a–f choices
    const [a, b, ans, ae, be] = weightedPick(EX_QWORDS, q => "exq:" + q[0] + q[1])[0];
    const bad = QW_CONFLICT[ans] || [];
    const opts = shuffle(uniq([ans, ...shuffle(EX_QOPTS.filter(x => x !== ans && !bad.includes(x)))]).slice(0, 6));
    return {
      sec: "exam", exSec: "Question words", id: "exq:" + a + b, kind: "mc",
      prompt: `<div class="muted small">Choose the question word for ①.</div><div class="dlg jp lg"><div>A：${jp(a).replace("（①）", '<span class="blank">（①）</span>')}</div><div>B：${jp(b)}</div></div>`, en: `A: ${ae}  B: ${be}`,
      options: lettered(opts.map(x => ({ html: `<span class="jp">${x}</span>`, ok: x === ans }))),
      answerHtml: `<span class="jp">A：${jp(a.replace("（①）", ans))}<br>B：${jp(b)}</span><div class="muted">${esc(ae)} / ${esc(be)}</div>`, answerAudio: a.replace("（①）", ans),
    };
  },
  exCount() { // count objects and people; あります or います
    const [emo, word, en, person] = pick(EX_COUNT), n = 1 + (Math.random() * (person ? 4 : 5) | 0);
    const cnt = (person ? COUNT_PERSON : COUNT_THING), other = (person ? COUNT_THING : COUNT_PERSON);
    const verb = person ? "います" : "あります", wrongVerb = person ? "あります" : "います";
    const right = `${word}が ${cnt[n - 1]} ${verb}`;
    const near = cnt[n === 1 ? 1 : n - 2];
    const opts = uniq([right, `${word}が ${cnt[n - 1]} ${wrongVerb}`, `${word}が ${other[n - 1]} ${verb}`, `${word}が ${near} ${verb}`, `${word}が ${other[n - 1]} ${wrongVerb}`]).slice(0, 4);
    return {
      sec: "exam", exSec: "Complete the sentence", id: "exc:" + word + n, kind: "mc",
      prompt: `<div class="emoji count-emo">${Array(n).fill(emo).join(" ")}</div><div class="muted small">How many? Choose the right sentence.</div>`, en: `${n} ${en}${n > 1 ? "s" : ""}`,
      options: lettered(shuffle(opts).map(x => ({ html: `<span class="jp">${jp(x)}。</span>`, ok: x === right }))),
      answerHtml: `<span class="jp">${jp(right)}。</span><div class="tip">People: ひとり, ふたり, さんにん… + います. Things: ひとつ, ふたつ, みっつ… + あります.</div>`, answerAudio: right,
    };
  },
  exConvLine() { // a conversation with one line missing
    const convs = allConversations().filter(c => c.lines.length >= 3);
    const pool = convs.filter(c => S.settings.lessons.includes(c.lesson)).length ? convs.filter(c => S.settings.lessons.includes(c.lesson)) : convs;
    const c = pick(pool), i = 1 + (Math.random() * (c.lines.length - 1) | 0), ans = c.lines[i];
    const others = shuffle(convs.filter(x => x !== c && Math.abs(x.lesson - c.lesson) <= 1).flatMap(x => x.lines.slice(1))).filter(l => l[1] !== ans[1] && l[1].length > 3);
    const ds = uniq(others.map(l => l[1])).slice(0, 3);
    const lines = c.lines.slice(0, Math.min(c.lines.length, i + 2));
    return {
      sec: "exam", exSec: "Complete the conversation", id: "exv:" + ans[1], kind: "mc",
      prompt: `<div class="muted small">Choose the line that fits the blank.</div><div class="dlg">${lines.map((l, k) => `<div class="jp">${esc(l[0])}：${k === i ? '<span class="blank">（　　　　　　）</span>' : jp(l[1])}</div>`).join("")}</div>`,
      en: lines.map(l => l[2]).filter(Boolean).length ? lines.map((l, k) => `${l[0]}: ${k === i ? "(?)" : l[2]}`).join("  ") : null,
      options: lettered(shuffle([ans[1], ...ds]).map(x => ({ html: `<span class="jp">${jp(x)}</span>`, ok: x === ans[1] }))),
      answerHtml: `<span class="jp">${esc(ans[0])}：${jp(ans[1])}</span>${ans[2] ? `<div class="muted">${esc(ans[2])}</div>` : ""}`, answerAudio: ans[1],
    };
  },
  exReadMC() { // read a short conversation (text only), answer one question
    const pool = LISTEN_CONVS.filter(inLessons).length ? LISTEN_CONVS.filter(inLessons) : LISTEN_CONVS;
    const c = pick(pool), ci = LISTEN_CONVS.indexOf(c), qi = Math.random() * c.qs.length | 0, q = c.qs[qi];
    return {
      sec: "exam", exSec: "Reading comprehension", id: "exrm:" + ci + ":" + qi, kind: "mc",
      prompt: `<div class="passage jp">${c.lines.map(l => `${esc(l[0])}：${jp(l[1])}`).join("<br>")}</div><div class="en-big stmt">${esc(q[1])}</div>`, en: null,
      options: lettered(shuffle(q[2].map((o, k) => ({ html: esc(o[0]), ok: k === 0 })))),
      answerHtml: `${esc(q[2][0][0])}<div class="muted">${c.lines.map(l => esc(l[0] + ": " + l[2])).join("<br>")}</div>`,
    };
  },
  exCulture() {
    const [q, a, ...rest] = weightedPick(EX_CULTURE, x => "exk:" + x[0])[0];
    const wrong = rest.slice(0, 3), why = rest[3];
    return {
      sec: "exam", exSec: "Japanese culture", id: "exk:" + q, kind: "mc",
      prompt: `<div class="en-big stmt">${jp(q)}</div>`, en: null,
      options: lettered(shuffle([a, ...wrong]).map(x => ({ html: jp(x), ok: x === a }))),
      answerHtml: `<b>${jp(a)}</b><div class="muted">${jp(why)}</div>`,
    };
  },
});
const EXAM_SECS = [
  { t: "Listening", n: 3, g: [["exListenConv", {}], ["listenSentence", {}], ["qaPick", { listen: true }], ["listenMeaning", {}]] },
  { t: "Vocabulary and expressions", n: 5, g: [["exRomaji", {}], ["exSpell", {}], ["exWrite", {}], ["exExpr", {}], ["exSpell", {}]] },
  { t: "Particle", n: 3, g: [["exParticle", {}]] },
  { t: "Question words", n: 3, g: [["exQword", {}]] },
  { t: "Complete the sentence", n: 4, g: [["exCount", {}], ["exCount", {}], ["adjForm", {}], ["verbForm", {}], ["freqVerb", {}], ["yesNo", {}]] },
  { t: "Complete the conversation", n: 3, g: [["exConvLine", {}]] },
  { t: "Reading comprehension", n: 3, g: [["readingTF", {}], ["exReadMC", {}]] },
  { t: "Japanese culture", n: 3, g: [["exCulture", {}]] },
];
function examGen(sec) { return () => { const [g, o] = pick(sec.g); const c = GEN[g](o); c.exSec = sec.t; return c; }; }
function startMock() {
  const plan = EXAM_SECS.flatMap(s => Array(s.n).fill(s));
  startRound("Full mock exam", () => { const s = plan[round.i] || plan[plan.length - 1]; return examGen(s)(); });
  round.n = plan.length; round.exam = true; renderCard();
}
function renderExamMenu() {
  app().innerHTML = `<header class="hero small"><div><h1><span class="en" style="font-size:1em">Mock test</span></h1><div class="sub">A1 lessons 1–8, laid out like the exam. No romaji in your answers.</div></div></header>
  <section class="card"><button class="btn primary big" data-exmock>Full mock exam <span class="en">(27 questions, all sections in order, score for each)</span></button></section>
  <section class="modes">${EXAM_SECS.map((s, i) => `<button class="mode" data-exsec="${i}"><b>${i === 0 ? "" : ""}${esc(s.t)}</b><span>${esc(EXAM_DESC[s.t])}</span></button>`).join("")}
   <button class="mode" data-exessay><b>Short essay</b><span>Padlet topics, 8+ sentences, checked by Claude</span></button></section>`;
}
const EXAM_DESC = { "Listening": "Conversations and questions, answer in Japanese", "Vocabulary and expressions": "Sound → kana, pick the spelling, write in boxes, match expressions",
  "Particle": "A/B lines with numbered blanks ① ②", "Question words": "A: (①)? B: エンジニアです。 Choose from a–f", "Complete the sentence": "Counting people and things (あります / います), adjective and verb forms",
  "Complete the conversation": "Pick the missing line", "Reading comprehension": "True (○) / False (×) and reading questions", "Japanese culture": "Homes, manners, family words, food" };

/* ---- short essay ---- */
let ES = null;
function startEssay(key) { const t = EX_ESSAYS.find(x => x.key === key); ES = { t, text: (S.essays || {})[key] || t.start, mode: "type", strokes: [], res: null, busy: false, showModel: false }; renderEssay(); }
const countSentences = s => (s.match(/[。.!?！？]/g) || []).length;
function renderEssayMenu() {
  app().innerHTML = `<header class="hero small"><div><h1><span class="en" style="font-size:1em">Short essay</span></h1><div class="sub">On the exam: one topic from the Padlet videos. Write more than 8 sentences.</div></div></header>
  <section class="modes">${EX_ESSAYS.map(t => `<button class="mode" data-essay="${t.key}"><b class="jp">${t.jp}</b><span>${esc(t.en)}${(S.essays || {})[t.key] ? " · draft saved" : ""}</span></button>`).join("")}</section>
  <div class="row"><button class="btn" data-nav="exam">← Exam practice</button></div>`;
}
function renderEssay() {
  const t = ES.t, n = countSentences(ES.text);
  app().innerHTML = `<div class="round">
   <div class="round-head"><button class="chip" data-esback>← Topics</button><div class="round-title" style="margin:0"><span class="jp">${t.jp}</span> · ${esc(t.en)}</div></div>
   <div class="card"><b>Write more than 8 sentences.</b> Ideas:<ul class="qs">${t.qs.map(q => `<li>${esc(q)}</li>`).join("")}</ul>
     <div class="row"><button class="chip ${ES.mode === "type" ? "on" : ""}" data-esmode="type">⌨️ Type</button><button class="chip ${ES.mode === "hand" ? "on" : ""}" data-esmode="hand">Handwrite</button><button class="chip ${ES.showModel ? "on" : ""}" data-esmodel>${ES.showModel ? "Hide model essay" : "Show a model essay"}</button></div>
     ${ES.showModel ? `<div class="row">${furiBtn(hasKanji(t.model))}</div><div class="passage jp">${jp(t.model)}</div>` : ""}</div>
   ${ES.mode === "type" ? `<div class="card"><textarea id="esText" lang="ja" rows="10">${esc(ES.text)}</textarea><div class="muted small" id="esCount">${n} sentence${n === 1 ? "" : "s"} ${n > 8 ? "✓" : "(aim for 9 or more)"}</div></div>`
    : `<div class="card"><div class="row"><button class="chip" data-esundo>Undo</button><button class="chip" data-esclear>✕ Clear</button><span class="muted small">Write the starter sentence too, one sentence or more per line.</span></div><div class="kg-wrap"><canvas id="esCanvas"></canvas></div></div>`}
   <div class="row big-row">${sampleFn ? `<button class="btn primary" data-escheck ${ES.busy ? "disabled" : ""}>${ES.busy ? "Claude is reading…" : "Check my essay"}</button>` : `<span class="muted">Claude isn't available here, so compare with the model essay.</span>`}</div>
   ${ES.res ? essayResult(ES.res) : ""}</div>`;
  const ta = $("#esText"); if (ta) ta.addEventListener("input", () => { ES.text = ta.value; S.essays = S.essays || {}; S.essays[t.key] = ta.value; save(); const k = countSentences(ta.value); $("#esCount").textContent = `${k} sentence${k === 1 ? "" : "s"} ${k > 8 ? "✓" : "(aim for 9 or more)"}`; });
  if (ES.mode === "hand") esBind();
}
function essayResult(r) {
  if (r.error) return `<div class="feedback bad">${esc(r.error)}</div>`;
  return `<div class="feedback ${r.score >= 7 ? "ok" : "bad"}"><div class="fb-title">About ${esc(String(r.score))}/10 · ${esc(String(r.sentences))} sentences</div>
   ${r.read ? `<div class="muted small">What Claude read:</div><div class="jp passage">${esc(r.read)}</div>` : ""}
   <div>${esc(r.summary || "")}</div>
   ${(r.good || []).length ? `<div><b>Good:</b><ul>${r.good.map(g => `<li>${esc(g)}</li>`).join("")}</ul></div>` : ""}
   ${(r.fixes || []).length ? `<div><b>Fixes:</b>${r.fixes.map(f => `<div class="fix"><span class="jp strike">${esc(f.original || "")}</span> → <span class="jp">${esc(f.better || "")}</span><div class="muted small">${esc(f.why || "")}</div></div>`).join("")}</div>` : ""}
   ${r.tip ? `<div class="tip">${esc(r.tip)}</div>` : ""}</div>`;
}
function esGeom() { const host = $("#esCanvas").parentElement; const w = Math.min(host.clientWidth, 900); return { w, h: 52 * 12, line: 52 }; }
function esDraw(cv, forImage) {
  const g = ES.geom, ctx = cv.getContext("2d"), dpr = forImage ? 1.5 : (window.devicePixelRatio || 1);
  if (!forImage) { cv.width = g.w * dpr; cv.height = g.h * dpr; cv.style.width = g.w + "px"; cv.style.height = g.h + "px"; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = forImage ? "#fff" : getCss("--surface"); ctx.fillRect(0, 0, g.w, g.h);
  ctx.strokeStyle = forImage ? "#cfc6ad" : getCss("--line"); ctx.lineWidth = 1; for (let y = g.line; y < g.h; y += g.line) { ctx.beginPath(); ctx.moveTo(8, y); ctx.lineTo(g.w - 8, y); ctx.stroke(); }
  ctx.strokeStyle = forImage ? "#1f2340" : getCss("--ink"); ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const s of ES.strokes.concat(ES.cur ? [ES.cur] : [])) for (let i = 1; i < s.length; i++) { ctx.lineWidth = Math.max(1.6, s[i][2] * 3.2); ctx.beginPath(); ctx.moveTo(s[i - 1][0], s[i - 1][1]); ctx.lineTo(s[i][0], s[i][1]); ctx.stroke(); }
}
function esBind() {
  const cv = $("#esCanvas"); ES.geom = ES.geom || esGeom(); esDraw(cv);
  const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top, e.pointerType === "pen" && e.pressure ? .4 + e.pressure * .9 : .7]; };
  cv.onpointerdown = e => { if (e.pointerType === "pen") ES.pen = true; if (ES.pen && e.pointerType === "touch") return; e.preventDefault(); cv.setPointerCapture(e.pointerId); ES.cur = [pt(e)]; esDraw(cv); };
  cv.onpointermove = e => { if (!ES.cur) return; e.preventDefault(); (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(ev => ES.cur.push(pt(ev))); esDraw(cv); };
  const end = () => { if (ES.cur) { ES.strokes.push(ES.cur); ES.cur = null; esDraw(cv); } }; cv.onpointerup = end; cv.onpointercancel = end;
}
async function checkEssay() {
  if (!sampleFn || ES.busy) return;
  ES.busy = true; ES.res = null; renderEssay();
  const t = ES.t;
  const rubric = `You are a kind but honest Japanese teacher grading a beginner's short exam essay (Marugoto Starter A1, lessons 1-8). Topic: "${t.en}" (${t.jp}). Guiding questions: ${t.qs.join(" / ")}. The essay must have MORE than 8 sentences and start with: ${t.start}
The student only knows hiragana, katakana and these kanji: 魚 肉 卵 水 食 飲 大 小 新 古. Using kana instead of kanji is correct; never mark it wrong.
Judge: sentence count, staying on topic and answering the guiding questions, beginner grammar (particles は が を に で と も の, です/じゃないです, ます/ません, あります/います, adjectives), and spelling (long vowels, small っ, katakana).
In your answer write all Japanese in kana (plus only those 6 kanji). Give at most 6 fixes, the most important first.
Return ONLY JSON: {${ES.mode === "hand" ? '"read": "the essay exactly as you read it from the handwriting, in kana", ' : ""}"sentences": number, "score": number 0-10, "summary": "one or two English sentences", "good": ["short English points"], "fixes": [{"original": "the student's phrase", "better": "corrected phrase", "why": "short English reason"}], "tip": "one English tip for the exam"}`;
  try {
    let res;
    if (ES.mode === "hand") {
      if (!ES.strokes.length) throw { msg: "Write your essay on the lines first." };
      const off = document.createElement("canvas"); off.width = ES.geom.w * 1.5; off.height = ES.geom.h * 1.5; esDraw(off, true);
      const blob = await new Promise(r => off.toBlob(r, "image/png"));
      res = await sampleFn(rubric + "\nThe essay is HANDWRITTEN in the attached image (one or more sentences per ruled line). Read it carefully first.", { images: [blob], modelTier: "default", cache: false });
    } else {
      if (countSentences(ES.text) < 1) throw { msg: "Write your essay first." };
      res = await sampleFn(rubric + "\n\nThe essay:\n" + ES.text, { modelTier: "default", cache: false });
    }
    const m = (res.text || "").match(/\{[\s\S]*\}/); ES.res = JSON.parse(m[0]);
    record("essay:" + t.key, "exam", (+ES.res.score || 0) >= 7);
  } catch (e) { ES.res = { error: e && e.msg ? e.msg : e && e.code === "rate_limited" ? "Claude is busy. Try again in a minute." : "Couldn't reach Claude. Try again, or compare with the model essay." }; }
  ES.busy = false; renderEssay();
}
function examClick(d) {
  if (d.exmock !== undefined) { startMock(); return true; }
  if (d.exsec !== undefined) { const s = EXAM_SECS[+d.exsec]; startRound("" + s.t, examGen(s)); round.exam = true; return true; }
  if (d.exessay !== undefined) { ES = null; view = "essay"; renderEssayMenu(); return true; }
  if (d.essay !== undefined) { startEssay(d.essay); return true; }
  if (!ES) return false;
  if (d.esback !== undefined) { ES = null; renderEssayMenu(); return true; }
  if (d.esmode) { ES.mode = d.esmode; ES.res = null; renderEssay(); return true; }
  if (d.esmodel !== undefined) { ES.showModel = !ES.showModel; renderEssay(); return true; }
  if (d.esundo !== undefined) { ES.strokes.pop(); esDraw($("#esCanvas")); return true; }
  if (d.esclear !== undefined) { if (ES.confirmClear) { ES.strokes = []; ES.confirmClear = false; esDraw($("#esCanvas")); } else ES.confirmClear = true; return true; }
  if (d.escheck !== undefined) { checkEssay(); return true; }
  return false;
}

/* ============ sections / menus ============ */
const SECTIONS = [
  { key: "kana", jp: "かな", en: "Kana & Kanji", icon: "あ", noLessons: true, groups: [
    { h: "Kana", modes: [
      { t: "Blank hiragana chart", d: "Fill the whole grid by hand, then check it", kg: "h" },
      { t: "Blank katakana chart", d: "Fill the whole grid by hand, then check it", kg: "k" },
      { t: "Read katakana words", d: "コーヒー, テーブル, エアコン...", g: "kataWord" },
      { t: "Picture → spell it with tiles", d: "Tap the kana in order", g: "picSpell", o: {} },
      { t: "Picture → spell it (katakana only)", d: "テレビ, ソファ, コーヒー...", g: "picSpell", o: { kata: true } },
      { t: "Picture → pick the spelling", d: "ジュース or ジュウス?", g: "picPick" },
      { t: "English → pick the spelling", d: "coffee → コーヒー / コヒー / コオヒイ", g: "spellEnglish" } ] },
    { h: "Kanji", modes: [
      { t: "Kanji: reading", d: "魚 肉 卵 水 食 飲 大 小 新 古 → kana", g: "kanjiReading" },
      { t: "Kanji: meaning", d: "Kanji → English", g: "kanjiMeaning" },
      { t: "Kanji: write it ", d: "Apple Pencil", g: "kanjiWrite" } ] } ] },
  { key: "words", jp: "ことば", en: "Vocab & Grammar", icon: "📚", groups: [
    { h: "Vocabulary", modes: [
      { t: "Flashcards (Japanese → English)", d: "Flip, then mark yourself", g: "vocabFlash", o: { dir: "je" } },
      { t: "Flashcards (English → Japanese)", d: "Harder: recall the word", g: "vocabFlash", o: { dir: "ej" } },
      { t: "Pick the meaning", d: "Multiple choice", g: "vocabMeaning" },
      { t: "Pick the Japanese", d: "English prompt", g: "vocabJapanese" },
      { t: "Question & pointing words", d: "ここ そこ あそこ どこ, だれ なに いつ… (Japanese → English)", g: "kosoWord", o: { dir: "je" } },
      { t: "Question & pointing words (English → Japanese)", d: "who? → だれ / なに / どこ / いつ", g: "kosoWord", o: { dir: "ej" } },
      { t: "Which is different?", d: "Odd one out, like your quizzes", g: "oddOne" },
      { t: "My family ↔ someone's family", d: "ちち ↔ おとうさん", g: "familyPair" },
      { t: "Word list", d: "Browse everything by lesson", list: true } ] },
    { h: "Grammar", modes: [
      { t: "Particles", d: "は が を に で と も の", g: "particle" },
      { t: "Question words in sentences", d: "トイレは （　）ですか", g: "kosoSent" },
      { t: "Adjective forms", d: "〜くないです, 〜かったです", g: "adjForm" },
      { t: "Verb forms", d: "〜ません, 〜て ください", g: "verbForm" },
      { t: "Yes / no answers", d: "はい、〜です vs いいえ、〜じゃないです", g: "yesNo" },
      { t: "How often + verb", d: "あまり / ぜんぜん → 〜ません", g: "freqVerb" },
      { t: "Particle cheat sheet", d: "From your notes", cheat: true } ] } ] },
  { key: "sent", jp: "ぶん", en: "Sentences & Conversation", icon: "🧩", groups: [
    { h: "Sentences", modes: [
      { t: "Build from English", d: "Tap tiles in order", g: "buildEnglish" },
      { t: "Listen and build", d: "Tap tiles in the order you hear them", g: "listenBuild" },
      { t: "Particles in sentences", d: "Fill the blank", g: "particle" } ] },
    { h: "Conversation", modes: [
      { t: "Pick the right reply", d: "Read the question", g: "qaPick", o: {} },
      { t: "Put the conversation in order", d: "Tap the lines in order", g: "dialogueOrder" },
      { t: "Reading: true or false", d: "Short passages like your quizzes", g: "readingTF" } ] },
    { h: "Build replies", custom: "build" } ] },
  { key: "listen", jp: "きく", en: "Listening & Talk", icon: "🎧", groups: [
    { h: "Listening", modes: [
      { t: "Listen to a conversation", d: "Whole A/B conversations, then answer questions", lc: true },
      { t: "Hear a word → meaning", d: "No text, just sound", g: "listenMeaning" },
      { t: "Hear a word → exact spelling", d: "Long vowels, small っ, ゛", g: "listenSpelling" },
      { t: "Hear a sentence → meaning", d: "Full sentences", g: "listenSentence" },
      { t: "Hear a sentence → build it", d: "Listening + sentence building", g: "listenBuild" },
      { t: "Listen and reply", d: "Hear a question, pick the answer", g: "qaPick", o: { listen: true } },
      { t: "Listen and write ", d: "Like きいて かきましょう in the book", g: "listenWrite" } ] },
    { h: "Talk", custom: "talk" } ] },
  { key: "read", jp: "よむ", en: "Reading", icon: "📖", custom: true },
  { key: "progress", jp: "きろく", en: "Progress", icon: "📈", custom: true },
];
// Mixed practice is weighted toward common weak spots: listening, katakana, sentence building.
const MIX = [
  ["listenMeaning", {}, 2], ["listenSpelling", {}, 2], ["listenSentence", {}, 2], ["listenBuild", {}, 2], ["listenWrite", {}, 1],
  ["kataWord", {}, 2], ["picSpell", { kata: true }, 1],
  ["buildEnglish", {}, 3], ["particle", {}, 2], ["qaPick", {}, 1], ["qaPick", { listen: true }, 1],
  ["vocabMeaning", {}, 1], ["vocabJapanese", {}, 1], ["adjForm", {}, 1], ["verbForm", {}, 1], ["kanjiReading", {}, 1],
  ["picSpell", { kata: true }, 2], ["picPick", {}, 1], ["spellEnglish", {}, 1], ["yesNo", {}, 2], ["freqVerb", {}, 1], ["oddOne", {}, 1],
  ["familyPair", {}, 1], ["dialogueOrder", {}, 1], ["readingTF", {}, 1],
  ["kosoWord", { dir: "mix" }, 1], ["kosoSent", {}, 1],
];
function mixGen() { const tot = MIX.reduce((a, m) => a + m[2], 0); let r = Math.random() * tot; for (const m of MIX) { if ((r -= m[2]) < 0) return GEN[m[0]](m[1]); } return GEN.buildEnglish(); }

/* ============ rendering ============ */
let view = "home", round = null;
const app = () => $("#app");
function nav(v) { furiReset(); view = v; round = null; SC = null; TK = null; LC = null; KG = null; RD = null; ES = null; try { speechSynthesis.cancel(); } catch (e) { } render(); window.scrollTo(0, 0); document.querySelectorAll(".tab").forEach(t => t.classList.toggle("on", t.dataset.v === v)); }

function render() {
  if (KG) return renderKG();
  if (LC && !LC.loading) return renderLC();
  if (SC) return SC.i >= SC.turns.length ? finishScene() : renderScene();
  if (TK) return renderTalk();
  if (round) return renderCard();
  if (view === "build" || view === "talk") view = view === "build" ? "sent" : "listen";
  if (view === "progress") return renderProgress();
  if (view === "exam") return renderExamMenu();
  if (view === "essay") return ES ? renderEssay() : renderEssayMenu();
  if (view === "read") return RD && RD.p ? renderPassage() : renderReadMenu();
  if (view === "home") return renderHome();
  if (view === "settings") return renderSettings();
  const sec = SECTIONS.find(s => s.key === view);
  if (sec) return renderSection(sec);
}
const LESSON_SHORT = JP.shorts(); // built from the lesson files
function lessonChips() {
  return `<div class="lchips">${Object.entries(LESSONS).map(([n, t]) => `<button class="chip lchip ${S.settings.lessons.includes(+n) ? "on" : ""}" data-lesson="${n}" title="${esc(t)}"><b>L${n}</b><small>${LESSON_SHORT[n]}</small></button>`).join("")}<button class="chip lchip" data-lesson="all"><b>All</b><small>L1–8</small></button></div>`;
}
function accuracy(sec) { const s = S.sec[sec]; if (!s || s[0] + s[1] === 0) return null; return Math.round(100 * s[0] / (s[0] + s[1])); }
function renderHome() {
  app().innerHTML = `
  <header class="hero"><div><h1>にほんご れんしゅう</h1><div class="sub">Japanese practice · Marugoto Starter, lessons ${JP.range()}</div></div><span id="sync" class="badge"></span></header>
  <section class="card">
    <h2>Which lessons? <span class="en">(tap to turn on/off)</span></h2>
    ${lessonChips()}
    <button class="btn primary big" data-go="mix">▶ Mixed practice <span class="en">(focus: listening, katakana, sentences)</span></button>
    <div class="row"><button class="btn" data-lcstart="any">🎧 Listen to a conversation</button><button class="btn" data-gojump="sent:g2">🧱 Build replies</button><button class="btn" data-gojump="listen:g1">🎙️ Talk</button><button class="btn" data-nav="exam">📝 Mock test</button></div>
  </section>
  <section class="grid">${SECTIONS.map(s => `<button class="tile" data-nav="${s.key}"><span class="ico jp">${s.icon}</span><span class="jp">${s.jp}</span><span class="en">${s.en}</span></button>`).join("")}</section>`;
  updateSyncBadge();
}
const AREA = { kana: "Kana", kanji: "Kanji", vocab: "Vocabulary", grammar: "Grammar", listen: "Listening", sentence: "Sentences", convo: "Conversation", build: "Build replies", talk: "Talk", exam: "Exam practice" };
/* ---- Needs work: every wrong answer is saved with what you put and the right answer ---- */
function noteMistake(id, sec, snap, yourHtml) {
  S.mistakes = S.mistakes || {};
  const old = S.mistakes[id];
  S.mistakes[id] = { snap, your: yourHtml, sec, t: Date.now(), right: 0, miss: (old ? old.miss : 0) + 1 };
  const ids = Object.keys(S.mistakes).sort((a, b) => S.mistakes[b].t - S.mistakes[a].t);
  ids.slice(60).forEach(k => delete S.mistakes[k]);   // keep the 60 most recent
  save();
}
function noteRight(id) {
  const m = S.mistakes && S.mistakes[id]; if (!m) return;
  m.right = (m.right || 0) + 1; if (m.right >= 2) delete S.mistakes[id]; save();
}
function cardSnap(c) {
  const keep = ["kind", "id", "sec", "exSec", "prompt", "options", "sent", "extra", "lines", "spell", "blanks", "cells", "model", "noGhost", "audio", "audioLines", "autoplay", "answerHtml", "answerAudio", "en", "hideEnglish", "hideJP", "big", "particleNote", "front", "back", "lesson"];
  const o = {}; keep.forEach(k => { if (c[k] !== undefined) o[k] = c[k]; }); return JSON.parse(JSON.stringify(o));
}
function yourAnswer(c, r) {
  if (c.kind === "mc") return c.options[r.choice] ? c.options[r.choice].html : "";
  if (c.kind === "tiles") return `<span class="jp">${r.tileState.chosen.map(x => jp(x.t)).join(c.lines ? "<br>" : c.spell ? "" : " ")}</span>`;
  if (c.kind === "blanks") return c.blanks.map((b, i) => `<span class="jp">${b.mark} ${b.opts[r.bsel[i]]}</span>`).join("　");
  if (c.kind === "pad") return "Your writing didn't match";
  if (c.kind === "flash") return "Marked as didn't know";
  return "";
}
const stripButtons = h => String(h || "").replace(/<button[\s\S]*?<\/button>/g, "");
function renderProgress() {
  const today = S.days[new Date().toISOString().slice(0, 10)] || 0;
  const streak = (() => { let n = 0; const d = new Date(); for (; ;) { const k = d.toISOString().slice(0, 10); if (S.days[k]) { n++; d.setDate(d.getDate() - 1); } else break; } return n; })();
  const tot = Object.values(S.sec).reduce((a, v) => [a[0] + v[0], a[1] + v[1]], [0, 0]);
  const M = Object.entries(S.mistakes || {}).sort((a, b) => b[1].t - a[1].t);
  const roundable = M.filter(([, m]) => !["scene", "talk"].includes(m.snap.kind));
  app().innerHTML = `<header class="hero small"><div><h1><span class="jp">きろく</span> <span class="en">Progress</span></h1></div><span id="sync" class="badge"></span></header>
  <section class="card"><div class="stats">
    <div><b>${today}</b><span>answered today</span></div><div><b>${streak}</b><span>day streak</span></div>
    <div><b>${tot[0] + tot[1]}</b><span>answered in total</span></div><div><b>${tot[0] + tot[1] ? Math.round(100 * tot[0] / (tot[0] + tot[1])) + "%" : "–"}</b><span>correct overall</span></div></div>
   <h2 style="margin-top:16px">Accuracy by area</h2><div class="stats">${Object.keys(AREA).filter(k => S.sec[k]).map(k => { const a = accuracy(k); return `<div><b>${a === null ? "–" : a + "%"}</b><span>${AREA[k]}</span></div>`; }).join("") || `<span class="muted">Answer a few questions to see your accuracy.</span>`}</div></section>
  <h2 class="grp">Needs work <span class="en">(${M.length})</span> ${furiBtn(M.length && hasKanji(M))}</h2>
  <section class="card"><div class="muted small">Questions you got wrong, newest first. Retry them: get one right twice and it leaves the list.</div>
   ${roundable.length ? `<button class="btn primary big" data-nwall>Retry all ${Math.min(roundable.length, 15)}${roundable.length > 15 ? " newest" : ""}</button>` : ""}</section>
  ${M.length ? M.map(([id, m]) => nwItem(id, m)).join("") : `<section class="card"><div class="muted">Nothing here yet. When you get a question wrong, it shows up here with the right answer.</div></section>`}`;
  updateSyncBadge();
}
function nwItem(id, m) {
  const sn = m.snap, area = AREA[m.sec] || "Practice";
  const sound = sn.audio || sn.audioLines || sn.answerAudio;
  return `<section class="card nw"><div class="nw-head"><span class="chip mini area">${esc(sn.exSec || area)}</span><span class="muted small">${"●".repeat(m.right || 0)}${"○".repeat(2 - (m.right || 0))} correct retries · missed ${m.miss}×</span></div>
   <div class="nw-q">${stripButtons(sn.prompt) || (sn.front ? sn.front : "")}</div>
   <div class="nw-your"><span class="lbl">Your answer</span> ${m.your || "—"}</div>
   <div class="nw-right"><span class="lbl">Correct</span> ${sn.answerHtml || ""}${sn.particleNote ? particleTip(sn.particleNote) : ""}</div>
   <div class="row">${sound && hasSpeech ? `<button class="chip" data-nwplay="${esc(id)}">🔊 Play</button>` : ""}<button class="btn" data-nwretry="${esc(id)}">Retry</button><button class="chip" data-nwdel="${esc(id)}">✕ Remove</button></div></section>`;
}
function retryCard(m) {
  const c = JSON.parse(JSON.stringify(m.snap));
  if (c.kind === "mc" && !/class="lt"/.test(JSON.stringify(c.options))) c.options = shuffle(c.options);
  if (c.kind === "blanks") c.blanks.forEach(b => b.opts = shuffle(b.opts));
  return c;
}
function progressClick(d) {
  if (d.nwplay !== undefined) { const m = S.mistakes[d.nwplay]; if (!m) return true; const sn = m.snap; if (sn.audioLines) speakLines(sn.audioLines); else speak(sn.audio || sn.answerAudio); return true; }
  if (d.nwdel !== undefined) { delete S.mistakes[d.nwdel]; save(); const y = window.scrollY; renderProgress(); window.scrollTo(0, y); return true; }
  if (d.nwretry !== undefined) {
    const m = S.mistakes[d.nwretry]; if (!m) return true; const sn = m.snap;
    if (sn.kind === "scene") { const sc = SCENES.find(x => x.key === sn.key); if (sc) startSceneTurns([{ sc, i: sn.i, t: sc.turns[sn.i] }], sn.style || "tiles", true); return true; }
    if (sn.kind === "talk") { startTalkTurns([sn.turn], sn.topic); return true; }
    startQueue("Needs work", [retryCard(m)]); return true;
  }
  if (d.nwall !== undefined) {
    const list = Object.entries(S.mistakes || {}).sort((a, b) => b[1].t - a[1].t).filter(([, m]) => !["scene", "talk"].includes(m.snap.kind)).slice(0, 15);
    startQueue("Needs work", list.map(([, m]) => retryCard(m))); return true;
  }
  return false;
}
function startQueue(title, cards) {
  round = { title, gen: () => cards[round.i], queue: cards, i: 0, n: cards.length, right: 0, card: null, answered: false, missed: [], seen: new Set(), fromProgress: view === "progress" };
  nextCard();
}
function weakLabel(id) {
  const base = id.replace(/:(hear|spell|write|read|ej|b|lb|l|m|w|p\d+)$/, "");
  const v = VOCAB.find(x => x.id === base); if (v) return `<span class="jp">${jp(v.jp)}</span>`;
  const s = SENTS.find(x => x.id === base); if (s) return `<span class="jp">${jp(sentJP(s))}</span>`;
  const q = QA.find(x => x.id === base); if (q) return `<span class="jp">${jp(q.q)}</span>`;
  if (/^t:/.test(base)) return `<span class="jp">${jp(base.slice(2))}</span>`;
  if (/^(yn|fam|odd|freq):/.test(base)) return `<span class="jp">${jp(base.split(":")[1])}</span>`;
  const m = id.match(/^k[mw]?:(.+)$/); if (m) return `<span class="jp">${m[1]}</span>`;
  const a = id.match(/^(adj|verb):([^:]+):(\w+)/); if (a) return `<span class="jp">${jp(a[2])}</span> <small>${a[3]}</small>`;
  return esc(id);
}
function renderSection(sec) {
  const groups = sec.groups || [];
  app().innerHTML = `<header class="hero small"><div><h1><span class="jp">${sec.jp}</span> <span class="en">${sec.en}</span></h1></div></header>
  ${groups.length > 1 ? `<nav class="jump">${groups.map((g, gi) => `<button class="chip" data-jump="g${gi}">${esc(g.h)}</button>`).join("")}</nav>` : ""}
  ${sec.noLessons ? "" : `<section class="card">${lessonChips()}</section>`}
  ${groups.map((g, gi) => `<h2 class="grp" id="g${gi}">${esc(g.h)}</h2>${g.custom === "build" ? buildBlock() : g.custom === "talk" ? talkBlock() : `<section class="modes">${g.modes.map((m, i) => `<button class="mode" data-mode="${gi}:${i}"><b>${esc(m.t)}</b><span>${esc(m.d)}</span></button>`).join("")}</section>`}`).join("")}
  <div id="extra"></div>`;
  app()._sec = sec;
}
function renderChart() {
  const row = r => `<tr>${r.map(c => c ? `<td><button class="kc" data-say="${c}"><span class="jp">${c}</span><small class="jp">${hiraToKata(c)}</small></button></td>` : "<td></td>").join("")}</tr>`;
  $("#extra").innerHTML = `<section class="card"><h2>Kana chart <span class="en">(big = hiragana, small = katakana. Tap to hear)</span></h2>
   <div class="chart-switch"><button class="chip on" data-chart="h">Hiragana big</button><button class="chip" data-chart="k">Katakana big</button></div>
   <table class="kana" id="kanaTable">${H_ROWS.map(row).join("")}<tr><td colspan=5 class="sep"></td></tr>${H_DAK.map(row).join("")}<tr><td colspan=5 class="sep"></td></tr>${H_YOON.map(r => row(r.concat(["", ""]))).join("")}</table>
   <p class="muted">Katakana long vowel: <span class="jp">ー</span> (コーヒー). Small <span class="jp">ッ</span> = a short pause (ベッド). Watch: <span class="jp">シ/ツ, ソ/ン, ク/ケ, ヌ/ス</span>.</p></section>`;
  $("#extra").scrollIntoView({ behavior: "smooth" });
}
function renderList() {
  const by = {}; VOCAB.filter(inLessons).forEach(v => (by[v.lesson] = by[v.lesson] || []).push(v));
  $("#extra").innerHTML = `<div class="row" style="margin:0 0 10px">${furiBtn()}</div>` + Object.entries(by).map(([n, vs]) => `<section class="card"><h2>${esc(LESSONS[n])}</h2><div class="wordlist">${vs.map(v => `<button class="word" data-say="${esc(v.jp)}"><span class="jp">${jp(v.jp)}</span><span>${esc(v.en)}</span></button>`).join("")}</div></section>`).join("");
  $("#extra").scrollIntoView({ behavior: "smooth" });
}
function renderCheat() {
  const rows = [["は", "topic marker", "わたし<b>は</b> カナダじんです"], ["が", "subject marker (likes, there is)", "{肉|にく}<b>が</b> すきです"], ["を", "direct object", "コーヒー<b>を</b> {飲|の}みます"],
  ["に", "place where something exists / destination / time", "とうきょう<b>に</b> すんでいます"], ["で", "place where an action happens / method", "うどんや<b>で</b> {食|た}べます"], ["と", "and (full list) / with", "パン<b>と</b> {卵|たまご}"],
  ["も", "also / too (replaces は, が, を)", "{魚|さかな}<b>も</b> すきです"], ["の", "possessive / connector", "わたし<b>の</b> いえ, たな<b>の</b> うえ"], ["へ", "direction toward", "にほん<b>へ</b> いきます"],
  ["から", "from / because", "やすいです<b>から</b>"], ["まで", "until / up to", ""], ["や", "and (incomplete list)", "ほん<b>や</b> ペン"], ["か", "question", "すきです<b>か</b>"], ["ね", "isn't it? (checking / agreeing)", "いい へやです<b>ね</b>"]];
  $("#extra").innerHTML = `<section class="card"><h2>Particles <span class="en">(from your notes)</span></h2><table class="cheat">${rows.map(r => `<tr><td class="jp lg">${r[0]}</td><td>${esc(r[1])}</td><td class="jp">${r[2] ? jp(r[2]).replace(/&lt;(\/?)b&gt;/g, "<$1b>") : ""}</td></tr>`).join("")}</table>
  <p class="muted"><b>に vs で:</b> things <i>exist</i> or you <i>live</i> somewhere → に (あります, います, すんでいます). You <i>do an action</i> somewhere → で ({食|た}べます).</p>
  <p class="muted"><b>は vs が:</b> すき / きらい / あります / います / できます take が for the thing. In negatives the thing usually switches to は: やさい<b>は</b> すきじゃないです.</p></section>`.replace(/\{([^|}]+)\|([^}]+)\}/g, (_, k, r) => `<ruby>${k}<rt>${r}</rt></ruby>`);
  $("#extra").scrollIntoView({ behavior: "smooth" });
}

/* ---- rounds ---- */
function startRound(title, gen) {
  round = { title, gen, i: 0, n: S.settings.round, right: 0, card: null, answered: false, missed: [], seen: new Set() };
  nextCard();
}
function nextCard() {
  if (round.i >= round.n) return renderSummary();
  let c, tries = 0;
  if (round.queue) c = round.gen();
  else do { c = round.gen(); tries++; } while (c && round.seen.has(c.id) && tries < 12);
  furiReset();
  round.seen.add(c.id); round.card = c; round.answered = false; round.showEn = false; round.flipped = false; round.padWrap = null; round.tileState = null; round.revealed = false; round.bsel = null;
  renderCard();
  if (c.autoplay && c.audioLines) speakLines(c.audioLines); else if (c.autoplay && c.audio) speak(c.audio); // must run inside the tap for iPad Safari
}
function renderCard() {
  const r = round, c = r.card;
  const head = `<div class="round-head"><button class="chip" data-quit>✕ Quit</button><div class="prog"><div style="width:${100 * r.i / r.n}%"></div></div><span class="count">${r.i + 1}/${r.n}</span></div><div class="round-title">${esc(r.title)}${r.exam && c.exSec && r.title.indexOf(c.exSec) < 0 ? ` · <span class="exsec">${esc(c.exSec)}</span>` : ""}</div>`;
  let body = "";
  const enBtn = c.en ? `<button class="chip ${r.showEn ? "on" : ""}" data-en>${r.showEn ? "Hide English" : "Show English"}</button>` : "";
  const bigListen = /class="listen-prompt"/.test(c.prompt || "");
  const shownText = [c.prompt, c.options, c.blanks, c.front, c.back, c.kind === "tiles" && !c.hideEnglish ? c.sent && c.sent.tiles : null, c.kind === "tiles" ? (r.tileState ? r.tileState.pool.concat(r.tileState.chosen).map(x => x.t) : c.sent && c.sent.tiles) : null];
  const audioBtn = ((c.audio || c.audioLines) && hasSpeech && !bigListen ? `<button class="chip" data-play>🔊 Play</button>` : "") + furiBtn(c.sec !== "kanji" && !r.answered && hasKanji(shownText));
  const enLine = c.en && r.showEn ? `<div class="en-help">${esc(c.en)}${c.hideEnglish ? "" : ""}</div>` : "";
  if (c.kind === "flash") {
    body = `<div class="card qcard flash ${r.flipped ? "flipped" : ""}" data-flip>${r.flipped ? c.back : c.front}<div class="muted small">${r.flipped ? "" : "Tap to flip"}</div><div class="lesson-tag">L${c.lesson}</div></div>
      <div class="row">${audioBtn}</div>
      ${r.flipped ? `<div class="row big-row"><button class="btn bad" data-self="0">✗ Didn't know</button><button class="btn good" data-self="1">✓ Knew it</button></div>` : ""}`;
  } else if (c.kind === "mc") {
    body = `<div class="card qcard ${c.big ? "bigq" : ""}">${c.prompt}${enLine}<div class="row">${audioBtn}${enBtn}</div></div>
      <div class="opts ${c.big ? "kana-opts-grid" : ""}">${c.options.map((o, i) => `<button class="opt ${r.answered ? (o.ok ? "right" : (r.choice === i ? "wrong" : "dim")) : ""}" data-opt="${i}" ${r.answered ? "disabled" : ""}>${o.html}${r.showEn && o.en ? `<small class="opt-en">${esc(o.en)}</small>` : ""}</button>`).join("")}</div>`;
  } else if (c.kind === "blanks") {
    r.bsel = r.bsel || c.blanks.map(() => null);
    body = `<div class="card qcard">${c.prompt}${enLine}<div class="row">${audioBtn}${enBtn}</div></div>
      ${c.blanks.map((b, bi) => `<div class="card brow"><b class="bmark">${b.mark}</b>${b.opts.map((o, oi) => `<button class="chip ${r.bsel[bi] === oi ? "on" : ""} ${r.answered ? (o === b.ans ? "rightc" : r.bsel[bi] === oi ? "wrongc" : "") : ""}" data-bsel="${bi}:${oi}" ${r.answered ? "disabled" : ""}><span class="jp">${o}</span></button>`).join("")}</div>`).join("")}
      ${!r.answered ? `<div class="row big-row"><button class="btn primary" data-bcheck ${r.bsel.includes(null) ? "disabled" : ""}>Check</button></div>` : ""}`;
  } else if (c.kind === "tiles") {
    const s = c.sent;
    if (!r.tileState) r.tileState = { pool: shuffle(s.tiles.map((t, i) => ({ t, i })).concat((c.extra || []).map((t, i) => ({ t, i: 100 + i })))), chosen: [] };
    const ts = r.tileState;
    const enShown = !c.hideEnglish || r.showEn;
    body = `<div class="card qcard">${c.hideEnglish ? c.prompt : c.prompt}${c.hideEnglish && r.showEn ? `<div class="en-help">${esc(s.en)}</div>` : ""}<div class="row">${audioBtn}${c.hideEnglish ? `<button class="chip ${r.showEn ? "on" : ""}" data-en>${r.showEn ? "Hide English" : "Show English"}</button>` : ""}</div></div>
      <div class="answer-line ${c.lines ? "lines" : ""} ${c.spell ? "spell" : ""} ${r.answered ? (r.lastOk ? "ok" : "bad") : ""}">${ts.chosen.map((x, k) => `<button class="tile-w chosen ${r.answered && !r.lastOk ? (tileBad(c, ts.chosen, k) ? "wrongt" : "rightt") : ""}" data-unpick="${k}" ${r.answered ? "disabled" : ""}>${jp(x.t)}</button>`).join("") || `<span class="muted">Tap the tiles below in order</span>`}</div>
      <div class="tiles ${c.lines ? "lines" : ""}">${ts.pool.map((x, k) => `<button class="tile-w" data-pickt="${k}" ${r.answered ? "disabled" : ""}>${jp(x.t)}</button>`).join("")}</div>
      ${!r.answered ? `<div class="row big-row"><button class="btn" data-hint>Hint</button><button class="btn primary" data-check ${ts.chosen.length < s.tiles.length ? "disabled" : ""}>Check</button></div>` : ""}`;
    void enShown;
  } else if (c.kind === "pad") {
    body = `<div class="card qcard">${c.prompt}${c.en && r.showEn ? `<div class="en-help">${esc(c.en)}</div>` : ""}<div class="row">${audioBtn}${c.en ? enBtn : ""}</div></div><div id="padHost"></div>
      ${!r.answered ? (r.revealed ? `<div class="reveal">${c.answerHtml}</div><div class="row big-row"><button class="btn bad" data-self="0">✗ Wrong</button><button class="btn good" data-self="1">✓ Matched</button></div>` : `<div class="row big-row"><button class="btn primary" data-reveal>Check my writing</button></div>`) : ""}`;
  }
  const corrSmall = !r.lastOk && (c.kind === "tiles" || c.kind === "blanks");
  const fb = r.answered && c.kind !== "flash" ? `<div class="feedback ${r.lastOk ? "ok" : "bad"}"><div class="fb-title">${r.lastOk ? "✓ Correct!" : corrSmall ? "✗ Not quite. The red part is what's wrong." : "✗ Not quite"}</div>${corrSmall ? `<div class="corr"><span class="lbl">Correct</span> ${c.answerHtml}</div>` : `<div>${c.answerHtml}</div>`}${c.particleNote ? particleTip(c.particleNote) : ""}<div class="row">${c.answerAudio && hasSpeech ? `<button class="chip" data-play-ans>🔊 Hear it</button>` : ""}${furiBtn(c.sec !== "kanji" && hasKanji(c.answerHtml))}<button class="btn primary" data-next>Next →</button></div></div>` : "";
  app().innerHTML = `<div class="round">${head}${body}${fb}</div>`;
  if (c.kind === "pad") {
    if (!r.padWrap) { makePad($("#padHost"), c.cells, c.model); r.padWrap = $("#padHost").firstChild; if (c.noGhost) $(".pad-tools [data-a=ghost]").remove(); }
    else $("#padHost").appendChild(r.padWrap);
  }
}
function tileBad(c, chosen, k) { // compare with the closest correct order
  const got = chosen.map(x => x.t);
  const best = c.sent.alts.reduce((b, a) => { const n = a.filter((t, i) => t === got[i]).length; return n > b[0] ? [n, a] : b; }, [-1, c.sent.alts[0]])[1];
  return best[k] !== got[k];
}
function particleTip(p) {
  const tips = { は: "は marks the topic: what the sentence is about.", が: "が marks the subject, and the thing with すき / きらい / あります / います / できます.", を: "を marks what the action is done to ({食|た}べます, {飲|の}みます).", に: "に: where something exists or lives, or a destination.", で: "で: where an action happens.", と: "と: 'and' between nouns, or 'with' someone.", も: "も: 'also'. It replaces は / が / を.", の: "の connects nouns: わたしの いえ, たなの うえ.", には: "には: に + は. 'In (place), as for that...'" };
  return tips[p] ? `<div class="tip">${jp(tips[p])}</div>` : "";
}
function answer(ok) {
  const r = round, c = r.card; r.answered = true; r.lastOk = ok;
  if (ok) r.right++; else r.missed.push(c);
  (r.log = r.log || []).push({ sec: c.exSec || "", ok });
  record(c.id, c.sec, ok);
  if (!ok) noteMistake(c.id, c.sec, cardSnap(c), yourAnswer(c, r));
  if (c.kind === "flash") { r.i++; return nextCard(); }
  renderCard();
  if (c.answerAudio && (c.hideJP || !ok || c.sec === "listen") && S.settings.autoplay) speak(c.answerAudio);
}
function renderSummary() {
  const r = round; const pct = Math.round(100 * r.right / r.n);
  app().innerHTML = `<div class="round"><div class="card summary"><div class="big-score">${r.right}/${r.n}</div><div>${pct >= 90 ? "すごい！ Excellent!" : pct >= 70 ? "いいですね！ Nice work!" : "がんばって！ Keep going, the ones you missed will come back more often."}</div>
   ${r.exam ? `<table class="exscore">${uniq((r.log || []).map(l => l.sec)).map(sec => { const L = r.log.filter(l => l.sec === sec), k = L.filter(l => l.ok).length; return `<tr><td>${esc(sec)}</td><td><b>${k}/${L.length}</b></td><td>${k === L.length ? "✓" : k / L.length >= .5 ? "" : "review"}</td></tr>`; }).join("")}</table>` : ""}
   ${r.missed.length ? `<h3>Review these</h3><div class="review">${uniq(r.missed).map(c => `<div class="rev">${c.answerHtml}</div>`).join("")}</div>` : ""}
   <div class="row big-row"><button class="btn" data-quit>Back</button><button class="btn primary" data-again>Again </button></div></div></div>`;
}
function renderSettings() {
  app().innerHTML = `<header class="hero small"><h1>Settings</h1></header>
  <section class="card settings">
   <label class="setrow"><span>Falling cherry blossom petals <small>(background animation)</small></span><input type="checkbox" data-set="petals" ${S.settings.petals ? "checked" : ""}></label>
   <label class="setrow"><span>Auto-play audio</span><input type="checkbox" data-set="autoplay" ${S.settings.autoplay ? "checked" : ""}></label>
   <label class="setrow"><span>Include past verbs (〜ました) <small>(turn on when your class reaches them)</small></span><input type="checkbox" data-set="past" ${S.settings.past ? "checked" : ""}></label>
   <label class="setrow"><span>Speech speed</span><input type="range" min="0.5" max="1.2" step="0.05" value="${S.settings.rate}" data-rate><b id="rateVal">${S.settings.rate}</b></label>
   <label class="setrow"><span>Questions per round</span><select data-roundn>${[5, 10, 15, 20, 30].map(n => `<option ${n === S.settings.round ? "selected" : ""}>${n}</option>`).join("")}</select></label>
   <div class="setrow voices"><span>Japanese voice <small>(tap one to hear it and use it)</small></span></div>
   <div class="voice-list">${jaVoices.length ? jaVoices.map(v => `<button class="chip ${chosenVoice() === v ? "on" : ""}" data-voicepick="${esc(v.voiceURI)}">🔊 ${esc(voiceLabel(v))}</button>`).join("") : `<span class="muted">No Japanese voices found yet.</span>`}
     <button class="chip" data-voicereload>Reload voice list</button></div>
   <p class="muted small">Voices the iPad shares with this page: ${jaVoices.length ? jaVoices.map(v => esc(voiceLabel(v))).join(", ") : "none"}. If Otoya isn't here, the iPad isn't sharing it with web pages (see the tip below).</p>
   <div class="row"><button class="chip" data-say="こんにちは。わたしは Aです。">🔊 Test voice</button><button class="chip" data-audiocheck>Audio check</button></div>
   <div id="audioReport" class="muted"></div>
   ${hasSpeech ? "" : `<p class="warn">This browser has no speech. Listening drills need Safari or Chrome.</p>`}
   <p class="muted">Getting Otoya on iPad: <b>Settings → Accessibility → Spoken Content → Voices → Japanese → Otoya</b>, then download the <b>Enhanced</b> (or Premium) version and wait for it to finish. Then <b>restart the iPad</b> (Safari only picks up new voices after a restart), open this page, and come back here and tap Reload voice list.</p>
   <p class="muted">Kanji used so far: <span class="jp lg">${[...KANJI_LEARNED].join(" ")}</span>. Everything else is written in kana.</p>
   <p class="muted">Progress: <span id="sync"></span></p>
   <div class="row"><button class="btn bad" data-reset>Reset all progress</button></div>
  </section>`;
  updateSyncBadge();
}

/* ============ events ============ */
document.addEventListener("click", e => {
  const t = e.target.closest("button, [data-flip], .tab"); if (!t) return;
  const d = t.dataset;
  if (t.classList.contains("tab")) return nav(d.v);
  if (d.nav) return nav(d.nav);
  if (d.lesson) {
    if (d.lesson === "all") S.settings.lessons = Object.keys(LESSONS).map(Number);
    else { const n = +d.lesson; const L = S.settings.lessons; S.settings.lessons = L.includes(n) ? (L.length > 1 ? L.filter(x => x !== n) : L) : L.concat(n).sort(); }
    save(); document.querySelectorAll("[data-lesson]").forEach(b => b.classList.toggle("on", S.settings.lessons.includes(+b.dataset.lesson)));
    if ($("#extra") && $("#extra").innerHTML && view === "words") renderList();
    if (view === "read" && !(RD && RD.p)) renderReadMenu();
    return;
  }
  if (d.go === "mix") return startRound("Mixed practice", mixGen);
  if (d.furi !== undefined) { const on = document.body.classList.toggle("furi-on"); document.querySelectorAll(".furi-btn").forEach(b => { b.classList.toggle("on", on); b.textContent = on ? "Hide furigana" : "Show furigana"; }); return; }
  if (d.gojump) { const [v, g] = d.gojump.split(":"); nav(v); const el = document.getElementById(g); if (el) el.scrollIntoView(); return; }
  if (progressClick(d)) return;
  if (examClick(d)) return;
  if (readClick(d)) return;
  if (kgClick(d)) return;
  if (lcClick(d)) return;
  if (sceneClick(d)) return;
  if (talkClick(d)) return;
  if (d.bstyle) { S.settings.buildStyle = d.bstyle; save(); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
  if (d.jump) { const el = document.getElementById(d.jump); if (el) el.scrollIntoView({ behavior: "smooth" }); return; }
  if (d.scene) return startScene(d.scene === "mix" ? SCENES.filter(s => S.settings.lessons.includes(s.lesson)).map(s => s.key) : [d.scene], S.settings.buildStyle || "mixed");
  if (d.mode !== undefined) {
    const [gi, mi] = d.mode.split(":").map(Number), m = app()._sec.groups[gi].modes[mi];
    if (m.lc) return renderLCMenu();
    if (m.kg) return startKG(m.kg === "k");
    if (m.chart) return renderChart(); if (m.list) return renderList(); if (m.cheat) return renderCheat();
    return startRound(m.t, () => GEN[m.g](m.o || {}));
  }
  if (d.say) return speak(d.say);
  if (d.voicepick !== undefined) { S.settings.voice = d.voicepick; save(); speak("こんにちは。わたしの こえは どうですか。"); return renderSettings(); }
  if (d.voicereload !== undefined) { loadVoices(); setTimeout(() => { loadVoices(); renderSettings(); }, 400); return; }
  if (d.audiocheck !== undefined) {
    speak("テスト");
    setTimeout(() => {
      loadVoices();
      const ok = audioLog.started > 0;
      $("#audioReport").innerHTML = `Speech available: <b>${hasSpeech ? "yes" : "no"}</b> · Japanese voices found: <b>${jaVoices.length}</b> · Sounds started: <b>${audioLog.started}/${audioLog.tries}</b>${audioLog.errors.length ? ` · Errors: <b>${esc(uniq(audioLog.errors).join(", "))}</b>` : ""}<br>${ok ? "✓ The page is playing speech. If you still hear nothing, check the volume and that Silent Mode is off (Control Centre → bell icon)." : !hasSpeech ? "✗ This browser has no speech engine. Open the page in Safari." : jaVoices.length === 0 ? "✗ No Japanese voice found. Add one in iPad Settings → Accessibility → Spoken Content → Voices → Japanese, or open the page in Safari." : "✗ Speech was blocked. Try opening the page in Safari instead of the Claude app."}`;
    }, 1500);
    return;
  }
  if (d.chart) { document.querySelectorAll("[data-chart]").forEach(b => b.classList.toggle("on", b === t)); document.querySelectorAll(".kc").forEach(b => { const h = b.dataset.say; b.innerHTML = d.chart === "h" ? `<span class="jp">${h}</span><small class="jp">${hiraToKata(h)}</small>` : `<span class="jp">${hiraToKata(h)}</span><small class="jp">${h}</small>`; }); return; }
  if (d.reset !== undefined) { if (t.dataset.confirm) { S = structuredClone(DEFAULT); save(); render(); } else { t.dataset.confirm = "1"; t.textContent = "Tap again to confirm reset"; } return; }
  if (!round) return;
  const r = round, c = r.card;
  if (d.quit !== undefined) { const fp = round && round.fromProgress; round = null; if (fp) view = "progress"; return render(); }
  if (d.again !== undefined) return r.queue ? startQueue(r.title, r.queue.map(x => JSON.parse(JSON.stringify(x)))) : startRound(r.title, r.gen);
  if (d.play !== undefined) return c.audioLines ? speakLines(c.audioLines) : speak(c.audio);
  if (d.slow !== undefined) return c.audioLines ? speakLines(c.audioLines, Math.max(.5, S.settings.rate - .3)) : speak(c.audio, Math.max(.5, S.settings.rate - .3));
  if (d.bsel !== undefined && !r.answered) { const [bi, oi] = d.bsel.split(":").map(Number); r.bsel[bi] = oi; return renderCard(); }
  if (d.bcheck !== undefined && !r.answered) { const ok = c.blanks.every((b, bi) => b.opts[r.bsel[bi]] === b.ans); return answer(ok); }
  if (d.playAns !== undefined) return speak(c.answerAudio);
  if (d.en !== undefined) { r.showEn = !r.showEn; return renderCard(); }
  if (d.flip !== undefined) { if (!r.flipped) { r.flipped = true; renderCard(); if (c.audio && S.settings.autoplay && c.front.includes("en-big")) speak(c.audio); } return; }
  if (d.self !== undefined) { r.revealed = false; return answer(d.self === "1"); }
  if (d.reveal !== undefined) { r.revealed = true; return renderCard(); }
  if (d.opt !== undefined && !r.answered) { r.choice = +d.opt; return answer(!!c.options[+d.opt].ok); }
  if (d.next !== undefined) { r.i++; r.tileState = null; r.revealed = false; return nextCard(); }
  if (d.pickt !== undefined) { const ts = r.tileState; ts.chosen.push(ts.pool.splice(+d.pickt, 1)[0]); return renderCard(); }
  if (d.unpick !== undefined) { const ts = r.tileState; ts.pool.push(ts.chosen.splice(+d.unpick, 1)[0]); return renderCard(); }
  if (d.hint !== undefined) { // move the next correct tile into place
    const ts = r.tileState, target = c.sent.tiles;
    let k = 0; while (k < ts.chosen.length && ts.chosen[k].t === target[k]) k++;
    ts.pool.push(...ts.chosen.splice(k)); const j = ts.pool.findIndex(x => x.t === target[k]); if (j >= 0) ts.chosen.push(ts.pool.splice(j, 1)[0]);
    r.hinted = true; return renderCard();
  }
  if (d.check !== undefined) {
    const got = r.tileState.chosen.map(x => x.t).join("|");
    const ok = c.sent.alts.some(a => a.join("|") === got);
    return answer(ok);
  }
});
document.addEventListener("change", e => {
  const t = e.target, d = t.dataset;
  if (d.set) { S.settings[d.set] = t.checked; save(); if (d.set === "petals") petals(); }
  if (d.roundn !== undefined) { S.settings.round = +t.value; save(); }
  if (d.voice !== undefined) { S.settings.voice = t.value; save(); }
});
document.addEventListener("input", e => { if (e.target.dataset.rate !== undefined) { S.settings.rate = +e.target.value; $("#rateVal").textContent = e.target.value; save(); } });

/* ============ boot ============ */
document.body.insertAdjacentHTML("beforeend", `<nav class="tabs">
  <button class="tab on" data-v="home"><span class="jp">ホーム</span><small>Home</small></button>
  ${SECTIONS.map(s => `<button class="tab" data-v="${s.key}"><span class="jp">${s.jp}</span><small>${s.en.replace(" & ", " &amp; ").replace("Sentences &amp; Conversation", "Sentences").replace("Listening &amp; Talk", "Listen &amp; Talk")}</small></button>`).join("")}
  <button class="tab" data-v="settings"><span class="jp">せってい</span><small>Settings</small></button></nav>`);
function petals() { // gentle falling petals, off unless turned on in Settings
  let box = $("#petals"); if (box) box.remove();
  if (!S.settings.petals) return;
  box = document.createElement("div"); box.id = "petals";
  box.innerHTML = Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 7.3 + Math.random() * 6) % 100}%;animation-duration:${14 + Math.random() * 12}s;animation-delay:${-Math.random() * 25}s;transform:scale(${.6 + Math.random() * .7})"></i>`).join("");
  document.body.prepend(box);
}
petals();
render();
setTimeout(syncInit, 50);
setTimeout(capInit, 60);
