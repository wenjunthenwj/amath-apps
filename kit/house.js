/* House kit shared by every A Math app: header, numbered tabs, Explore in every tab, progress bar, cheat sheet.
   Built into each app by kit/build.py. Edit here, then run the build. */
window.KH = (function () {
  'use strict';
  /* ---------- maths: a small TeX subset to HTML ---------- */
  var SYM = { times: '×', div: '÷', le: '≤', ge: '≥', ne: '≠', pm: '±', mp: '∓', to: '→', Rightarrow: '⇒', Leftrightarrow: '⇔', cdot: '·', approx: '≈', equiv: '≡', infty: '∞', angle: '∠', circ: '°', in: '∈', ldots: '…', cdots: '⋯', perp: '⟂', parallel: '//', triangle: '△', qquad: '\u2003\u2003', quad: '\u2003', ',': '\u2009', ' ': ' ', '%': '%', sum: '∑', int: '∫', '{': '{', '}': '}' };
  var GRK = { alpha: 'α', beta: 'β', theta: 'θ', pi: 'π', Delta: 'Δ', lambda: 'λ' }, FN = ['log', 'ln', 'lg', 'sin', 'cos', 'tan', 'max', 'min'];
  function T(src) {
    var s = String(src), i = 0;
    function grp() { if (s[i] === ' ') i++; if (s[i] === '{') { i++; var r = run('}'); i++; return r; } if (s[i] === '\\') return atom(); return chr(s[i++]); }
    function raw() { var d = 1, st = ++i; while (i < s.length) { if (s[i] === '{') d++; if (s[i] === '}' && !--d) break; i++; } return s.slice(st, i++); }
    function chr(c) {
      if (c === '-') return '−'; if (c === "'") return '′'; if (c === '<') return '&lt;'; if (c === '>') return '&gt;'; if (c === '&') return '&amp;';
      return /[a-zA-Z]/.test(c) ? '<i>' + c + '</i>' : c;
    }
    function atom() {
      i++; var m = /^[a-zA-Z]+/.exec(s.slice(i)), w = m ? m[0] : s[i];
      if (/^c[1-4]?$/.test(w) && /[1-4]/.test(s[i + 1])) { var n = s[i + 1]; i += 2; return '<span class="c' + n + '">' + grp() + '</span>'; }
      i += w.length;
      if (w === 'frac') { var a = grp(), b = grp(); return '<span class="kfr"><span>' + a + '</span><span>' + b + '</span></span>'; }
      if (w === 'binom') { var p = grp(), q = grp(); return '<span class="kbin"><b>(</b><span><span>' + p + '</span><span>' + q + '</span></span><b>)</b></span>'; }
      if (w === 'sqrt') { var ix = ''; if (s[i] === '[') { var e = s.indexOf(']', i); ix = '<sup>' + s.slice(i + 1, e) + '</sup>'; i = e + 1; } return '<span class="krt">' + ix + '<svg viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12.5L2.2 11L5.4 19L10 .4" fill="none" stroke="currentColor" stroke-width="1.3" vector-effect="non-scaling-stroke"/></svg><span><span>' + grp() + '</span></span></span>'; }
      if (w === 'text') return '<span class="tx">' + raw() + '</span>';
      if (w === 'left' || w === 'right') return '';
      if (FN.indexOf(w) >= 0) return (/[\w)}]\s*$/.test(s.slice(0, i - w.length - 1)) ? '\u2009' : '') + w + (/^\s*[_^(]/.test(s.slice(i)) ? '' : '\u2009');
      if (GRK[w]) return w === 'pi' || w === 'Delta' ? GRK[w] : '<i>' + GRK[w] + '</i>';
      return SYM[w] !== undefined ? (/^(times|div|le|ge|ne|pm|to|Rightarrow|Leftrightarrow|approx|equiv|in|perp)$/.test(w) ? ' ' + SYM[w] + ' ' : SYM[w]) : w;
    }
    function run(end) {
      var o = '';
      while (i < s.length && s[i] !== end) {
        var c = s[i];
        if (c === '\\') o += atom();
        else if (c === '^') { i++; o += '<sup>' + grp() + '</sup>'; }
        else if (c === '_') { i++; o += '<sub>' + grp() + '</sub>'; }
        else if (c === '{') o += grp();
        else if (c === ' ') i++;
        else {
          i++;
          var bin = /[=+\-<>]/.test(c) && /\S/.test(s.slice(0, i - 1)) && !/([=+\-<>({,|]|\\(times|le|ge|pm|Rightarrow|approx|equiv|ne|to|quad|qquad|div|cdot|[ ,]))\s*$/.test(s.slice(0, i - 1));
          o += bin || c === '=' ? ' ' + chr(c) + ' ' : chr(c);
        }
      }
      return o;
    }
    return '<span class="km">' + run() + '</span>';
  }
  /* text with $maths$ inside */
  function M(t) { return String(t).replace(/\$([^$]+)\$/g, function (_, x) { return T(x); }); }
  /* numbers for TeX: n(3) term(2,'x') poly */
  function r2(v, d) { var p = Math.pow(10, d === undefined ? 2 : d); v = Math.round(v * p) / p; return Object.is(v, -0) ? 0 : v; }
  function sf(v, n) { return v === 0 ? '0' : String(+v.toPrecision(n || 3)); }
  function sg(v) { return (v < 0 ? '-' : '+') + Math.abs(r2(v)); }                 // signed constant: +3
  function co(v, x, first) { v = r2(v); if (!v) return ''; var a = Math.abs(v); return (v < 0 ? '-' : first ? '' : '+') + (a === 1 && x ? '' : a) + x; }
  function poly(cs, x) { x = x || 'x'; var o = '', n = cs.length - 1; cs.forEach(function (c, k) { var p = n - k; o += co(c, p === 0 ? '' : p === 1 ? x : x + '^' + p, !o); }); return o || '0'; }
  function br(x, a) { return a === 0 ? x : '(' + x + sg(-a) + ')'; }                  // (x - a)

  /* ---------- graph helper ---------- */
  var B = '#1D4ED8', O = '#C2410C', Gn = '#15803D', P = '#7C3AED', INK = '#14243A', SOFT = '#56657D';
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/-/g, '−'); }
  function svgT(t) { return esc(t).replace(/\^\{?([^}\s]+?)\}?(?=$|[\s,)+=−])/g, '<tspan dy="-6" font-size=".72em">$1</tspan><tspan dy="6">\u200b</tspan>').replace(/(^|[^a-zA-Z])([a-zA-Z])(?![a-zA-Z<])/g, '$1<tspan class="mt">$2</tspan>'); }
  function plot(o) {
    var W = o.W || 600, H = o.H || 440, m = 16, x0 = o.x[0], x1 = o.x[1], y0 = o.y[0], y1 = o.y[1], s = '', id = 'kc' + (plot.n = (plot.n || 0) + 1);
    var g = { X: function (x) { return m + (x - x0) / (x1 - x0) * (W - 2 * m); }, Y: function (y) { return H - m - (y - y0) / (y1 - y0) * (H - 2 * m); } };
    g.raw = function (h) { s += h; return g; };
    g.axes = function (sx, sy, lx, ly) {
      sx = sx || 1; sy = sy || 1; var x, y, t = '';
      for (x = Math.ceil(x0 / sx) * sx; x <= x1 + 1e-9; x += sx) { s += '<path d="M' + g.X(x) + ' ' + m + 'V' + (H - m) + '" stroke="#E3E9F1"/>'; if (Math.abs(x) > 1e-9) t += '<text x="' + g.X(x) + '" y="' + (g.Y(0) + 16) + '" font-size="12" text-anchor="middle" fill="' + SOFT + '">' + esc(r2(x)) + '</text>'; }
      for (y = Math.ceil(y0 / sy) * sy; y <= y1 + 1e-9; y += sy) { s += '<path d="M' + m + ' ' + g.Y(y) + 'H' + (W - m) + '" stroke="#E3E9F1"/>'; if (Math.abs(y) > 1e-9) t += '<text x="' + (g.X(0) - 7) + '" y="' + (g.Y(y) + 4) + '" font-size="12" text-anchor="end" fill="' + SOFT + '">' + esc(r2(y)) + '</text>'; }
      s += '<path d="M' + m + ' ' + g.Y(0) + 'H' + (W - m) + 'M' + g.X(0) + ' ' + m + 'V' + (H - m) + '" stroke="' + INK + '" stroke-width="1.6"/>' + t +
        '<text class="mt" x="' + (W - m - 4) + '" y="' + (g.Y(0) - 8) + '" font-size="17" text-anchor="end">' + (lx || 'x') + '</text><text class="mt" x="' + (g.X(0) + 9) + '" y="' + (m + 13) + '" font-size="17">' + (ly || 'y') + '</text>';
      return g;
    };
    g.f = function (fn, c, o2) {
      o2 = o2 || {}; var d = '', pen = false, a = o2.from === undefined ? x0 : Math.max(x0, o2.from), b = o2.to === undefined ? x1 : Math.min(x1, o2.to), N = 320, lim = (y1 - y0) * 3, pv = null;
      for (var k = 0; k <= N; k++) { var x = a + (b - a) * k / N, y = fn(x); if (!isFinite(y) || y > y1 + lim || y < y0 - lim || (pv !== null && Math.abs(y - pv) > (y1 - y0) * 2.5)) { pen = false; pv = isFinite(y) ? y : null; continue; } d += (pen ? 'L' : 'M') + g.X(x).toFixed(1) + ' ' + g.Y(y).toFixed(1); pen = true; pv = y; }
      s += '<path clip-path="url(#' + id + ')" d="' + d + '" fill="none" stroke="' + (c || B) + '" stroke-width="' + (o2.w || 3) + '"' + (o2.dash ? ' stroke-dasharray="7 6"' : '') + (o2.op ? ' opacity="' + o2.op + '"' : '') + ' stroke-linecap="round"/>'; return g;
    };
    g.seg = function (a, b, c, d, col, dash, w) { s += '<path clip-path="url(#' + id + ')" d="M' + g.X(a) + ' ' + g.Y(b) + 'L' + g.X(c) + ' ' + g.Y(d) + '" stroke="' + (col || INK) + '" stroke-width="' + (w || 2) + '" fill="none"' + (dash ? ' stroke-dasharray="6 5"' : '') + ' stroke-linecap="round"/>'; return g; };
    g.rect = function (a, b, c, d, col, op) { s += '<rect x="' + g.X(Math.min(a, c)) + '" y="' + g.Y(Math.max(b, d)) + '" width="' + Math.abs(g.X(c) - g.X(a)) + '" height="' + Math.abs(g.Y(d) - g.Y(b)) + '" fill="' + col + '" opacity="' + (op || .18) + '"/>'; return g; };
    g.dot = function (x, y, col, lab, o2) {
      o2 = o2 || {}; if (x < x0 - 1e-9 || x > x1 + 1e-9 || y < y0 - 1e-9 || y > y1 + 1e-9) return g; var X = g.X(x), Y = g.Y(y);
      if (o2.kx || o2.ky || o2.ka) s += '<g class="kdrag" data-ka="' + (o2.ka || '') + '" data-kx="' + (o2.kx || '') + '" data-ky="' + (o2.ky || '') + '"><circle cx="' + X + '" cy="' + Y + '" r="22" fill="' + (col || B) + '" opacity=".16"/><circle cx="' + X + '" cy="' + Y + '" r="9" fill="' + (col || B) + '" stroke="#fff" stroke-width="2.5"/></g>';
      else s += '<circle cx="' + X + '" cy="' + Y + '" r="' + (o2.r || 6) + '" fill="' + (o2.open ? '#fff' : col || INK) + '" stroke="' + (col || INK) + '" stroke-width="2.4"/>';
      if (lab) g.lab(x, y, lab, col, o2.dx === undefined ? 12 : o2.dx, o2.dy === undefined ? -13 : o2.dy, o2.an); return g;
    };
    g.lab = function (x, y, t, col, dx, dy, an) {
      var X = g.X(x) + (dx || 0), Y = Math.max(16, Math.min(H - 6, g.Y(y) + (dy || 0))), w = String(t).length * 8.2; an = an || 'start';
      if (an === 'start' && X + w > W - 4) X = W - 4 - w; if (an === 'end' && X - w < 4) X = 4 + w; if (an === 'middle') X = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, X));
      s += '<text x="' + X + '" y="' + Y + '" font-size="15.5" font-weight="600" text-anchor="' + an + '" fill="' + (col || INK) + '" stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round">' + svgT(t) + '</text>'; return g;
    };
    g.svg = function () { return '<svg viewBox="0 0 ' + W + ' ' + H + '" data-sc="' + [x0, x1, y0, y1, m, W, H].join(',') + '" role="img" aria-label="' + esc(o.alt || 'Interactive diagram') + '"><defs><clipPath id="' + id + '"><rect x="' + m + '" y="' + m + '" width="' + (W - 2 * m) + '" height="' + (H - 2 * m) + '"/></clipPath></defs>' + s + '</svg>'; };
    return g;
  }
  /* free-form drawing */
  function draw(W, H, body, alt) { return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(alt || 'Interactive diagram') + '">' + body + '</svg>'; }
  function box(x, y, w, h, fill, st, rx) { return '<rect x="' + x + '" y="' + y + '" width="' + Math.max(0, w) + '" height="' + Math.max(0, h) + '" rx="' + (rx || 0) + '" fill="' + fill + '" stroke="' + (st || INK) + '" stroke-width="1.8"/>'; }
  function txt(x, y, t, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 17) + '" font-weight="' + (o.b === 0 ? 400 : 600) + '" text-anchor="' + (o.a || 'middle') + '" fill="' + (o.c || INK) + '">' + (o.html ? t : svgT(t)) + '</text>'; }
  /* maths (with roots and fractions) inside a drawing */
  function tex(x, y, w, h, t, o) { o = o || {}; return '<foreignObject x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"><div xmlns="http://www.w3.org/1999/xhtml" style="width:100%;height:100%;display:flex;align-items:center;justify-content:' + (o.a || 'center') + ';font-size:' + (o.s || 18) + 'px;color:' + (o.c || INK) + ';line-height:1.2;pointer-events:none">' + T(t) + '</div></foreignObject>'; }

  /* ---------- the page ---------- */
  var C, on = false, S = {}, ST, host, $ = function (q, r) { return (r || document).querySelector(q); }, $$ = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
  function tabNow() { if (C.tabNow) return C.tabNow(); var b = $(C.tabSel + ' button[aria-pressed="true"],' + C.tabSel + ' button[aria-selected="true"]'); return b ? b.dataset.tab : Object.keys(C.explore || {})[0]; }
  function solvedKey() { return 'kx.' + C.id; }
  function getSolved() { try { return JSON.parse(localStorage.getItem(solvedKey())) || {}; } catch (e) { return {}; } }
  function solved(tab, lvl) { if (!C || document.body.classList.contains('intest')) return; var d = getSolved(), k = tab + '|' + lvl; d[k] = (d[k] || 0) + 1; try { localStorage.setItem(solvedKey(), JSON.stringify(d)); } catch (e) {} prog(); }
  function prog() {
    var el = $('#kprog'); if (!el) return; var n = Object.keys(getSolved()).length, p = Math.min(100, Math.round(100 * n / C.levels)), t = tabNow();
    el.innerHTML = '<div class="t"><span>' + (n ? n + ' of ' + C.levels + ' levels tried' : 'Pick a tab and start.') + '</span><span>' + p + '% of the levels practised</span></div><div class="b"><i style="width:' + p + '%"></i></div>';
  }
  function setOn(v) {
    if (v === on && !v) return; on = v; document.body.classList.toggle('kx', on);
    $$('.kx-b').forEach(function (b) { b.setAttribute('aria-pressed', String(on)); });
    (C.hide || ['.grid2']).forEach(function (q) { $$(q).forEach(function (e) { if (on) { if (!e.hidden) { e.hidden = true; e.dataset.kh = '1'; } } else if (e.dataset.kh) { e.hidden = false; delete e.dataset.kh; } }); });
    if (C.next) $$(C.next).forEach(function (e) { e.style.display = on ? 'none' : ''; });
    host.hidden = !on; if (on) renderX();
  }
  function renderX() {
    var tab = tabNow(), E = C.explore[tab]; if (!E) { setOn(false); return; }
    ST = S[tab] = S[tab] || { v: {}, pick: null };
    (E.ctl || []).forEach(function (c) { if (c.k && ST.v[c.k] === undefined) ST.v[c.k] = c.v; }); ST.E = E;
    if (E.init && !ST.i) { ST.i = 1; E.init(ST.v); }
    host.innerHTML = '<section class="kpane"><p class="eb">' + (tabName(tab) || C.name) + ' · Explore</p><h2>' + M(E.t) + '</h2><div class="ksay">' + M(E.say) + '</div>' +
      (E.pre ? '<div class="kpre" id="kpre"></div>' : '') + '<div id="kctls" style="display:grid;gap:12px"></div><div class="kwork" id="kout" aria-live="polite"></div></section>' +
      '<section class="kpane" style="padding:12px"><div class="kfig" id="kfig"></div><p class="kcap">' + M(E.cap || '') + '</p></section>';
    if (E.pre) drawPre(E); drawCtls(E); upd();
  }
  function tabName(t) { var b = $(C.tabSel + ' button[data-tab="' + t + '"]'); if (!b) return ''; var l = $('.ll', b) || $('b', b) || b; return l.innerHTML.replace(/<span class="kn">\d+<\/span>/, ''); }
  function drawPre(E) {
    var p = E.pre, el = $('#kpre'), k = ST.pick;
    el.innerHTML = '<div><b>Predict first.</b> ' + M(p[0]) + '</div><div class="ops">' + p[1].map(function (o, i) { return '<button type="button" data-p="' + i + '" class="' + (k === null ? '' : i === p[2] ? 'good' : i === k ? 'bad' : '') + '">' + M(o) + '</button>'; }).join('') + '</div>' + (k === null ? '' : '<div>' + (k === p[2] ? '<b>Yes.</b> ' : '<b>Not quite.</b> ') + M(p[3]) + '</div>');
    $$('button', el).forEach(function (b) { b.onclick = function () { ST.pick = +b.dataset.p; drawPre(E); }; });
  }
  function drawCtls(E) {
    var el = $('#kctls'); el.innerHTML = '';
    (E.ctl || []).forEach(function (c) {
      if (c.when && !c.when(ST.v)) return;
      var d = document.createElement('div'), lab = typeof c.l === 'function' ? c.l(ST.v) : c.l;
      if (c.opt) {
        d.className = 'kctl'; d.innerHTML = (lab ? '<div class="l"><span>' + M(lab) + '</span></div>' : '') + '<div class="kchips" role="group">' + c.opt.map(function (o, i) { return '<button type="button" aria-pressed="' + (ST.v[c.k] === i) + '" data-i="' + i + '">' + M(o) + '</button>'; }).join('') + '</div>';
        $$('button', d).forEach(function (b) { b.onclick = function () { ST.v[c.k] = +b.dataset.i; if (c.set) c.set(ST.v); drawCtls(E); upd(); }; });
      } else if (c.btn) {
        d.className = 'kchips'; d.innerHTML = '<button type="button">' + M(c.btn) + '</button>'; d.firstChild.onclick = function () { c.do(ST.v); drawCtls(E); upd(); };
      } else {
        d.className = 'kctl'; d.innerHTML = '<label class="l"><span>' + M(lab) + '</span><span class="val"></span></label><input type="range" data-k="' + c.k + '" min="' + c.min + '" max="' + c.max + '" step="' + (c.step || 1) + '" value="' + ST.v[c.k] + '" aria-label="' + lab.replace(/[$\\{}]/g, '') + '">';
        $('input', d).oninput = function () { ST.v[c.k] = +this.value; upd(); };
      }
      el.appendChild(d);
    });
  }
  function upd() {
    var E = ST.E, v = ST.v; if (E.fix) E.fix(v);
    $$('#kctls input').forEach(function (n) { var c = E.ctl.filter(function (z) { return z.k === n.dataset.k; })[0]; n.value = v[c.k]; $('.val', n.parentNode).innerHTML = T(c.show ? c.show(v[c.k], v) : String(r2(v[c.k]))); });
    $('#kfig').innerHTML = E.fig(v);
    $('#kout').innerHTML = '<div class="h">What the picture shows</div>' + E.out(v).map(function (l) { var f = l[0] === '!'; l = f ? l.slice(1) : l; return '<div class="w' + (f ? ' f' : '') + '">' + M(l) + '</div>'; }).join('');
  }
  function drag() {
    var cur = null;
    host.addEventListener('pointerdown', function (e) { var g = e.target.closest('.kdrag'); if (!g) return; e.preventDefault(); cur = { x: g.dataset.kx, y: g.dataset.ky, a: g.dataset.ka }; try { host.setPointerCapture(e.pointerId); } catch (_) {} });
    host.addEventListener('pointermove', function (e) {
      if (!cur) return; var svg = $('#kfig svg'), r = svg.getBoundingClientRect(), q = svg.dataset.sc.split(',').map(Number), W = q[5], H = q[6], m = q[4];
      var px = (e.clientX - r.left) / r.width * W, py = (e.clientY - r.top) / r.height * H, x = q[0] + (px - m) / (W - 2 * m) * (q[1] - q[0]), y = q[2] + (H - m - py) / (H - 2 * m) * (q[3] - q[2]);
      if (cur.a) { ST.E.drag(ST.v, cur.a, x, y); upd(); return; }
      [[cur.x, x], [cur.y, y]].forEach(function (a) { if (!a[0]) return; var c = ST.E.ctl.filter(function (z) { return z.k === a[0]; })[0], st = c.step || 1; ST.v[a[0]] = r2(Math.max(c.min, Math.min(c.max, Math.round(a[1] / st) * st)), 4); });
      upd();
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { host.addEventListener(n, function () { cur = null; }); });
  }
  /* cheat sheet */
  function sheet() {
    var w = $('#ksheet');
    if (!w) {
      w = document.createElement('div'); w.id = 'ksheet'; w.className = 'ksheet'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'Cheat sheet');
      w.innerHTML = '<div class="win"><div class="hd"><h2>Cheat sheet: ' + C.sheet.t + '</h2><button type="button" class="p">Print</button><button type="button" class="x">Close</button></div><div class="kcards">' + C.sheet.c.map(function (c) { return '<section class="kcard"><h3>' + M(c[0]) + '</h3>' + M(c[1]) + '</section>'; }).join('') + '</div></div>';
      document.body.appendChild(w); $('.x', w).onclick = function () { shut(); }; $('.p', w).onclick = function () { print(w); };
      w.addEventListener('click', function (e) { if (e.target === w) shut(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !w.hidden) shut(); });
    }
    w.hidden = false; document.body.style.overflow = 'hidden'; $('.x', w).focus();
    function shut() { w.hidden = true; document.body.style.overflow = ''; var b = $('#kcheat'); if (b) b.focus(); }
  }
  function print(el) {
    var hid = [], n = el; el.classList.add('kprinting');
    while (n !== document.body) { [].forEach.call(n.parentNode.children, function (c) { if (c !== n) { c.classList.add('kpno'); hid.push(c); } }); n = n.parentNode; if (n !== document.body) { n.classList.add('kpup'); hid.push(n); } }
    var done = function () { el.classList.remove('kprinting'); hid.forEach(function (c) { c.classList.remove('kpno', 'kpup'); }); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done); window.print();
  }
  /* button colours: Hint yellow, Show solution pink */
  function paint() { $$('button').forEach(function (b) { var t = b.textContent.trim(); if (/^(💡\s*)?(hint|give me a hint|show the rule|hide the rule)\b/i.test(t) && t.length < 26) b.classList.add('k-hint'); else if (/^show (full |worked |the )?(solution|answer|proof)|^show me how/i.test(t) && t.length < 28) b.classList.add('k-show'); else if (b.classList.contains('k-hint') || b.classList.contains('k-show')) b.classList.remove('k-hint', 'k-show'); }); }
  var pq = false; function queue() { if (!pq) { pq = true; requestAnimationFrame(function () { pq = false; paint(); deco(); }); } }
  /* number the tabs and keep the Explore button beside Easy, Medium, Hard */
  function deco() {
    if (C.tabSel) $$(C.tabSel).forEach(function (n) { if (!C.keepTabs) { n.classList.add('ktabs'); $$('button', n).forEach(function (b, i) { if (!$('.kn', b)) { var s = document.createElement('span'); s.className = 'kn'; s.textContent = i + 1; b.insertBefore(s, b.firstChild); } }); } });
    if (C.levSel) $$(C.levSel).forEach(function (n) { if (n.parentNode.tagName !== 'NAV') n.parentNode.classList.add('klrow');
      if (C.keepLev) return; n.classList.add('klev');
      if (C.own) { var w = $(C.own.x), z = $('.kx-b', n), act = w && w.getAttribute('aria-pressed') === 'true'; if (!z) { z = document.createElement('button'); z.type = 'button'; z.className = 'kx-b'; z.textContent = 'Explore'; z.addEventListener('click', function (e) { e.stopPropagation(); $(C.own.x).click(); }); n.appendChild(z); n.addEventListener('click', function (e) { if (!e.target.closest('.kx-b') && $(C.own.x).getAttribute('aria-pressed') === 'true') $(C.own.p).click(); }, true); } if (z.hidden !== !!(w && w.closest('[hidden]'))) z.hidden = !z.hidden; if (z.getAttribute('aria-pressed') !== String(act)) z.setAttribute('aria-pressed', String(act)); on = act; document.body.classList.toggle('kx', act); }
      if (!C.explore) return; var has = !!C.explore[tabNow()], x = $('.kx-b', n);
      if (!x && has) { x = document.createElement('button'); x.type = 'button'; x.className = 'kx-b'; x.textContent = 'Explore'; x.setAttribute('aria-pressed', String(on)); x.addEventListener('click', function (e) { e.stopPropagation(); setOn(true); }); n.appendChild(x); }
      if (x && !has) x.remove();
    });
    if (C.blurb) { var b = $('#kblurb'), t = tabNow(), q = (C.blurb[t] || ''); if (on) q = 'Explore: play with the picture first, then try the questions.'; if (b && b.dataset.q !== q) { b.dataset.q = q; b.innerHTML = M(q); } }
  }
  function init(c) {
    C = c; var head = $(c.head), brand = $('.brand', head); head.classList.add('khead');
    var ti = $('h1', brand) || $('b', brand); ti.classList.add('ktitle');
    var sub = $('p', brand) || (ti.nextElementSibling && ti.nextElementSibling.tagName === 'SPAN' ? ti.nextElementSibling : null);
    if (!sub) { sub = document.createElement('p'); ti.parentNode.insertBefore(sub, ti.nextSibling); }
    sub.classList.add('ksub'); sub.textContent = c.sub;
    if (ti.parentNode === brand) { var tw = document.createElement('div'); tw.className = 'ktt'; brand.insertBefore(tw, ti); tw.appendChild(ti); tw.appendChild(sub); }
    var right = document.createElement('div'); right.className = 'kright'; var bs = document.createElement('div'); bs.className = 'kbtns'; right.appendChild(bs);
    if (c.sheet) { var cb = document.createElement('button'); cb.type = 'button'; cb.id = 'kcheat'; cb.className = 'btn'; cb.textContent = 'Cheat sheet'; cb.onclick = function () { if (on) setOn(false); sheet(); }; bs.appendChild(cb); }
    (c.btns || []).forEach(function (q) { var b = $(q); if (b) { bs.appendChild(b); b.addEventListener('click', function () { setOn(false); }, true); } });
    var so = $('#solved'); if (so) { so.classList.add('ksolved'); bs.insertBefore(so, bs.firstChild); }
    var anchor = c.right ? $(c.right) : null;
    if (c.levels) { var pr = document.createElement('div'); pr.className = 'kprog'; pr.id = 'kprog'; right.appendChild(pr); }
    if (anchor) { anchor.parentNode.insertBefore(right, anchor); } else brand.parentNode.appendChild(right);
    if (c.explore) {
      host = document.createElement('section'); host.id = 'kx'; host.hidden = true; host.setAttribute('aria-label', 'Explore'); var at = $(c.at || '.grid2'); at.parentNode.insertBefore(host, at); drag();
      document.addEventListener('click', function (e) {
        if (!on) return; var b = e.target.closest('button'); if (!b || b.closest('#kx')) return;
        if (c.tabSel && b.closest(c.tabSel)) { S.t = tabNow(); setOn(false); setTimeout(function () { if (c.explore[tabNow()]) setOn(true); }, 0); }
        else if (c.levSel && b.closest(c.levSel) && !b.classList.contains('kx-b')) setOn(false);
      }, true);
    } else host = document.createElement('div');
    if (c.blurb) { var bl = document.createElement('p'); bl.id = 'kblurb'; bl.className = 'kblurb'; var w = $(c.blurbAt || c.at || '.grid2'); w.parentNode.insertBefore(bl, host.parentNode ? host : w); }
    (c.prints || []).forEach(function (p) { var h = $(p[0]); if (!h) return; var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = 'Print'; b.onclick = function () { print($(p[1])); }; var cl = $('button', h); h.insertBefore(b, cl && cl.parentNode === h ? cl : null); });
    prog(); paint(); deco(); new MutationObserver(queue).observe(document.body, { subtree: true, childList: true });
    document.addEventListener('click', queue);
    if (c.tabSel) document.addEventListener('click', function (e) { var b = e.target.closest(c.tabSel + ' button'), w = b && b.parentNode; if (w && w.scrollWidth > w.clientWidth) w.scrollTo({ left: b.offsetLeft - w.offsetLeft - 40, behavior: 'smooth' }); });
  }
  return { init: init, T: T, M: M, solved: solved, plot: plot, draw: draw, box: box, txt: txt, tex: tex, r2: r2, sf: sf, sg: sg, co: co, poly: poly, br: br, B: B, O: O, G: Gn, P: P, INK: INK, SOFT: SOFT, explore: function (v) { setOn(v); }, print: print };
})();
