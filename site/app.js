// AI&C Lab — interface + decorative effects.
// Everything here is decoration or convenience; the site works without it.
// The research "embedding space" dots drift gently by default (user's choice, 2026-11-27),
// except when the system asks for reduced motion. The title attention arcs and the
// Attention on/off switch were removed at the user's request (old code in versions/).
(function () {
  var root = document.documentElement;
  var ES = (root.lang || '').slice(0, 2) === 'es';
  var T = ES ? { toLight: 'Cambiar a modo claro', toDark: 'Cambiar a modo oscuro' }
             : { toLight: 'Switch to light mode', toDark: 'Switch to dark mode' };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function el(name, attrs, parent) {
    var n = document.createElementNS(SVGNS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  // Seeded random generator so the dot fields look the same on every visit.
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function css(name) { return getComputedStyle(root).getPropertyValue(name).trim(); }

  /* ---------- Theme toggle ---------- */
  var ICON = {
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>',
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>'
  };
  var themeBtn = $('#theme-toggle');
  function paintTheme() {
    if (!themeBtn) return;
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    themeBtn.innerHTML = ICON[next];
    themeBtn.setAttribute('aria-label', next === 'light' ? T.toLight : T.toDark);
    themeBtn.title = themeBtn.getAttribute('aria-label');
  }
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    store('aic-theme', next);
    paintTheme();
    redrawAll();
  });
  paintTheme();

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('.menu-btn'), menu = $('.menu');
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.focus(); }
    });
  }

  /* ---------- Section rail (scroll position) ---------- */
  var railLinks = $$('.rail a');
  var railFill = $('.rail .fill');
  var railSecs = railLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  function onScroll() {
    if (!railLinks.length) return;
    var mid = window.innerHeight * 0.4, idx = 0;
    railSecs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < mid) idx = i; });
    railLinks.forEach(function (a, i) { a.classList.toggle('active', i === idx); a.classList.toggle('done', i < idx); });
    if (railFill) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      railFill.style.transform = 'scaleY(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Research: "embedding space" of dots, one cluster per research line ---------- */
  var embed = (function () {
    var svg = $('#embed');
    if (!svg) return { update: function () {}, redraw: function () {} };
    var panels = $$('.panel'), dots = [], raf = null, t0 = 0;
    // One cluster per panel (currently the two projects); 4-cluster layout kept for more panels.
    var two = panels.length === 2;
    var centers = two ? [[.3, .45], [.7, .55]] : [[.2, .38], [.42, .7], [.66, .3], [.84, .66]];
    var perCluster = two ? 42 : 26, spread = two ? .27 : .2;
    function build() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      dots = [];
      var W = svg.clientWidth || 800, H = svg.clientHeight || 240, r = rng(42);
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var cols = ['--blue', '--pink', '--ink', '--muted'].map(css);  // must stay visible on --bg-2 in both themes
      centers.forEach(function (c, ci) {
        for (var i = 0; i < perCluster; i++) {
          var a = r() * Math.PI * 2, d = Math.pow(r(), .7) * Math.min(W, H) * spread;
          var x = c[0] * W + Math.cos(a) * d * 1.4, y = c[1] * H + Math.sin(a) * d;
          var n = el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (2 + r() * 3.5).toFixed(1), fill: cols[ci] }, svg);
          n.dataset.c = ci;
          dots.push({ n: n, x: x, y: y, p: r() * 6.28 });
        }
      });
      for (var j = 0; j < 30; j++) {
        el('circle', { cx: (r() * W).toFixed(1), cy: (r() * H).toFixed(1), r: 1.6, fill: css('--muted'), 'fill-opacity': .5 }, svg);
      }
    }
    function focus(ci) {
      svg.classList.toggle('focus', ci !== null);
      dots.forEach(function (d) { d.n.classList.toggle('hit', ci !== null && +d.n.dataset.c === ci); });
    }
    panels.forEach(function (p, i) {
      p.addEventListener('mouseenter', function () { focus(i); });
      p.addEventListener('mouseleave', function () { focus(null); });
      p.addEventListener('focus', function () { focus(i); });
      p.addEventListener('blur', function () { focus(null); });
    });
    function loop(t) {
      if (!t0) t0 = t;
      var s = (t - t0) / 1000;
      dots.forEach(function (d) {
        d.n.setAttribute('cx', (d.x + Math.sin(s * .6 + d.p) * 4).toFixed(1));
        d.n.setAttribute('cy', (d.y + Math.cos(s * .5 + d.p) * 3).toFixed(1));
      });
      raf = requestAnimationFrame(loop);
    }
    function update() {
      cancelAnimationFrame(raf); raf = null;
      if (!reduce.matches) raf = requestAnimationFrame(loop);
      else dots.forEach(function (d) { d.n.setAttribute('cx', d.x.toFixed(1)); d.n.setAttribute('cy', d.y.toFixed(1)); });
    }
    build();
    return { update: update, redraw: function () { build(); update(); } };
  })();

  /* ---------- Team band: static scattered squares ---------- */
  var units = (function () {
    var svg = $('#units-svg');
    if (!svg) return { redraw: function () {} };
    function build() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var W = svg.clientWidth || 1000, H = svg.clientHeight || 500, r = rng(11);
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var n = Math.round(W * H / 6500), blue = css('--blue');
      for (var i = 0; i < n; i++) {
        var x = r() * W, y = r() * H;
        var dx = (x - W / 2) / (W * .34), dy = (y - H / 2) / (H * .36);
        if (dx * dx + dy * dy < 1) continue; // keep the centre clear for the text
        var s = 4 + r() * 4;
        el('rect', { x: x.toFixed(1), y: y.toFixed(1), width: s.toFixed(1), height: s.toFixed(1), fill: blue, 'fill-opacity': .55 }, svg);
      }
    }
    build();
    return { redraw: build };
  })();

  /* ---------- Home: "Recent publications" — 3 random items, a new 3 every 10 seconds ----------
     The full list lives only in publications.html (same folder, so /es/ gets the Spanish page).
     Goes through the whole list in random order before repeating. Pauses while the pointer or
     keyboard focus is on the list and while the tab is hidden. Reduced motion: swaps without fading.
     The 3 items written in index.html stay as the fallback if JS or the fetch fails. */
  (function () {
    var list = $('#outputs .pub-list');
    if (!list || !window.fetch || !window.DOMParser) return;
    var SHOW = 3, EVERY = 10000, FADE = 450;
    fetch('publications.html').then(function (r) { return r.ok ? r.text() : Promise.reject(r.status); })
      .then(function (html) {
        var all = $$('.pub-list li', new DOMParser().parseFromString(html, 'text/html'));
        if (all.length < SHOW) return;
        var queue = [], held = false, shown = [];
        var avoidShown = all.length >= 2 * SHOW;   // never repeat a paper from the set just shown
        function shuffled() {
          var a = all.slice();
          for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
          return a;
        }
        function nextSet() {
          var set = [], skipped = [];
          while (set.length < SHOW) {
            if (!queue.length) queue = shuffled().filter(function (li) { return skipped.indexOf(li) === -1; });
            var li = queue.shift();
            if (set.indexOf(li) !== -1) continue;
            if (avoidShown && shown.indexOf(li) !== -1) { skipped.push(li); continue; }
            set.push(li);
          }
          queue = skipped.concat(queue);   // skipped papers come first next time
          shown = set;
          return set;
        }
        function render() {
          while (list.firstChild) list.removeChild(list.firstChild);
          nextSet().forEach(function (li) { list.appendChild(document.importNode(li, true)); });
        }
        function rotate() {
          if (held || document.hidden) return;
          if (reduce.matches) { render(); return; }
          list.classList.add('swap');
          setTimeout(function () { render(); list.classList.remove('swap'); }, FADE);
        }
        render();
        list.addEventListener('mouseenter', function () { held = true; });
        list.addEventListener('mouseleave', function () { held = false; });
        list.addEventListener('focusin', function () { held = true; });
        list.addEventListener('focusout', function () { held = false; });
        setInterval(rotate, EVERY);
      })
      .catch(function () {});
  })();

  /* ---------- Profile pages: list this person's papers from publications.html ----------
     <ol id="person-pubs" data-author="Guerra, E."> gets every item where that name is in bold. */
  (function () {
    var list = $('#person-pubs');
    if (!list || !window.fetch || !window.DOMParser) return;
    var who = list.getAttribute('data-author');
    fetch('publications.html').then(function (r) { return r.ok ? r.text() : Promise.reject(r.status); })
      .then(function (html) {
        var items = $$('.pub-list li', new DOMParser().parseFromString(html, 'text/html')).filter(function (li) {
          return $$('b', li).some(function (b) { return b.textContent.replace(/,$/, '').trim() === who; });
        });
        if (!items.length) return;
        while (list.firstChild) list.removeChild(list.firstChild);
        items.forEach(function (li) { list.appendChild(document.importNode(li, true)); });
      })
      .catch(function () {});
  })();

  /* ---------- Home hero: brain illustration after a 3 s pointer dwell on the lab name ----------
     Like a gaze fixation: the pointer must rest (no movement) over the name for 3 s.
     Any movement afterwards hides it again 0.5 s later. Mouse/trackpad only (no touch). */
  /* ---------- Home hero: keep the brain-shaped name inside the screen ----------
     Phones without the condensed display font (e.g. Android, which falls back to a wider font)
     would push "Intelligence &" and "Cognition" off the edge. Shrink the font just enough that
     the widest line fits; the em-based indents scale with it, so the shape is preserved. */
  (function () {
    var h1 = $('.brain'), stage = $('#stage');
    if (!h1 || !stage) return;
    function fit() {
      h1.style.fontSize = '';
      var avail = stage.clientWidth, widest = 0;
      $$('.ln', h1).forEach(function (ln) { widest = Math.max(widest, ln.scrollWidth); });
      if (widest > avail) {
        var size = parseFloat(getComputedStyle(h1).fontSize);
        h1.style.fontSize = Math.floor(size * avail / widest * 0.98) + 'px';
      }
    }
    fit();
    var ft; window.addEventListener('resize', function () { clearTimeout(ft); ft = setTimeout(fit, 120); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  })();

  var BRAIN_REVEAL_ON = false;   // hidden "for now" at the user's request (2026-11-28); set to true to bring it back
  (function () {
    var stage = $('#stage'), layer = $('#brain-reveal');
    if (!BRAIN_REVEAL_ON || !stage || !layer || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var img = $('img', layer), DWELL = 3000, LINGER = 500, dwellT = null, hideT = null;
    var ready = null;   // decoded before the first fade, so the image never pops in half-drawn
    function load() {
      if (img && !img.getAttribute('src')) {
        img.setAttribute('src', img.getAttribute('data-src'));
        ready = img.decode ? img.decode().catch(function () {}) : null;
      }
    }
    function show() {
      load();
      (ready || Promise.resolve()).then(function () {
        if (dwellT === 'done') stage.classList.add('revealed');
      });
      dwellT = 'done';
    }
    function hideSoon() { if (!hideT) hideT = setTimeout(function () { stage.classList.remove('revealed'); hideT = null; }, LINGER); }
    function restartDwell() { clearTimeout(dwellT); dwellT = setTimeout(show, DWELL); }
    stage.addEventListener('mouseenter', function () { load(); restartDwell(); });
    stage.addEventListener('mousemove', function () {
      if (stage.classList.contains('revealed')) hideSoon();
      restartDwell();
    });
    stage.addEventListener('mouseleave', function () { clearTimeout(dwellT); if (stage.classList.contains('revealed')) hideSoon(); });
  })();

  function redrawAll() { embed.redraw(); units.redraw(); }
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(redrawAll, 150); });
  if (reduce.addEventListener) reduce.addEventListener('change', function () { embed.update(); });

  embed.update();
  $$('[data-year-now]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
})();
