/* Math Apps hub: progress tracker.
   Every app page loads this file. It keeps one progress record per app in
   this browser's localStorage, which the hub page (index.html) reads.
   - visits, first/last visit and time spent (counted only while the tab is visible)
   - "Check" button presses and "New question" presses (practice activity)
   - Test yourself results, reported by each app with HubProgress.test(score, max, part)
   Nothing leaves the device. Use Export/Import on the hub to move progress. */
(function () {
  'use strict';
  var KEY = 'mathhub.v1';
  var params = new URLSearchParams(location.search);
  // Math Battles loads apps with ?mb=1: never record those.
  var off = params.get('mb') === '1';

  function load() {
    try { var d = JSON.parse(localStorage.getItem(KEY)); if (d && d.apps) return d; } catch (e) {}
    return { v: 1, apps: {}, self: {} };
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }

  // id = "<subject>/<app folder>", e.g. "amath/quadratic"
  function appId() {
    var m = location.pathname.match(/\/([^\/]+)\/([^\/]+)\/(?:index\.html)?$/);
    return m ? m[1] + '/' + m[2] : 'unknown';
  }
  var ID = appId();

  function rec(d) {
    var a = d.apps[ID];
    if (!a) a = d.apps[ID] = { visits: 0, first: Date.now(), last: 0, ms: 0, checks: 0, newq: 0, tests: [] };
    return a;
  }
  function update(fn) { if (off) return; var d = load(); fn(rec(d), d); save(d); }

  // visit
  update(function (a) { a.visits++; a.last = Date.now(); });

  // time on page, while visible, in 15 s chunks
  var since = document.visibilityState === 'visible' ? Date.now() : 0;
  function flush() {
    if (!since) return;
    var now = Date.now(), add = Math.min(now - since, 60000);
    since = document.visibilityState === 'visible' ? now : 0;
    if (add > 0) update(function (a) { a.ms += add; a.last = now; });
  }
  setInterval(flush, 15000);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') since = Date.now(); else flush();
  });
  addEventListener('pagehide', flush);

  // practice activity: presses of "Check..." and "New question" buttons
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('button');
    if (!b) return;
    var t = (b.textContent || '').trim().toLowerCase();
    if (/^check\b/.test(t)) update(function (a) { a.checks++; });
    else if (/^(new question|next question|new)\b/.test(t)) update(function (a) { a.newq++; });
  }, true);

  // Light mode everywhere (the apps' dark styles only apply without data-theme="light")
  var root = document.documentElement;
  if (!root.dataset.theme) root.dataset.theme = 'light';
  root.style.colorScheme = 'light';

  // Name and class from the hub sign-in: fill every Test yourself name/class box
  // each time one appears, so students never have to type them in an app.
  var PROFILE_KEY = 'mathhub.profile';
  function profile() {
    try { var p = JSON.parse(localStorage.getItem(PROFILE_KEY)); if (p && p.name) return p; } catch (e) {}
    return null;
  }
  var NAME_IDS = ['tName', 'tname', 'tyName', 'rc-tname', 't-name'];
  var CLASS_IDS = ['tClass', 'tclass', 'tcls', 'tyCls', 'tyClass', 'rc-tclass', 't-cls'];
  var filled = typeof WeakSet === 'function' ? new WeakSet() : null;
  function visible(el) { return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); }
  function put(el, v) {
    if (!el || !filled || el.tagName !== 'INPUT') return;
    if (!visible(el)) { filled.delete(el); return; }
    if (filled.has(el)) return;
    filled.add(el);
    if (el.value === v) return;
    el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  var queued = false;
  function fillWho() {
    queued = false;
    var p = profile(); if (!p) return;
    NAME_IDS.forEach(function (id) { put(document.getElementById(id), p.name); });
    CLASS_IDS.forEach(function (id) { put(document.getElementById(id), p.cls || ''); });
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(fillWho); } }
  function watch() {
    if (!document.body) return;
    new MutationObserver(queue).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class', 'style', 'open'] });
    document.addEventListener('click', function () { setTimeout(queue, 60); }, true);
    queue();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();

  window.HubProgress = {
    profile: profile,
    id: ID,
    /* Called by an app when a Test yourself is submitted.
       score and max in marks (each question is worth 10), part = which test, if the app has several. */
    test: function (score, max, part) {
      score = Number(score) || 0; max = Number(max) || 0;
      if (!(max > 0)) return;
      update(function (a) {
        a.tests.push({ s: Math.round(score * 10) / 10, m: max, p: part ? String(part) : '', t: Date.now() });
        if (a.tests.length > 50) a.tests = a.tests.slice(-50);
      });
    }
  };
})();
