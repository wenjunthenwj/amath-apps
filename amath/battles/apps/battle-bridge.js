/* Math Battles bridge for the A Math apps.
   Does nothing unless the page URL has ?mb=1. When active it:
   - seeds Math.random from ?seed= (mulberry32) so every player gets the same question,
   - makes Date.now a fake clock (apps that mix the time into a seed stay deterministic),
   - swaps localStorage for an in-memory store (students' saved progress is never touched),
   - hides the app chrome and every "show answer / new question / test" button,
   - opens the section (?tab=) and level (?mode=) asked for,
   - locks the app for a few seconds after each wrong answer (?cd=first,add,max seconds) so guessing is slow,
   - reports progress to the parent page: {mb:true,type:'progress',done,total},
     {mb:true,type:'done'} when the question is finished, {mb:true,type:'out'} when the
     player can no longer finish it (e.g. used up their tries). */
(function () {
  var Q = new URLSearchParams(location.search);
  if (Q.get('mb') !== '1') return;
  var SEED = (parseInt(Q.get('seed'), 10) || 1) >>> 0, TAB = Q.get('tab') || '', MODE = Q.get('mode') || '';
  var APP = (location.pathname.split('/').pop() || '').replace(/\.html?$/, '').toLowerCase();

  /* 1. deterministic randomness */
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  Math.random = mulberry32(SEED);
  var clock = 1767225600000; /* 2026-01-01, then +1 ms per call */
  Date.now = function () { return clock += 1; };

  /* 2. in-memory storage */
  var mem = {}, listeners = [];
  var fake = {
    getItem: function (k) { k = String(k); return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
    setItem: function (k, v) { k = String(k); mem[k] = String(v); listeners.forEach(function (f) { try { f(k, mem[k]); } catch (e) {} }); },
    removeItem: function (k) { delete mem[String(k)]; },
    clear: function () { mem = {}; },
    key: function (i) { return Object.keys(mem)[i] || null; },
    get length() { return Object.keys(mem).length; }
  };
  try { Object.defineProperty(window, 'localStorage', { value: fake, configurable: true }); } catch (e) {}
  try { Object.defineProperty(window, 'sessionStorage', { value: fake, configurable: true }); } catch (e) {}

  var G = function (expr) { try { return (0, eval)(expr); } catch (e) { return undefined; } }; /* reads the app's top-level let/const */
  var $ = function (s) { return document.querySelector(s); };
  var click = function (s) { var b = typeof s === 'string' ? $(s) : s; if (b) { BYPASS = true; try { b.click(); } finally { BYPASS = false; } } return !!b; };
  var sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
  var COMMON_HIDE = '#tabs,#levels,header.top,header.top *,.newq,#next,#bTest,.testbtn,#testBar,#testPick,#testResult,#reset,.foot';

  /* 3. per-app settings: start() opens the section/level, prog() reads progress, hide/block list buttons */
  var STAGED = function (stateName) { /* apps with S.Q.parts[].stages[] + S.pi/S.si/S.done */
    return function () { var S = G(stateName); if (!S || !S.Q) return null;
      var ps = S.Q.parts || [], tot = sum(ps.map(function (p) { return p.stages.length; }));
      var dn = S.done ? tot : sum(ps.slice(0, S.pi).map(function (p) { return p.stages.length; })) + S.si;
      return { done: dn, total: tot, fin: !!S.done }; };
  };
  var CFG = {
    binomial: {
      start: function () { click('#tabs [data-tab="' + TAB + '"]'); click('#levels [data-l="' + MODE + '"]'); },
      prog: STAGED('S'), paper: '#qcard', wrongs: function () { var S = G('S'); return S ? S.wrong : 0; },
      hide: '[data-act="new"],[data-act="show"]', block: '[data-act="new"],[data-act="show"],#next'
    },
    logarithms: {
      start: function () { click('#tabs [data-tab="' + TAB + '"]'); click('#levels [data-l="' + MODE + '"]'); },
      prog: STAGED('S'), paper: '#qcard', wrongs: function () { var S = G('S'); return S ? S.wrong : 0; },
      hide: '[data-act="new"],[data-act="show"]', block: '[data-act="new"],[data-act="show"],#next'
    },
    discriminant: {
      start: function () { click('#tabs [data-tab="' + TAB + '"]'); click('#levels [data-l="' + MODE + '"]'); },
      prog: function () { var S = G('S'); if (!S || !S.q) return null; var t = S.q.stages.length; return { done: Math.min(S.si, t), total: t, fin: S.si >= t }; },
      paper: '#qcard', hide: '#showme,#again', block: '#showme,#again,#next'
    },
    partialfractions: {
      start: function () { click('#tabs [data-tab="' + TAB + '"]'); if (TAB !== 'mixed') click('#levels [data-l="' + MODE + '"]'); },
      prog: function () { var S = G('S'); if (!S || !S.q || !S.steps) return null; var t = S.steps.length - 1; return { done: Math.min(S.si, t), total: t, fin: S.steps[S.si] === 'done' }; },
      paper: '#qcard', hide: '#again', block: '#again,#next'
    },
    polynomials: {
      start: function () { click('#tabs [data-tab="' + TAB + '"]'); if (TAB !== 'div') click('#levels [data-l="' + MODE + '"]'); },
      prog: function () { var S = G('S'); if (!S || !S.q) return null; var t = S.q.stages.length; return { done: S.done ? t : S.si, total: t, fin: !!S.done }; },
      paper: '#qcard', hide: '#bar,[data-act="show"],#tNextBtn', block: '[data-act="show"],#next,#bTest'
    },
    rates: {
      start: function () { click('[data-mode="' + MODE + '"]'); },
      prog: function () { var g = G('G'); if (!g) return null; return { done: g.solved ? 4 : g.step, total: 4, fin: !!g.solved }; },
      paper: '#paper', hide: '[data-act="next"],[data-act="reveal"],[data-act="treveal"],[data-act="showchain"]',
      block: '[data-act="next"],[data-act="reveal"],[data-act="treveal"],[data-act="showchain"],[data-mode]'
    },
    linearlaw: {
      start: function () { click(TAB === 'nograph' ? '#t-nog' : '#t-graph'); click('[data-mode="' + (MODE || 'mix') + '"]'); },
      prog: function () { var S = G('S'), q = G('Q'); if (!S || !q) return null;
        var t = (S.nog ? 2 : 4) + (q.extra ? 1 : 0), fin = !!$('.finish');
        var d = document.querySelectorAll('section.step.done').length; return { done: fin ? t : Math.min(d, t - 1), total: t, fin: fin }; },
      paper: '#qcard', hide: '[id^="ans"],#newq,#nextq,#tShow,#tHint', block: '[id^="ans"],#newq,#nextq,#tShow,[data-mode],[data-task]'
    },
    triggraphs: {
      start: function () { var p = TAB.split('-'); click('[data-fam="' + p[0] + '"]'); click('[data-mode="' + (p[1] || 'A') + '"]'); click('[data-l="' + MODE + '"]'); },
      prog: function () { var S = G('S'); if (!S || !S.st) return null; var t = S.st.steps.length - 1; return { done: S.st.done ? t : Math.min(S.st.i, t), total: t, fin: !!S.st.done }; },
      paper: '#qcard', hide: '[data-act="next"],[data-act="show"],.seg.mode,.seg.lvl', block: '[data-act="next"],[data-act="show"],[data-fam],[data-mode],[data-l]'
    },
    calculus: {
      start: function () { var p = TAB.split('.'), lv = { easy: 0, medium: 1, hard: 2 }[MODE]; if (window.__mbCalc) window.__mbCalc.go(p[0], p[1], lv == null ? 0 : lv); },
      prog: function () { if (!window.__mbCalc) return null; var s = window.__mbCalc.get(), T = s.T.filter(function (x) { return !x.b.msg; }); if (!T.length) return null;
        var t = sum(T.map(function (x) { return x.b.steps.length; })), d = sum(T.map(function (x) { return Math.min(x.i, x.b.steps.length); }));
        return { done: d, total: t, fin: !!s.qDone || !!$('#work .card.ans') }; },
      wrongs: function () { if (!window.__mbCalc) return 0; return sum(window.__mbCalc.get().T.map(function (x) { return x.err || 0; })); },
      paper: '#qd', hide: '.solbar,.rev,#go,.topic,#menu,#lv', block: '.solbar,.sol,.rev,#go,#md,#mi,#me,#lv button'
    },
    circles: {
      start: function () {
        if (TAB === 'proof') { click('#tabProof'); var L = { easy: '#pL1', medium: '#pL2', hard: '#pL3' }[MODE] || '#pL2'; click(L); }
        else { click('#mMixed'); click(MODE === 'hard' ? '#dHard' : '#dEasy'); }
      },
      prog: function () {
        if (TAB === 'proof') { var p = PROOF && PROOF(); if (!p || !p.pr) return null; var t = (p.pr.sol || []).length || 1;
          return { done: p.proved ? t : Math.min(p.steps.length, t - 1), total: t, fin: !!p.proved, out: !!p.shown }; }
        var d = DRILL && DRILL(); if (!d || !d.sc) return null; var need = d.sc.all ? d.sc.need : 1, f = d.sc.all ? d.found.length : 0;
        var fin = d.phase === 'done' && !d.revealed && !(d.mistakes >= 3 && d.sc.all && f < need);
        return { done: fin ? need : f, total: need, fin: fin, out: d.phase === 'done' && !fin }; },
      wrongs: function () { if (TAB === 'proof') { var p = PROOF && PROOF(); return p ? p.mistakes : 0; } var d = DRILL && DRILL(); return d ? (d.mistakes || 0) + (d.attempt > 1 ? 1 : 0) : 0; },
      paper: '#given,#ask,#pGiven,#pGoal',
      hide: '#tabDrill,#tabProof,#diffBox,#bTestMe,#bShow,#bRedo,#bNext,#bNextThm,#mStay,#mMixed,#map,.mapHead,#bPShow,#bPRedo,#bPNew,#bPNext,.notest',
      block: '#bShow,#bRedo,#bNext,#bNextThm,#bPShow,#bPRedo,#bPNew,#bPNext,#map button,#mStay,#mMixed,#dEasy,#dHard,#tabDrill,#tabProof'
    },
    trig: {
      pre: function () { var lv = (MODE || 'easy')[0], c = { prove: 'p', solve: 's', tri: 't', rform: 'r', exam: 'x' }[TAB] || 'p';
        var sd = 1000 + (SEED % 9000); try { history.replaceState(null, '', location.pathname + location.search + '#' + (TAB || 'prove') + '-' + lv + '-' + sd); } catch (e) {}
        listeners.push(function (k, v) { if (k === 'triglab:done') { try { if (JSON.parse(v).indexOf(c + '-' + lv + '-' + sd) >= 0) TRIGDONE = true; } catch (e) {} } }); },
      start: function () {},
      prog: function () { var st = $('#stage'); if (!st || !st.children.length) return null; var t = 1, d = 0;
        var parts = st.querySelectorAll('.parts > .part');
        if (parts.length) { t = parts.length; d = st.querySelectorAll('.parts > .part.complete').length; }
        else { var pg = st.querySelector('.sr-top .prog'), m = pg && /(\d+)\s+of\s+(\d+)/.exec(pg.textContent);
          if (m) { t = +m[2]; d = +m[1] - 1; } else { d = Math.max(0, st.querySelectorAll('.prove .side .line').length - 2); t = d + 1; } }
        return { done: TRIGDONE ? t : Math.min(d, t - 1), total: t, fin: TRIGDONE }; },
      paper: '#stage .task,#stage .paper-head,#stage .story,#stage .rintro,#picker-current',
      hide: '#test-btn,#picker,#plist,[data-act="model"],[data-act="tskip"],.gen-box,.qbar .grow ~ *,.qcode,.qstats,.again,[data-solve],.solve-btn,.model,.t-cont',
      block: '#test-btn,#picker,#plist,[data-act="model"],[data-act="tskip"],.gen-box button,.again,#tabs .tab,[data-solve],.solve-btn,.qbar button'
    }
  };
  var TRIGDONE = false, DRILL = null, PROOF = null, BYPASS = false, ready = false;
  window.__drillHook = function (f) { DRILL = f; };
  window.__proofHook = function (f) { PROOF = f; };
  var C = CFG[APP] || { start: function () {}, prog: function () { return null; }, hide: '', block: '' };
  if (C.pre) C.pre();

  /* 4. hide chrome + block reveal/skip buttons */
  var css = document.createElement('style');
  css.textContent = (COMMON_HIDE + (C.hide ? ',' + C.hide : '')).split(',').map(function (s) { return s.trim(); }).filter(Boolean).join(',\n') + '{display:none!important}' +
    'body{padding-top:0!important}html,body{scroll-behavior:auto!important}';
  (document.head || document.documentElement).appendChild(css);
  var BLOCK = '#newq,#testbtn,#tbar,#tend,#reset,#next,#bTest,#test-btn,#tabs button,#levels button' + (C.block ? ',' + C.block : '');
  document.addEventListener('click', function (e) {
    if (BYPASS) return;
    var t = e.target && e.target.closest && e.target.closest(BLOCK);
    if (t) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  /* 4b. anti-spam cooldown: after a wrong answer the app is locked for a few seconds (longer each time) */
  var CDV = (Q.get('cd') || '4,2,15').split(',').map(Number), CD_FIRST = CDV[0] || 0, CD_ADD = CDV[1] || 0, CD_MAX = CDV[2] || 15;
  var cool = { n: 0, until: 0, last: 0, t: null }, ov = null, lastWr = null, vetoAt = -1e9, seenKeys = {}, lastText = new WeakMap();
  var WRONG = ['bad', 'badc', 'wrong'], NOTWRONG = /fill (in )?(every|all|each|the|both)|(could ?n[o']t|can'?t|cannot|unable to) (be )?read|is empty|empty box|first\.?$|nothing (is )?selected|^(tap|click|drag|type|enter|choose|pick|select|fill|put|place|plot|draw|mark|write)\b/i;
  var validation = function (t) { return NOTWRONG.test(t) || NOTWRONG.test(t.replace(/^[^:]{0,40}:\s*/, '')); };
  var isWrongEl = function (el) { return el && el.nodeType === 1 && el.classList && WRONG.some(function (c) { return el.classList.contains(c); }); };
  var vis = function (el) { return el.getClientRects().length > 0; };
  var txt = function (el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); };
  function coolOv() {
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'mbCool';
      ov.setAttribute('style', 'position:fixed;inset:0;z-index:2147483647;background:rgba(240,242,248,.35);cursor:not-allowed;display:none');
      ov.innerHTML = '<div style="position:fixed;left:50%;top:14px;transform:translateX(-50%);background:#2a2230;color:#fff;font:800 16px/1.4 Nunito,system-ui,sans-serif;padding:10px 18px;border-radius:12px;box-shadow:0 4px 0 rgba(0,0,0,.3);text-align:center;max-width:90vw">⏳ Not quite. Read the feedback, then try again in <b id="mbCoolN"></b>s</div>';
      document.body.appendChild(ov);
    }
    return ov;
  }
  function tickCool() {
    var left = Math.ceil((cool.until - performance.now()) / 1000), o = coolOv();
    if (left <= 0) { o.style.display = 'none'; clearInterval(cool.t); cool.t = null; return; }
    o.style.display = 'block'; o.querySelector('#mbCoolN').textContent = left;
  }
  function wrongHit() {
    if (!CD_FIRST || !ready) return;
    var now = performance.now();
    if (now - cool.last < 900 || now < cool.until) return;
    var secs = Math.min(CD_MAX, CD_FIRST + CD_ADD * cool.n);
    cool.n++; cool.last = now; cool.until = now + secs * 1000;
    post({ mb: true, type: 'cool', secs: secs, n: cool.n });
    tickCool(); if (!cool.t) cool.t = setInterval(tickCool, 200);
  }
  window.__mbCool = function () { return { n: cool.n, cooling: performance.now() < cool.until }; };
  ['keydown', 'keypress', 'pointerdown', 'mousedown', 'touchstart', 'click', 'input', 'beforeinput', 'paste', 'drop'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (performance.now() < cool.until) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  });
  function scanWrong(muts) {
    if (!ready) return;
    var hit = false, veto = false, now0 = performance.now();
    var consider = function (el, transition) {
      if (!isWrongEl(el) || (ov && ov.contains(el)) || !vis(el)) return;
      if ((el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') && !String(el.value || '').trim()) return;
      var t = txt(el); if (t && validation(t)) { lastText.set(el, t); veto = true; return; }
      if (transition) { hit = true; lastText.set(el, t); return; }
      if (lastText.has(el)) { if (lastText.get(el) !== t) { lastText.set(el, t); if (t) hit = true; } return; }
      lastText.set(el, t);
      var key = el.tagName + '.' + el.className + '|' + t.slice(0, 80);
      if (!seenKeys[key]) { seenKeys[key] = 1; hit = true; }
    };
    muts.forEach(function (m) {
      if (m.type === 'attributes') { var was = (m.oldValue || '').split(/\s+/); consider(m.target, !WRONG.some(function (c) { return was.indexOf(c) >= 0; })); }
      else {
        var tg = m.target.nodeType === 1 ? m.target : m.target.parentElement;
        for (var e = tg; e && e !== document.body; e = e.parentElement) if (isWrongEl(e)) { consider(e, false); break; }
        if (m.addedNodes) [].forEach.call(m.addedNodes, function (n) { if (n.nodeType !== 1) return; consider(n, false); [].forEach.call(n.querySelectorAll('.bad,.badc,.wrong'), function (x) { consider(x, false); }); });
      }
    });
    if (veto) { hit = false; vetoAt = now0; }
    if (C.wrongs) { var w = 0; try { w = +C.wrongs() || 0; } catch (e) {} if (lastWr != null && w > lastWr && !veto && now0 - vetoAt > 600) hit = true; lastWr = w; }
    if (hit) wrongHit();
  }
  function primeWrong() { [].forEach.call(document.querySelectorAll('.bad,.badc,.wrong'), function (el) { var t = txt(el); lastText.set(el, t); seenKeys[el.tagName + '.' + el.className + '|' + t.slice(0, 80)] = 1; }); if (C.wrongs) { try { lastWr = +C.wrongs() || 0; } catch (e) {} } }

  /* 5. report progress */
  var post = function (m) { try { parent.postMessage(m, '*'); } catch (e) {} };
  var last = '', sentDone = false, sentOut = false;
  function report() {
    if (!ready) return;
    var p = null; try { p = C.prog(); } catch (e) { p = null; }
    if (!p) return;
    var key = p.done + '/' + p.total;
    if (key !== last && p.total > 0) { last = key; post({ mb: true, type: 'progress', done: p.done, total: p.total }); }
    if (p.fin && !sentDone) { sentDone = true; post({ mb: true, type: 'done' }); }
    else if (p.out && !p.fin && !sentOut) { sentOut = true; post({ mb: true, type: 'out' }); }
  }
  window.__mbReport = report;
  window.__mbPaper = function () { return [].map.call(document.querySelectorAll(C.paper || '#qcard'), function (e) { return e.textContent.replace(/\s+/g, ' ').trim(); }).join(' | '); };
  function boot() {
    setTimeout(function () {
      try { C.start(); } catch (e) { console.error('mb start', e); }
      try { window.scrollTo(0, 0); } catch (e) {}
      ready = true; post({ type: 'ready', mb: true });
      report();
      primeWrong();
      new MutationObserver(function (muts) { scanWrong(muts); report(); }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'hidden'] });
      setInterval(report, 400);
    }, 0);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* Look back: a finished step keeps its question, options and pictures (same lookback.js as the main apps). */
(function () {
  var me = document.currentScript, lb = document.createElement('script');
  lb.src = me && me.src ? new URL('lookback.js', me.src).href : 'lookback.js'; lb.defer = true;
  (document.head || document.documentElement).appendChild(lb);
})();
