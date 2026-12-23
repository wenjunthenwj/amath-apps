(function () {
  var K = KH, r = K.r2, sf = K.sf;
  function nice(a) { var p = Math.pow(10, Math.floor(Math.log10(a))), m = a / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
  /* points plotted on automatically scaled axes, with the straight line through them when they are in line */
  function graph(pts, X, Y, ln) {
    var xs = pts.map(function (p) { return p[0]; }).concat(0), ys = pts.map(function (p) { return p[1]; }).concat(0, ln ? ln.c : 0), a = Math.min.apply(0, xs), b = Math.max.apply(0, xs), c = Math.min.apply(0, ys), d = Math.max.apply(0, ys), sx = nice((b - a) / 8), sy = nice((d - c) / 8);
    var g = K.plot({ x: [a - (b - a) * .12, b + (b - a) * .1], y: [c - (d - c) * .12, d + (d - c) * .14] }).axes(sx, sy, X, Y);
    if (ln) { var x1 = b + (b - a) * .08, x0 = a - (b - a) * .08; g.seg(x0, ln.m * x0 + ln.c, x1, ln.m * x1 + ln.c, K.B, 0, 3).dot(0, ln.c, K.O, 'c = ' + sf(ln.c, 3), { dx: 14, dy: ln.m > 0 ? 24 : -14 }); }
    else { var s = pts.slice().sort(function (p, q) { return p[0] - q[0]; }); for (var i = 1; i < s.length; i++) g.seg(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], '#9AA8BC', 1, 2); }
    pts.forEach(function (p) { g.dot(p[0], p[1], K.P, '', { r: 5.5 }); }); return g.svg();
  }
  function fit(p) { var n = p.length, a = p[0], b = p[n - 1], m = (b[1] - a[1]) / (b[0] - a[0]), c = a[1] - m * a[0], sp = Math.max.apply(0, p.map(function (q) { return Math.abs(q[1]); })) || 1; return isFinite(m) && p.every(function (q) { return Math.abs(q[1] - m * q[0] - c) < 1e-6 * sp + 1e-9; }) ? { m: m, c: c } : null; }
  var XS = [1, 2, 3, 4, 5, 6];
  var AX = ['x', 'x^2', '\\sqrt{x}', '\\frac{1}{x}'], AL = ['x', 'x²', '√x', '1/x'], AF = [function (x) { return x; }, function (x) { return x * x; }, Math.sqrt, function (x) { return 1 / x; }];
  var MX = [{ e: 'y=ax^2+b', f: function (x, a, b) { return a * x * x + b; }, X: 1, w: '$y=a(x^2)+b$' }, { e: 'y=a\\sqrt{x}+b', f: function (x, a, b) { return a * Math.sqrt(x) + b; }, X: 2, w: '$y=a(\\sqrt{x})+b$' }, { e: 'y=\\frac{a}{x}+b', f: function (x, a, b) { return a / x + b; }, X: 3, w: '$y=a(\\frac{1}{x})+b$' }];
  var YH = ['y', '\\frac{y}{x}', 'xy', '\\frac{1}{y}'], YL = ['y', 'y/x', 'xy', '1/y'], YF = [function (x, y) { return y; }, function (x, y) { return y / x; }, function (x, y) { return x * y; }, function (x, y) { return 1 / y; }];
  var AG = [{ e: 'y=ax^2+bx', f: function (x, a, b) { return a * x * x + b * x; }, s: 'Divide every term by $x$: $\\frac{y}{x}=ax+b$' }, { e: 'y=ax+\\frac{b}{x}', f: function (x, a, b) { return a * x + b / x; }, s: 'Multiply every term by $x$: $xy=ax^2+b$' }, { e: 'y=\\frac{1}{ax+b}', f: function (x, a, b) { return 1 / (a * x + b); }, s: 'Flip both sides: $\\frac{1}{y}=ax+b$' }];
  var ab = [{ k: 'a', l: '$a$', min: 1, max: 5, v: 2 }, { k: 'b', l: '$b$', min: 1, max: 8, v: 3 }];
  function lineOut(ln, Y, X) { return ln ? ['!A straight line. $m=' + sf(ln.m, 3) + '$ and $c=' + sf(ln.c, 3) + '$, so $a=' + sf(ln.m, 3) + '$ and $b=' + sf(ln.c, 3) + '$.'] : ['✗ Still curved. $' + Y + '$ against $' + X + '$ does not give $Y=mX+c$. Try another choice.']; }
  KH.init({
    id: 'linear-law', name: 'Linear law', head: 'header.top', sub: 'Sec 3 · Chapter 8 Linear Law', tabSel: '#tabs', levSel: '#levels', next: '#next', btns: ['#bCheat', '#bTest'], levels: 9, at: '#qcard', hide: ['#qcard', '#steps'], prints: [['.cshead', '.cscard']],
    blurb: { mix: 'Any type of equation: turn it into $Y=mX+c$, then find the constants.', alg: 'Multiply, divide or flip both sides until it reads $Y=mX+c$.', log: 'When the unknown is a power, take $\\lg$ or $\\ln$ of both sides first.' },
    explore: {
      mix: { t: 'Straighten the curve', say: 'The six purple points come from the equation. Change what goes on the horizontal axis until they line up.', cap: 'Purple: the data. Blue: the straight line, once you find it. Orange: the $Y$-intercept.',
        pre: ['$y=2x^2+3$. What should you plot $y$ against to get a straight line?', ['$x$', '$x^2$', '$\\sqrt{x}$'], 1, 'Read $y=2(x^2)+3$ as $Y=2X+3$ with $X=x^2$.'],
        ctl: [{ k: 'e', l: 'Equation', opt: MX.map(function (q) { return '$' + q.e + '$'; }), v: 0, set: function (v) { v.X = 0; } }, { k: 'X', l: 'Horizontal axis $X$', opt: AX.map(function (q) { return '$' + q + '$'; }), v: 0 }].concat(ab),
        fig: function (v) { var q = MX[v.e], p = XS.map(function (x) { return [AF[v.X](x), q.f(x, v.a, v.b)]; }); return graph(p, AL[v.X], 'y', fit(p)); },
        out: function (v) { var q = MX[v.e], p = XS.map(function (x) { return [AF[v.X](x), q.f(x, v.a, v.b)]; }), ln = fit(p); return ['Hidden equation: $' + q.e + '$', 'Plotting $Y=y$ against $X=' + AX[v.X] + '$'].concat(ln ? ['Match: ' + q.w + ' with $Y=mX+c$'] : [], lineOut(ln, 'y', AX[v.X])); } },
      alg: { t: 'Choose both axes', say: 'Now $y$ alone is not enough. Choose $Y$ and $X$ so that the points line up.', cap: 'Only the right pair of axes gives a straight line.',
        pre: ['$y=ax^2+bx$. What is the best first move?', ['Divide every term by $x$', 'Square both sides', 'Take $\\lg$ of both sides'], 0, '$\\frac{y}{x}=ax+b$ is already $Y=mX+c$.'],
        ctl: [{ k: 'e', l: 'Equation', opt: AG.map(function (q) { return '$' + q.e + '$'; }), v: 0, set: function (v) { v.X = v.Y = 0; } }, { k: 'Y', l: 'Vertical axis $Y$', opt: YH.map(function (q) { return '$' + q + '$'; }), v: 0 }, { k: 'X', l: 'Horizontal axis $X$', opt: AX.map(function (q) { return '$' + q + '$'; }), v: 0 }].concat(ab),
        fig: function (v) { var q = AG[v.e], p = XS.map(function (x) { var y = q.f(x, v.a, v.b); return [AF[v.X](x), YF[v.Y](x, y)]; }); return graph(p, AL[v.X], YL[v.Y], fit(p)); },
        out: function (v) { var q = AG[v.e], p = XS.map(function (x) { var y = q.f(x, v.a, v.b); return [AF[v.X](x), YF[v.Y](x, y)]; }), ln = fit(p), sw = ln && Math.abs(ln.m - v.a) > 1e-6; return ['Equation: $' + q.e + '$', 'Plotting $' + YH[v.Y] + '$ against $' + AX[v.X] + '$'].concat(ln ? [q.s + (sw ? ', then divide again: here the roles swap' : '')] : ['Hint: ' + q.s.split(':')[0].toLowerCase() + '.'], sw ? ['!A straight line. This time $m=b=' + sf(ln.m, 3) + '$ and $c=a=' + sf(ln.c, 3) + '$.'] : lineOut(ln, YH[v.Y], AX[v.X])); } },
      log: { t: 'Where is the unknown power?', say: 'Both curves need $\\lg$ on the vertical axis. The horizontal axis depends on whether $x$ is the power or the base.', cap: 'Read the gradient and the $Y$-intercept, then undo the logs.',
        pre: ['For $y=ab^x$, the straight line is $\\lg y$ against', ['$x$', '$\\lg x$', '$b^x$'], 0, '$\\lg y=x\\lg b+\\lg a$, so $X=x$.'],
        ctl: [{ k: 'e', l: 'Equation', opt: ['$y=ab^x$', '$y=ax^n$'], v: 0 }, { k: 'Y', l: 'Vertical axis $Y$', opt: ['$y$', '$\\lg y$'], v: 0 }, { k: 'X', l: 'Horizontal axis $X$', opt: ['$x$', '$\\lg x$'], v: 0 }, { k: 'a', l: '$a$', min: 1, max: 9, v: 3 }, { k: 'b', l: '$b$ (or the power $n$)', min: 1.5, max: 4, step: .5, v: 2 }],
        fig: function (v) { var p = pts(v); return graph(p, ['x', 'lg x'][v.X], ['y', 'lg y'][v.Y], fit(p)); },
        out: function (v) { var ln = fit(pts(v)), b = r(v.b); return v.e ? ['$y=' + v.a + 'x^{' + b + '}$', 'Take $\\lg$: $\\lg y=\\lg a+n\\lg x$'].concat(ln ? ['Gradient $=n=' + sf(ln.m, 3) + '$, $Y$-intercept $=\\lg a=' + sf(ln.c, 3) + '$', '!$a=10^{' + sf(ln.c, 3) + '}\\approx ' + v.a + '$ and $n=' + b + '$'] : ['✗ Still curved. $x$ is the base here, so you need $\\lg x$ as well.']) : ['$y=' + v.a + '(' + b + ')^x$', 'Take $\\lg$: $\\lg y=\\lg a+x\\lg b$'].concat(ln ? ['Gradient $=\\lg b=' + sf(ln.m, 3) + '$, $Y$-intercept $=\\lg a=' + sf(ln.c, 3) + '$', '!$a=10^{' + sf(ln.c, 3) + '}\\approx ' + v.a + '$ and $b=10^{' + sf(ln.m, 3) + '}\\approx ' + b + '$'] : ['✗ Still curved. $x$ is the power here, so keep plain $x$ on the horizontal axis.']); } }
    }
  });
  function pts(v) { return XS.map(function (x) { var y = v.e ? v.a * Math.pow(x, v.b) : v.a * Math.pow(v.b, x); return [v.X ? Math.log10(x) : x, v.Y ? Math.log10(y) : y]; }); }
})();
