(function () {
  var K = KH, r = K.r2, sg = K.sg, poly = K.poly;
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function tgt(v, n) { v.T = []; for (var i = 0; i < n; i++) { var c; do c = Math.floor(Math.random() * 9) - 4; while (!c || c === v['ABC'[i]]); v.T.push(c); } }
  function rows(cs, now, want) { return cs.map(function (c, i) { var ok = now[i] === want[i]; return (ok ? '✓ ' : '✗ ') + c + ': yours is $' + now[i] + '$, target is $' + want[i] + '$'; }); }
  function two(f, g, xs) { var p = K.plot({ x: [-7, 7], y: [-9, 9] }).axes(1, 3); xs.forEach(function (a) { p.seg(a, -9, a, 9, '#9AA8BC', 1, 1.6); }); return p.f(g, K.O, { w: 6, op: .45 }).f(f, K.B, { w: 2.6 }).svg(); }
  var newT = function (n) { return { btn: 'New target', do: function (v) { tgt(v, n); } }; };
  KH.init({
    id: 'partial-fractions', name: 'Partial fractions', head: 'header.top', sub: 'Sec 3 · Chapter 4 Polynomials, Cubic Equations and Partial Fractions', tabSel: '#tabs', levSel: '#levels', next: '.newq', btns: ['#cbtn', '#tbtn'], levels: 7, prints: [['.cs-head', '.cs-win']], at: 'main.app .grid2', blurbAt: 'main.app .grid2',
    blurb: { distinct: 'Each different linear factor gets its own fraction.', repeated: 'A squared bracket needs two fractions: one for each power.', quad: 'A quadratic factor that does not factorise needs $Bx+C$ on top.' },
    explore: {
      distinct: { t: 'Undo the addition', say: 'Two simple fractions were added to make the orange curve. Choose $A$ and $B$ so that your blue curve covers it.', cap: 'Orange: target. Blue: yours. Dashed lines: values of $x$ that make a bracket 0.',
        pre: ['To find $A$ quickly in $\\frac{A}{x-2}+\\frac{B}{x+3}$, which $x$ do you substitute after clearing fractions?', ['$x=-3$', '$x=0$', '$x=2$'], 2, '$x=2$ makes the $B$ part vanish, leaving only $A$.'],
        init: function (v) { v.T = [2, -3]; }, ctl: [{ k: 'A', l: '$A$', min: -5, max: 5, v: 1 }, { k: 'B', l: '$B$', min: -5, max: 5, v: 1 }, newT(2)],
        fig: function (v) { var h = function (a, b) { return function (x) { return a / (x - 2) + b / (x + 3); }; }; return two(h(v.A, v.B), h(v.T[0], v.T[1]), [2, -3]); },
        out: function (v) { var T = v.T, t = [T[0] + T[1], 3 * T[0] - 2 * T[1]], n = [v.A + v.B, 3 * v.A - 2 * v.B]; return ['Target: $\\frac{' + poly(t) + '}{(x-2)(x+3)}$', 'Yours: $\\frac{\\c1{' + v.A + '}}{x-2}+\\frac{\\c2{(' + v.B + ')}}{x+3}=\\frac{' + v.A + '(x+3)' + sg(v.B) + '(x-2)}{(x-2)(x+3)}$'].concat(rows(['Coefficient of $x$', 'Constant'], n, t), n[0] === t[0] && n[1] === t[1] ? ['!Matched. $A=' + v.A + '$ and $B=' + v.B + '$.'] : ['Try $x=2$: the target top is $' + (2 * t[0] + t[1]) + '=5A$.']); } },
      repeated: { t: 'Why a repeated factor needs two fractions', say: 'Match the target with $A$, $B$ and $C$. Then switch off the $\\frac{B}{x-1}$ fraction and see if it can still be done.', cap: 'Orange: target. Blue: yours.',
        pre: ['The correct form for $\\frac{5x+1}{(x+2)(x-1)^2}$ has', ['2 fractions', '3 fractions', '4 fractions'], 1, 'One for $x+2$, one for $x-1$ and one for $(x-1)^2$.'],
        init: function (v) { v.T = [1, 2, -3]; }, ctl: [{ k: 'on', l: 'Fraction $\\frac{B}{x-1}$', opt: ['Use it', 'Leave it out'], v: 0 }, { k: 'A', l: '$A$', min: -5, max: 5, v: 2 }, { k: 'B', l: '$B$', min: -5, max: 5, v: 1, when: function (v) { return !v.on; } }, { k: 'C', l: '$C$', min: -5, max: 5, v: 1 }, newT(3)],
        fig: function (v) { var h = function (a, b, c) { return function (x) { return a / (x + 2) + b / (x - 1) + c / (x - 1) / (x - 1); }; }; return two(h(v.A, v.on ? 0 : v.B, v.C), h.apply(0, v.T), [-2, 1]); },
        out: function (v) { var N = function (a, b, c) { return [a + b, -2 * a + b + c, a - 2 * b + 2 * c]; }, t = N.apply(0, v.T), n = N(v.A, v.on ? 0 : v.B, v.C), ok = '' + n === '' + t; return ['Target: $\\frac{' + poly(t) + '}{(x+2)(x-1)^2}$', 'Yours: $\\frac{\\c1{' + v.A + '}}{x+2}' + (v.on ? '' : '+\\frac{\\c2{' + v.B + '}}{x-1}') + '+\\frac{\\c3{' + v.C + '}}{(x-1)^2}$'].concat(rows(['Coefficient of $x^2$', 'Coefficient of $x$', 'Constant'], n, t), ok ? ['!Matched with all three fractions.'] : v.on ? ['!Three coefficients to match, but only two letters to choose. That is why $B$ is needed.'] : []); } },
      quad: { t: 'Why the quadratic factor needs $Bx+C$', say: '$x^2+2$ cannot be factorised, so its fraction can have a linear top. Match all three coefficients.', cap: 'Orange: target. Blue: yours.',
        pre: ['The correct form for $\\frac{4x+7}{(x-1)(x^2+2)}$ is', ['$\\frac{A}{x-1}+\\frac{B}{x^2+2}$', '$\\frac{A}{x-1}+\\frac{Bx+C}{x^2+2}$', '$\\frac{A}{x-1}+\\frac{Bx}{x^2+2}$'], 1, 'The top is allowed to be one degree lower than the bottom.'],
        init: function (v) { v.T = [3, -2, 1]; }, ctl: [{ k: 'A', l: '$A$', min: -5, max: 5, v: 1 }, { k: 'B', l: '$B$', min: -5, max: 5, v: 1 }, { k: 'C', l: '$C$', min: -5, max: 5, v: 0 }, newT(3)],
        fig: function (v) { var h = function (a, b, c) { return function (x) { return a / (x - 1) + (b * x + c) / (x * x + 2); }; }; return two(h(v.A, v.B, v.C), h.apply(0, v.T), [1]); },
        out: function (v) { var N = function (a, b, c) { return [a + b, c - b, 2 * a - c]; }, t = N.apply(0, v.T), n = N(v.A, v.B, v.C), ok = '' + n === '' + t; return ['Target: $\\frac{' + poly(t) + '}{(x-1)(x^2+2)}$', 'Yours: $\\frac{\\c1{' + v.A + '}}{x-1}+\\frac{\\c2{' + poly([v.B, v.C]) + '}}{x^2+2}$'].concat(rows(['Coefficient of $x^2$', 'Coefficient of $x$', 'Constant'], n, t), ok ? ['!Matched. $A=' + v.A + '$, $B=' + v.B + '$, $C=' + v.C + '$.'] : ['Start with $x=1$: the target top is $' + (t[0] + t[1] + t[2]) + '=3A$.']); } }
    }
  });
})();
