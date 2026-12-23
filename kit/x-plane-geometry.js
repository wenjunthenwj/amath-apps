(function () {
  var K = KH, R = 4, D = Math.PI / 180;
  function pt(t, q) { q = q || R; return [q * Math.cos(t * D), q * Math.sin(t * D)]; }
  function mod(t) { return ((t % 360) + 360) % 360; }
  function ang(X, V, Y) { var a = Math.atan2(X[1] - V[1], X[0] - V[0]) - Math.atan2(Y[1] - V[1], Y[0] - V[0]); a = Math.abs(a / D) % 360; return a > 180 ? 360 - a : a; }
  function len(X, Y) { return Math.hypot(X[0] - Y[0], X[1] - Y[1]); }
  var f1 = function (a) { return (Math.round(a * 10) / 10).toFixed(1).replace(/\.0$/, ''); }, deg = function (a) { return '$' + f1(a) + '^\\circ$'; };
  function P(v) { return { A: pt(v.A), B: pt(v.B), P: pt(v.P), Q: pt(v.Q) }; }
  function board() {
    var g = K.plot({ x: [-6, 6], y: [-5, 5], W: 600, H: 505 }), O0 = [0, 0];
    var h = {
      circle: function () { g.raw('<circle cx="' + g.X(0) + '" cy="' + g.Y(0) + '" r="' + (g.X(R) - g.X(0)) + '" fill="#F8FAFC" stroke="' + K.INK + '" stroke-width="2.4"/>'); return h; },
      seg: function (X, Y, c, d, w) { g.raw('<path d="M' + g.X(X[0]) + ' ' + g.Y(X[1]) + 'L' + g.X(Y[0]) + ' ' + g.Y(Y[1]) + '" stroke="' + (c || K.INK) + '" stroke-width="' + (w || 2.2) + '"' + (d ? ' stroke-dasharray="6 5"' : '') + '/>'); return h; },
      /* wedge at V, anticlockwise from direction s through sw degrees */
      wed: function (V, s, sw, c, t, q) { q = q || .9; var a = [V[0] + q * Math.cos(s * D), V[1] + q * Math.sin(s * D)], b = [V[0] + q * Math.cos((s + sw) * D), V[1] + q * Math.sin((s + sw) * D)], z = (q + .55) , m = (s + sw / 2) * D, rr = q * (g.X(1) - g.X(0)); g.raw('<path d="M' + g.X(V[0]) + ' ' + g.Y(V[1]) + 'L' + g.X(a[0]) + ' ' + g.Y(a[1]) + 'A' + rr + ' ' + rr + ' 0 ' + (sw > 180 ? 1 : 0) + ' 0 ' + g.X(b[0]) + ' ' + g.Y(b[1]) + 'Z" fill="' + c + '" fill-opacity=".28" stroke="' + c + '" stroke-width="1.8"/>'); if (t) g.raw(K.txt(g.X(V[0] + z * Math.cos(m)), g.Y(V[1] + z * Math.sin(m)) + 6, t, { c: c, s: 16 })); return h; },
      ang: function (X, V, Y, c, t, q) { var a = mod(Math.atan2(X[1] - V[1], X[0] - V[0]) / D), b = mod(Math.atan2(Y[1] - V[1], Y[0] - V[0]) / D), d = mod(b - a); return d <= 180 ? h.wed(V, a, d, c, t, q) : h.wed(V, b, 360 - d, c, t, q); },
      sq: function (V, X, Y) { var u = function (Z) { var l = len(Z, V) || 1; return [(Z[0] - V[0]) / l * .38, (Z[1] - V[1]) / l * .38]; }, a = u(X), b = u(Y); g.raw('<path d="M' + [[a[0], a[1]], [a[0] + b[0], a[1] + b[1]], [b[0], b[1]]].map(function (q) { return g.X(V[0] + q[0]) + ' ' + g.Y(V[1] + q[1]); }).join('L') + '" fill="none" stroke="' + K.G + '" stroke-width="2.2"/>'); return h; },
      nm: function (X, n, k, c) { var l = Math.hypot(X[0], X[1]) || 1, u = [X[0] / l, X[1] / l]; if (k) g.dot(X[0], X[1], c || K.B, '', { ka: k }); else g.dot(X[0], X[1], c || K.INK, '', { r: 4.5 }); g.raw('<text x="' + (g.X(X[0]) + u[0] * 24) + '" y="' + (g.Y(X[1]) - u[1] * 24 + 6) + '" text-anchor="middle" font-size="20" class="mt" font-weight="600" fill="' + K.INK + '">' + n + '</text>'); return h; },
      O: function () { g.dot(0, 0, K.INK, '', { r: 4 }); g.raw('<text x="' + (g.X(0) - 14) + '" y="' + (g.Y(0) + 20) + '" text-anchor="middle" font-size="19" class="mt" fill="' + K.INK + '">O</text>'); return h; }, O0: O0,
      svg: function () { return g.svg(); }
    }; return h;
  }
  function onArc(a, b, p) { return mod(p - a) < mod(b - a); }                       // p on the anticlockwise arc a to b
  function centre(v) { var d = mod(v.B - v.A); return onArc(v.A, v.B, v.P) ? { s: v.B, w: 360 - d } : { s: v.A, w: d }; }
  function side(v) { return onArc(v.A, v.B, v.P) === onArc(v.A, v.B, v.Q); }
  var TH = ['Centre', 'Semicircle', 'Same segment', 'Cyclic quad', 'Tangent ⟂ radius', 'Two tangents', 'Alternate segment', '⟂ bisects chord'];
  var DEF = [[210, 330, 80, 120], [180, 0, 70, 120], [210, 330, 60, 125], [200, 330, 75, 270], [270, 330, 60, 120], [40, 330, 0, 120], [270, 30, 140, 120], [215, 325, 80, 120]];
  var XL = { A: ['Move $A$', [0, 2, 3, 4, 6, 7]], B: ['Move $B$', [0, 1, 2, 3, 6, 7]], P: ['Move $P$', [0, 1, 2, 3, 4, 5, 6]], Q: ['Move $Q$', [2, 3]] };
  function gap(v, a, b) { if (mod(v[a] - v[b]) < 8) v[a] = mod(v[b] + 8); if (mod(v[b] - v[a]) < 8) v[a] = mod(v[b] - 8); }
  function isect(A, B, C, E) { var d = (A[0] - B[0]) * (C[1] - E[1]) - (A[1] - B[1]) * (C[0] - E[0]); if (Math.abs(d) < 1e-6) return null; var a = A[0] * B[1] - A[1] * B[0], b = C[0] * E[1] - C[1] * E[0]; return [(a * (C[0] - E[0]) - (A[0] - B[0]) * b) / d, (a * (C[1] - E[1]) - (A[1] - B[1]) * b) / d]; }
  KH.init({
    id: 'plane-geometry', name: 'Plane geometry', head: 'header.top', sub: 'Sec 4 · Chapter 17 Proofs in Plane Geometry', tabSel: '#tabs', levSel: '#diffBox', btns: ['#tabCheat', '#bTestMe'], at: '#drillView', blurbAt: '#drillView', hide: ['#drillView', '#proofView', '#cheatView', '#testPick', '#testResult'], prints: [['.csNav', '#cheatView']],
    blurb: { drill: 'Learn to spot each theorem: click points on the diagram to name the angles or lengths.', proof: 'Build a proof one line at a time: pick the angles, then give the reason.' },
    explore: {
      drill: { t: 'Drag the points, watch what never changes', say: 'Choose a theorem, then drag the blue points around the circle. The angles change, but one relationship always holds.', cap: 'Drag any blue point. Matching colours show the angles in the theorem.',
        pre: ['$A$ and $B$ stay still. $P$ slides along the major arc. What happens to $\\angle APB$?', ['It gets bigger near the top', 'It stays the same', 'It gets smaller near the top'], 1, 'Angles in the same segment are equal. Choose “Same segment” and test it.'],
        ctl: [{ k: 'm', l: 'Theorem', opt: TH, v: 0, set: function (v) { v.A = DEF[v.m][0]; v.B = DEF[v.m][1]; v.P = DEF[v.m][2]; v.Q = DEF[v.m][3]; v.d = 0; } }].concat(['A', 'B', 'P', 'Q'].map(function (k, i) { return { k: k, l: function (v) { return k === 'A' && (v.m === 4 || v.m === 6) ? 'Move $T$' : XL[k][0]; }, min: 0, max: 360, step: 1, v: DEF[0][i], show: function (x) { return x + '^\\circ'; }, when: function (v) { return XL[k][1].indexOf(v.m) >= 0; } }; })),
        drag: function (v, k, x, y) { v[k] = Math.round(mod(Math.atan2(y, x) / D)); },
        fix: function (v) { ['A', 'B', 'P', 'Q'].forEach(function (k) { if (v[k] !== 360) v[k] = mod(v[k]); }); if (v.m === 1) v.A = mod(v.B + 180); if (v.m !== 5 && v.m !== 4) { gap(v, 'B', 'A'); gap(v, 'P', 'A'); gap(v, 'P', 'B'); if (v.m === 2 || v.m === 3) { gap(v, 'Q', 'A'); gap(v, 'Q', 'B'); gap(v, 'Q', 'P'); } } if (v.m === 3 && side(v)) v.Q = Math.round(mod(v.A + (onArc(v.A, v.B, v.P) ? mod(v.B - v.A) + (360 - mod(v.B - v.A)) / 2 : mod(v.B - v.A) / 2))); if (v.m === 4 && (mod(v.P - v.A) > 180 ? 360 - mod(v.P - v.A) : mod(v.P - v.A)) < 5) v.P = mod(v.A + 60); },
        fig: function (v) {
          var q = P(v), A = q.A, B = q.B, T = q.P, Q = q.Q, h = board().circle(), O = h.O0, c;
          switch (v.m) {
            case 0: c = centre(v); h.wed(O, c.s, c.w, K.O, f1(c.w) + '°', .8).ang(A, T, B, K.B, f1(ang(A, T, B)) + '°').seg(O, A).seg(O, B).seg(T, A).seg(T, B).O().nm(A, 'A', 'A').nm(B, 'B', 'B').nm(T, 'P', 'P'); break;
            case 1: h.ang(A, T, B, K.G, '').seg(A, B, K.O, 0, 3).seg(T, A).seg(T, B).sq(T, A, B).O().nm(A, 'A').nm(B, 'B', 'B').nm(T, 'P', 'P'); break;
            case 2: h.ang(A, T, B, K.B, f1(ang(A, T, B)) + '°').ang(A, Q, B, side(v) ? K.B : K.O, f1(ang(A, Q, B)) + '°').seg(A, B, K.O, 0, 3).seg(T, A).seg(T, B).seg(Q, A).seg(Q, B).nm(A, 'A', 'A').nm(B, 'B', 'B').nm(T, 'P', 'P').nm(Q, 'Q', 'Q'); break;
            case 3: h.ang(A, T, B, K.B, f1(ang(A, T, B)) + '°').ang(A, Q, B, K.O, f1(ang(A, Q, B)) + '°').seg(T, A).seg(T, B).seg(Q, A).seg(Q, B).nm(A, 'A', 'A').nm(B, 'B', 'B').nm(T, 'P', 'P').nm(Q, 'Q', 'Q'); break;
            case 4: c = tan(v.A); h.seg([A[0] - 7 * c[0], A[1] - 7 * c[1]], [A[0] + 7 * c[0], A[1] + 7 * c[1]], K.O, 0, 3).seg(O, A, K.B, 0, 3).sq(A, O, [A[0] + c[0], A[1] + c[1]]).seg(O, T, '#9AA8BC', 1).ang(O, A, T, K.P, ang(O, A, T) > 25 ? f1(ang(O, A, T)) + '°' : '', .7).seg(A, T, '#9AA8BC', 1).O().nm(A, 'T', 'A').nm(T, 'P', 'P'); break;
            case 5: c = two(v); h.seg(c.E, c.S, K.O, 0, 3).seg(c.E, c.U, K.O, 0, 3).seg(O, c.S).seg(O, c.U).seg(O, c.E, '#9AA8BC', 1).sq(c.S, O, c.E).sq(c.U, O, c.E).ang(c.S, c.E, O, K.B, '', .9).ang(c.U, c.E, O, K.B, '', .9).O().nm(c.S, 'A').nm(c.U, 'B').nm(c.E, 'P', 'P'); break;
            case 6: c = alt(v); h.seg([A[0] - 7 * c.u[0], A[1] - 7 * c.u[1]], [A[0] + 7 * c.u[0], A[1] + 7 * c.u[1]], K.O, 0, 3).ang(c.X, A, B, K.B, f1(ang(c.X, A, B)) + '°').ang(A, T, B, K.B, f1(ang(A, T, B)) + '°').seg(A, B, K.INK, 0, 3).seg(T, A).seg(T, B).nm(A, 'T', 'A').nm(B, 'B', 'B').nm(T, 'P', 'P'); h.X = c.X; break;
            case 7: c = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; h.seg(A, c, K.B, 0, 4).seg(c, B, K.O, 0, 4).seg(O, c).seg(O, A, '#9AA8BC', 1).seg(O, B, '#9AA8BC', 1); if (len(c, O) > .3) h.sq(c, O, A); h.O().nm(A, 'A', 'A').nm(B, 'B', 'B'); if (len(c, O) > .6) h.nm(c, 'M'); break;
          } return h.svg();
        },
        out: function (v) {
          var q = P(v), A = q.A, B = q.B, T = q.P, Q = q.Q, O = [0, 0], a, b, c;
          switch (v.m) {
            case 0: a = ang(A, T, B); return ['Angle at circumference: $\\angle APB=$ ' + deg(a), 'Angle at centre on the same arc: ' + deg(centre(v).w) + (centre(v).w > 180 ? ' (reflex)' : ''), '!$2\\times$ ' + deg(a) + ' $=$ ' + deg(2 * a), 'Reason: <b>∠ at centre = 2 ∠ at circumference</b>'];
            case 1: return ['$AB$ is a diameter, so the angle at the centre is $180^\\circ$', '!$\\angle APB=\\frac{1}{2}\\times 180^\\circ=90^\\circ$, wherever $P$ is', 'Reason: <b>right angle in a semicircle</b>'];
            case 2: a = ang(A, T, B); b = ang(A, Q, B); return side(v) ? ['Both angles stand on chord $AB$, on the same side.', '!$\\angle APB=\\angle AQB=$ ' + deg(a), 'Reason: <b>∠s in the same segment</b>', 'Drag $Q$ past $A$ or $B$ and see what changes.'] : ['$Q$ has crossed to the other segment, so the angles are no longer equal.', '!' + deg(a) + ' $+$ ' + deg(b) + ' $=180^\\circ$', 'Reason: <b>∠s in opposite segments</b>'];
            case 3: a = ang(A, T, B); b = ang(A, Q, B); return ['$APBQ$ has all four corners on the circle.', '!$\\angle APB+\\angle AQB=$ ' + deg(a) + ' $+$ ' + deg(b) + ' $=180^\\circ$', 'Why: the two angles at the centre make a full turn, $360^\\circ$, and each is halved.', 'Reason: <b>∠s in opposite segments</b>'];
            case 4: a = ang(O, A, T); return ['$OT$ is a radius to the point of contact.', '!The tangent makes $90^\\circ$ with $OT$ at every position of $T$.', 'Another chord $TP$ makes ' + deg(a) + ' with $OT$, never $90^\\circ$: it cuts the circle again.', 'Reason: <b>tangent ⟂ radius</b>'];
            case 5: c = two(v); return ['$PA=PB=' + K.sf(len(c.E, c.S), 3) + '$ units', '$\\angle APO=\\angle BPO=$ ' + deg(ang(c.S, c.E, O)), '!Triangles $OAP$ and $OBP$ are congruent (RHS): $OA=OB$, $OP$ is shared, and both have a right angle.', 'Reason: <b>tangents from an external point</b>'];
            case 6: c = alt(v); return ['Angle between the tangent and chord $TB$: ' + deg(ang(c.X, A, B)), 'Angle in the alternate segment: $\\angle TPB=$ ' + deg(ang(A, T, B)), '!They are always equal.', 'Reason: <b>alternate segment theorem</b> (tangent–chord theorem)'];
            default: c = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; return ['$AM=' + K.sf(len(A, c), 3) + '$ and $MB=' + K.sf(len(c, B), 3) + '$', '!$OM$ is perpendicular to $AB$ and cuts it in half.', 'Pythagoras: $OM^2+AM^2=OA^2$: $' + K.sf(len(c, O) * len(c, O), 3) + '+' + K.sf(len(A, c) * len(A, c), 3) + '=16$', 'Reason: <b>⟂ from centre bisects chord</b>'];
          }
        } },
      proof: { t: 'The three pictures behind most proofs', say: 'Drag the points. The measurements change together. Find the pair of triangles that forces them to.', cap: 'Matching angles have the same colour, so the two triangles are similar.',
        pre: ['Two chords $AB$ and $CD$ cross at $P$. Which is always true?', ['$PA+PB=PC+PD$', '$PA\\times PB=PC\\times PD$', '$PA=PC$'], 1, 'Triangles $PAC$ and $PDB$ are similar, so $\\frac{PA}{PD}=\\frac{PC}{PB}$.'],
        ctl: [{ k: 'm', l: 'Picture', opt: ['Crossing chords', 'Tangent and secant', 'Midpoint theorem'], v: 0 }, { k: 'A', l: 'Move $A$', min: 0, max: 360, v: 160, when: function (v) { return !v.m; } }, { k: 'B', l: 'Move $B$', min: 0, max: 360, v: 330, when: function (v) { return !v.m; } }, { k: 'C', l: 'Move $C$', min: 0, max: 360, v: 70, when: function (v) { return !v.m; } }, { k: 'E', l: 'Move $D$', min: 0, max: 360, v: 235, when: function (v) { return !v.m; } }, { k: 's', l: 'Move $B$', min: 60, max: 215, v: 160, when: function (v) { return v.m === 1; } }, { k: 'x', l: 'Move $A$ left and right', min: -5, max: 5, step: .5, v: -1, when: function (v) { return v.m === 2; } }],
        drag: function (v, k, x, y) { if (k === 'x') v.x = Math.max(-5, Math.min(5, Math.round(x * 2) / 2)); else v[k] = Math.round(mod(Math.atan2(y, x) / D)); },
        fix: function (v) { if (v.m === 0) { var a = mod(v.A), s = mod(v.B - a); if (s < 40) s = 40; if (s > 320) s = 320; v.B = mod(a + s); var c = mod(v.C - a), e = mod(v.E - a), hi = v.C; if (c > s - 12 && c < s + 12 || c < 12 || c > 348) v.C = mod(a + s / 2); c = mod(v.C - a); if (c < s === e < s || Math.abs(e - s) < 12 || e < 12 || e > 348) v.E = mod(c < s ? a + s + (360 - s) / 2 : a + s / 2); } v.s = Math.max(60, Math.min(215, v.s)); },
        fig: function (v) {
          var h = board();
          if (v.m === 2) { var A = [v.x, 4], B = [-4.6, -3.4], C = [4.6, -3.4], M = [(A[0] + B[0]) / 2, .3], N = [(A[0] + C[0]) / 2, .3]; return h.seg(A, B, K.INK).seg(A, C, K.INK).seg(B, C, K.O, 0, 4).seg(M, N, K.B, 0, 4).ang(M, A, N, K.P, '', .8).ang(A, M, N, K.G, '', .7).ang(A, B, C, K.G, '', .7).nm(A, 'A', 'x').nm(B, 'B').nm(C, 'C').nm(M, 'M').nm(N, 'N').svg(); }
          h.circle(); var a = pt(v.A), b = pt(v.B);
          if (v.m === 0) { var c = pt(v.C), e = pt(v.E), p = isect(a, b, c, e) || [0, 0]; return h.ang(c, a, b, K.B, '', .8).ang(c, e, b, K.B, '', .8).ang(a, c, e, K.O, '', .8).ang(a, b, e, K.O, '', .8).seg(a, b).seg(c, e).seg(a, c, K.G, 0, 3).seg(e, b, K.G, 0, 3).nm(a, 'A', 'A').nm(b, 'B', 'B').nm(c, 'C', 'C').nm(e, 'D', 'E').nm(p, 'P').svg(); }
          var s = sec(v), T = s.T, X = s.X; return h.seg(X, T, K.O, 0, 3).seg(X, s.F).seg(T, s.N, K.G, 0, 3).seg(T, s.F, K.G, 0, 3).ang(X, T, s.N, K.B, '', .8).ang(T, s.F, X, K.B, '', .8).nm(T, 'T').nm(s.N, 'A').nm(s.F, 'B', 's').nm(X, 'P').svg();
        },
        out: function (v) {
          if (v.m === 2) { var w = 9.2, A = [v.x, 4]; return ['$M$ and $N$ are midpoints of $AB$ and $AC$.', '$\\frac{AM}{AB}=\\frac{AN}{AC}=\\frac{1}{2}$ and $\\angle A$ is shared, so triangles $AMN$ and $ABC$ are similar.', '$MN=' + K.sf(w / 2, 3) + '$ and $BC=' + K.sf(w, 3) + '$', '!$MN\\parallel BC$ and $MN=\\frac{1}{2}BC$, wherever $A$ goes.']; }
          var a = pt(v.A), b = pt(v.B);
          if (!v.m) { var c = pt(v.C), e = pt(v.E), p = isect(a, b, c, e) || [0, 0], n = [a, b, c, e].map(function (z) { return len(z, p); }); return ['$\\angle CAB=\\angle CDB=$ ' + deg(ang(c, a, b)) + ' (∠s in the same segment)', '$\\angle ACD=\\angle ABD=$ ' + deg(ang(a, c, e)) + ' (∠s in the same segment)', 'So triangles $PAC$ and $PDB$ are similar (AA): $\\frac{PA}{PD}=\\frac{PC}{PB}$', '!$PA\\times PB=' + K.sf(n[0] * n[1], 3) + '$ and $PC\\times PD=' + K.sf(n[2] * n[3], 3) + '$']; }
          var s = sec(v), t = len(s.X, s.T), n1 = len(s.X, s.N), n2 = len(s.X, s.F); return ['$\\angle PTA=\\angle TBP=$ ' + deg(ang(s.X, s.T, s.N)) + ' (alternate segment theorem)', '$\\angle TPA$ is shared, so triangles $PTA$ and $PBT$ are similar (AA)', '$\\frac{PT}{PB}=\\frac{PA}{PT}$', '!$PT^2=' + K.sf(t * t, 3) + '$ and $PA\\times PB=' + K.sf(n1 * n2, 3) + '$'];
        } }
    }
  });
  function tan(t) { return [-Math.sin(t * D), Math.cos(t * D)]; }
  /* P outside the circle at 5.6 units; A and B are the points of contact */
  function two(v) { var d = 5.6, w = Math.acos(R / d) / D, lim = v.P % 180 > 58 && v.P % 180 < 122; d = lim ? 4.9 : 5.6; w = Math.acos(R / d) / D; return { E: pt(v.P, d), S: pt(v.P + w), U: pt(v.P - w) }; }
  /* the end of the tangent on the side of chord TB away from P */
  function alt(v) { var u = tan(v.A), A = pt(v.A), B = pt(v.B), Q = pt(v.P), cr = function (Z) { return (B[0] - A[0]) * (Z[1] - A[1]) - (B[1] - A[1]) * (Z[0] - A[0]); }, X = [A[0] + u[0], A[1] + u[1]]; if (cr(X) * cr(Q) > 0) X = [A[0] - u[0], A[1] - u[1]]; return { u: u, X: X }; }
  /* tangent at T (bottom right) and a secant from P */
  function sec(v) { var X = [5.6, -3], d = Math.hypot(X[0], X[1]), th = Math.atan2(X[1], X[0]) / D, w = Math.acos(R / d) / D, T = pt(th + w), F = pt(v.s), dx = F[0] - X[0], dy = F[1] - X[1], a = dx * dx + dy * dy, b = 2 * (X[0] * dx + X[1] * dy), c = X[0] * X[0] + X[1] * X[1] - R * R, q = Math.sqrt(Math.max(0, b * b - 4 * a * c)), t1 = (-b - q) / 2 / a, t2 = (-b + q) / 2 / a, p = [t1, t2].map(function (t) { return [X[0] + t * dx, X[1] + t * dy]; }); return { X: X, T: T, N: p[0], F: p[1] }; }
  var ov = document.getElementById('drillTop'); document.querySelector('.kright').appendChild(ov);
})();
