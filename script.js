/* ==========================================================================
   GRUPO INOXIDABLE BEQUINOX · «La línea viva»
   Sin librerías: CSS 3D + SVG + canvas + WAAPI + rAF.
   ========================================================================== */

/* Número de WhatsApp: UNA sola constante (formato internacional sin "+"). */
const WHATSAPP_NUMERO = "523311136412";
const waLink = (texto) => `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;

(function () {
  'use strict';

  /* Guardia: el documento nunca debe quedar desplazado en horizontal. */
  const noHScroll = () => { if (window.scrollX !== 0) window.scrollTo(0, window.scrollY); };
  window.addEventListener('scroll', noHScroll, { passive: true });
  window.addEventListener('resize', noHScroll, { passive: true });

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const root = document.documentElement;
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(pointer: fine)').matches;
  const fmt = (n) => Number(n).toLocaleString('en-US');
  if (RM) root.classList.add('rm');

  /* ------------------------------------------------------------------ WhatsApp */
  const WA_OK = String(WHATSAPP_NUMERO || '').replace(/\D/g, '').length >= 10;
  function setWa(el, texto) {
    if (!el || !WA_OK) return;
    el.dataset.wa = texto;
    el.href = waLink(texto);
  }
  function initWA() {
    if (!WA_OK) { root.classList.add('no-wa'); return; }
    $$('[data-wa]').forEach((a) => {
      a.href = waLink(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });
  }

  /* ------------------------------------------------------------------ Cargador */
  function initLoader() {
    const L = $('#loader');
    if (!L) return;
    if (RM) { L.classList.add('gone'); return; }
    const n = $('#loaderN');
    const t0 = performance.now();
    const DUR = 1450;
    let closed = false;
    (function count(now) {
      const p = clamp((now - t0) / DUR);
      if (n) n.textContent = String(Math.round(easeOut(p) * 100)).padStart(3, '0');
      if (p < 1 && !closed) requestAnimationFrame(count);
    })(t0);
    function close() {
      if (closed) return;
      closed = true;
      if (n) n.textContent = '100';
      L.classList.add('is-out');
      setTimeout(() => L.classList.add('gone'), 800);
    }
    const MIN = 1400, MAX = 1700;
    setTimeout(close, MAX);
    const onLoad = () => setTimeout(close, Math.max(0, MIN - (performance.now() - t0)));
    if (document.readyState === 'complete') onLoad(); else window.addEventListener('load', onLoad, { once: true });
  }

  /* ------------------------------------------------------------------ Header / menú */
  function initHeader() {
    const hdr = $('#hdr'), burger = $('#burger'), menu = $('#menu');
    const onScroll = () => hdr.classList.toggle('sm', window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    function setMenu(open) {
      menu.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      menu.setAttribute('aria-hidden', String(!open));
      root.style.overflow = open ? 'hidden' : '';
    }
    burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', () => { if (window.innerWidth >= 1024) setMenu(false); });
  }

  /* ------------------------------------------------------------------ Revelado */
  function initReveal() {
    const els = $$('[data-reveal]');
    const groups = new Map();
    els.forEach((el) => {
      if (el.style.getPropertyValue('--d')) return;
      const p = el.parentElement;
      const i = groups.get(p) || 0;
      groups.set(p, i + 1);
      el.style.setProperty('--d', Math.min(i, 8));
    });
    let pending = els.slice();
    function reveal(el) {
      if (el.classList.contains('in')) return;
      el.classList.add('in');
      setTimeout(() => el.classList.add('rv-done'), 1900);
      if (!RM) $$('[data-count]', el).forEach(runCount);
      if (el.matches('[data-count]') && !RM) runCount(el);
    }
    function sweep() {
      const vh = window.innerHeight;
      pending = pending.filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.94 && r.bottom > -40) { reveal(el); return false; }
        return !el.classList.contains('in');
      });
    }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
      els.forEach((el) => io.observe(el));
    }
    let tick = false;
    const onS = () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; sweep(); }); };
    window.addEventListener('scroll', onS, { passive: true });
    window.addEventListener('resize', onS);
    /* Cifras sin data-reveal: arrancan el conteo al entrar en pantalla (con respaldo) */
    const figs = $$('[data-fig]');
    const figSweep = () => figs.forEach((f) => { const r = f.getBoundingClientRect(); if (r.top < window.innerHeight && r.bottom > 0 && !RM) $$('[data-count]', f).forEach(runCount); });
    window.addEventListener('scroll', figSweep, { passive: true });
    figSweep(); setTimeout(figSweep, 2000);
    sweep();
    setTimeout(sweep, 2000);
    setTimeout(sweep, 3500);
  }

  function runCount(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    const end = parseFloat(el.dataset.count);
    const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    const t0 = performance.now(), D = 1600;
    (function step(now) {
      const p = clamp((now - t0) / D);
      el.textContent = pre + fmt(Math.round(end * easeOut(p))) + suf;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ------------------------------------------------------------------ clamp3d */
  const SPEC = {
    'fer-a': [{ d: 100, n: 5, k: 0, bore: 62 }, { d: 70, n: 6, k: 5, bore: 62 }],
    'gasket': [{ d: 78, n: 3, k: 0, bore: 62, gk: true }],
    'fer-b': [{ d: 70, n: 6, k: 0, bore: 62 }, { d: 100, n: 5, k: 6, bore: 62 }],
    'clamp': [{ d: 112, n: 10, k: 0, bore: 101 }]
  };
  function buildClamp(c) {
    $$('.piece', c).forEach((piece) => {
      const spec = SPEC[piece.dataset.piece];
      if (!spec) return;
      piece.textContent = '';
      piece.classList.add('built');
      spec.forEach((part) => {
        for (let j = 0; j < part.n; j++) {
          const el = document.createElement('i');
          const face = j === 0 || j === part.n - 1;
          el.className = 'disc' + (part.gk ? ' gk' : '') + (face ? '' : ' side');
          el.style.setProperty('--d', part.d + '%');
          el.style.setProperty('--bore', (part.bore / part.d * 100).toFixed(1) + '%');
          el.style.setProperty('--k', String(part.k + j));
          piece.appendChild(el);
        }
      });
      if (piece.dataset.piece === 'clamp') {
        [-58, 58].forEach((ex) => {
          for (let j = 0; j < 10; j++) {
            const e = document.createElement('i');
            e.className = 'ear' + (j === 0 || j === 9 ? '' : ' side');
            e.style.setProperty('--ex', String(ex));
            e.style.setProperty('--k', String(j));
            piece.appendChild(e);
          }
        });
        for (let j = 0; j < 7; j++) {
          const s = document.createElement('i');
          s.className = 'screw';
          s.style.setProperty('--k', String(10 + j));
          piece.appendChild(s);
        }
      }
    });
    const parts = $('.parts', c);
    if (parts) {
      const n = parseInt(parts.dataset.parts, 10) || 20;
      for (let i = 0; i < n; i++) {
        const p = document.createElement('i');
        p.style.left = (Math.random() * 100).toFixed(1) + '%';
        p.style.top = (Math.random() * 100).toFixed(1) + '%';
        p.style.setProperty('--t', (5 + Math.random() * 6).toFixed(1) + 's');
        p.style.setProperty('--dl', (-Math.random() * 8).toFixed(1) + 's');
        p.style.setProperty('--dx', (Math.random() * 30 - 15).toFixed(0) + 'px');
        parts.appendChild(p);
      }
    }
  }

  /* ------------------------------------------------------------------ Canvas del hero */
  function initFlow() {
    const cv = $('#flow');
    if (!cv || !cv.getContext) return null;
    const ctx = cv.getContext('2d');
    const hero = $('#inicio');
    const ROUTES = [
      [[0, .22], [.35, .22], [.35, .5], [.7, .5], [.7, .8], [1, .8]],
      [[0, .7], [.2, .7], [.2, .4], [.55, .4], [.55, .12], [1, .12]],
      [[1, .62], [.82, .62], [.82, .3], [.45, .3], [.45, .9], [0, .9]]
    ];
    let W = 0, H = 0, dpr = 1, paths = [], parts = [], bg = null, visible = true, mx = 0, my = 0, tx = 0, ty = 0, last = 0;

    function buildPath(pts) {
      const out = [];
      const R = Math.min(46, W * .06);
      out.push(pts[0]);
      for (let i = 1; i < pts.length - 1; i++) {
        const a = pts[i - 1], b = pts[i], c = pts[i + 1];
        const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
        const r = Math.min(R, l1 / 2, l2 / 2);
        const A = [b[0] - (b[0] - a[0]) / l1 * r, b[1] - (b[1] - a[1]) / l1 * r];
        const B = [b[0] + (c[0] - b[0]) / l2 * r, b[1] + (c[1] - b[1]) / l2 * r];
        for (let s = 0; s <= 8; s++) {
          const t = s / 8, u = 1 - t;
          out.push([u * u * A[0] + 2 * u * t * b[0] + t * t * B[0], u * u * A[1] + 2 * u * t * b[1] + t * t * B[1]]);
        }
      }
      out.push(pts[pts.length - 1]);
      const cum = [0];
      for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
      return { pts: out, cum, total: cum[cum.length - 1] };
    }
    function at(path, d) {
      d = ((d % path.total) + path.total) % path.total;
      const { cum, pts } = path;
      let i = 1;
      while (i < cum.length - 1 && cum[i] < d) i++;
      const seg = cum[i] - cum[i - 1] || 1, t = (d - cum[i - 1]) / seg;
      return [lerp(pts[i - 1][0], pts[i][0], t), lerp(pts[i - 1][1], pts[i][1], t)];
    }
    function build() {
      const r = hero.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * dpr; cv.height = H * dpr;
      paths = ROUTES.map((rt) => buildPath(rt.map((p) => [p[0] * W, p[1] * H])));
      parts = [];
      for (let i = 0; i < 70; i++) {
        parts.push({ path: i % 3, d: Math.random() * 4000, v: 40 + Math.random() * 110, s: .8 + Math.random() * 1.4 });
      }
      bg = document.createElement('canvas');
      bg.width = W * dpr; bg.height = H * dpr;
      const b = bg.getContext('2d');
      b.scale(dpr, dpr);
      b.strokeStyle = 'rgba(124,208,255,.045)'; b.lineWidth = 1; b.beginPath();
      for (let x = 0; x <= W; x += 48) { b.moveTo(x + .5, 0); b.lineTo(x + .5, H); }
      for (let y = 0; y <= H; y += 48) { b.moveTo(0, y + .5); b.lineTo(W, y + .5); }
      b.stroke();
      b.strokeStyle = 'rgba(124,208,255,.16)'; b.lineWidth = 1.6; b.lineJoin = 'round';
      paths.forEach((p) => { b.beginPath(); p.pts.forEach((q, i) => (i ? b.lineTo(q[0], q[1]) : b.moveTo(q[0], q[1]))); b.stroke(); });
    }
    function draw(dt) {
      mx = lerp(mx, tx, .06); my = lerp(my, ty, .06);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.translate(mx * 14, my * 9);
      ctx.drawImage(bg, 0, 0, W, H);
      parts.forEach((p) => {
        p.d += p.v * dt;
        const path = paths[p.path];
        for (let k = 0; k < 8; k++) {
          const q = at(path, p.d - k * 7 * p.s);
          const a = (1 - k / 8) * .9;
          ctx.fillStyle = 'rgba(46,168,255,' + a.toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(q[0], q[1], 2.3 * p.s * (1 - k / 11), 0, 6.283); ctx.fill();
        }
        const h = at(path, p.d);
        ctx.fillStyle = 'rgba(124,208,255,.22)';
        ctx.beginPath(); ctx.arc(h[0], h[1], 6 * p.s, 0, 6.283); ctx.fill();
      });
      ctx.restore();
    }
    build();
    if (RM) { draw(0); window.addEventListener('resize', () => { build(); draw(0); }); return null; }
    let ro = null;
    if ('ResizeObserver' in window) { ro = new ResizeObserver(() => build()); ro.observe(hero); } else window.addEventListener('resize', build);
    if ('IntersectionObserver' in window) new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(hero);
    window.addEventListener('pointermove', (e) => { tx = (e.clientX / window.innerWidth - .5) * 2; ty = (e.clientY / window.innerHeight - .5) * 2; }, { passive: true });
    return function frame(now) {
      if (!visible) { last = now; return; }
      const dt = Math.min(.05, (now - (last || now)) / 1000);
      last = now;
      draw(dt);
    };
  }

  /* ------------------------------------------------------------------ Motor principal */
  function init() {
    initWA();
    initLoader();
    initHeader();
    initReveal();

    /* --- clamps --- */
    const clamps = $$('[data-clamp]').map((el) => ({ el, mode: el.dataset.clamp, vis: true, tilt: $('.tilt', el), x: -1, t: -1 }));
    clamps.forEach((c) => buildClamp(c.el));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { const c = clamps.find((k) => k.el === e.target); if (c) c.vis = e.isIntersecting; }), { rootMargin: '100px' });
      clamps.forEach((c) => io.observe(c.el));
    }

    /* --- pins --- */
    const pins = $$('.pin').map((el) => ({ el, type: el.dataset.pin, ps: 0, last: -1 }));
    const state = { anat: 0, hero: 0 };
    const advLi = $$('#adv li'), vLi = $$('#vlist li'), calls = $$('.callout');
    const advN = $('#advN'), valveState = $('#valveState'), rulerT = $('#rulerT');
    if (!RM) { $('#adv').classList.add('live'); $('#vlist').classList.add('live'); }

    const updaters = {
      anat(ps) {
        state.anat = ps;
        const th = [.15, .30, .45, .60, .75];
        const n = th.filter((v) => ps >= v).length;
        advLi.forEach((li, i) => { li.classList.toggle('act', i === n - 1); li.classList.toggle('past', i < n - 1); });
        if (advN) advN.textContent = '0' + Math.max(1, n);
        [.35, .5, .65].forEach((v, i) => calls[i] && calls[i].classList.toggle('show', ps >= v));
      },
      tube(ps) {
        const m = 6.1 * clamp((ps - .35) / .35);
        if (rulerT) rulerT.textContent = m >= 6.09 ? '6.1 m · 20 ft' : m.toFixed(1) + ' m';
      },
      valve(ps) {
        const o = clamp((ps - .1) / .6), pct = Math.round(o * 100);
        if (valveState) valveState.textContent = pct <= 0 ? 'CERRADA' : pct >= 100 ? 'ABIERTA' : pct + ' %';
        const idx = Math.min(5, Math.floor(clamp((ps - .08) / .84) * 6));
        vLi.forEach((li, i) => li.classList.toggle('act', i === idx));
      },
      open() {}
    };
    function updatePins(initial) {
      const vh = window.innerHeight;
      pins.forEach((p) => {
        const r = p.el.getBoundingClientRect();
        if (!initial && (r.bottom < -400 || r.top > vh + 400)) return;
        const total = r.height - vh;
        const target = total > 1 ? clamp(-r.top / total) : 1;
        if (initial) p.ps = target; else { p.ps += (target - p.ps) * .085; if (Math.abs(target - p.ps) < .0006) p.ps = target; }
        if (Math.abs(p.ps - p.last) > .0002) {
          p.last = p.ps;
          p.el.style.setProperty('--p', p.ps.toFixed(4));
          if (updaters[p.type]) updaters[p.type](p.ps);
        }
      });
    }
    if (!RM) updatePins(true); else updaters.anat(1);

    /* --- impulsor --- */
    const impG = $('#impG');
    let impAnim = null;
    if (impG && !RM && impG.animate) {
      impAnim = impG.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 5000, iterations: Infinity });
    }

    /* --- riel y estaciones --- */
    const stations = $$('[data-station]');
    const rail = $('#rail'), dotsEl = $('#railDots'), railLabel = $('#railLabel'), progress = $('#progress');
    const dots = stations.map((s, i) => {
      const li = document.createElement('li');
      li.style.top = (stations.length > 1 ? i / (stations.length - 1) * 100 : 0) + '%';
      li.title = s.dataset.station;
      dotsEl.appendChild(li);
      return li;
    });
    const navLinks = $$('.hdr__nav a');
    let activeSt = -1;
    function updateStations() {
      const line = window.innerHeight * .4;
      let a = 0;
      stations.forEach((s, i) => { if (s.getBoundingClientRect().top < line) a = i; });
      if (a === activeSt) return;
      activeSt = a;
      dots.forEach((d, i) => { d.classList.toggle('act', i === a); d.classList.toggle('done', i < a); });
      railLabel.textContent = String(a + 1).padStart(2, '0') + ' · ' + stations[a].dataset.station;
      railLabel.style.top = 'calc(' + (stations.length > 1 ? a / (stations.length - 1) * 100 : 0) + '% - 10px)';
      const id = stations[a].id;
      navLinks.forEach((l) => l.classList.toggle('act', l.getAttribute('href') === '#' + id));
    }

    /* --- hero y flujo --- */
    const heroObj = $('#heroObj'), heroText = $('#heroText');
    const flowFrame = initFlow();

    /* --- varios por frame --- */
    const tl = $('#tl'), footWord = $('#footWord'), caps = $('#caps');
    let lastY = window.scrollY, vel = 0;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      mouse.tx = (e.clientX / window.innerWidth - .5) * 2; mouse.ty = (e.clientY / window.innerHeight - .5) * 2;
    }, { passive: true });
    window.addEventListener('deviceorientation', (e) => {
      if (FINE || e.gamma == null) return;
      mouse.tx = clamp(e.gamma / 30, -1, 1); mouse.ty = clamp((e.beta - 45) / 30, -1, 1);
    }, { passive: true });

    let t0 = performance.now();
    function frame(now) {
      const y = window.scrollY, vh = window.innerHeight;
      vel = lerp(vel, Math.abs(y - lastY), .18); lastY = y;

      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      const sp = clamp(y / max).toFixed(4);
      progress.style.setProperty('--sp', sp); rail.style.setProperty('--sp', sp);
      updateStations();

      if (!RM) {
        updatePins(false);
        const hs = clamp(y / vh);
        state.hero = hs;
        if (hs < 1.05) {
          if (heroObj) heroObj.style.transform = 'translateY(' + (-hs * 90).toFixed(1) + 'px) scale(' + (1 - .2 * hs).toFixed(3) + ')';
          if (heroText) { heroText.style.opacity = (1 - hs * 1.25).toFixed(3); heroText.style.transform = 'translateY(' + (-hs * 60).toFixed(1) + 'px)'; }
        }
        mouse.x = lerp(mouse.x, mouse.tx, .07); mouse.y = lerp(mouse.y, mouse.ty, .07);
        const sec = (now - t0) / 1000;
        clamps.forEach((c) => {
          if (!c.vis) return;
          let x = .2, tilt = 62;
          if (c.mode === 'hero') { const osc = .225 + .125 * Math.sin(sec / 8 * 6.283); x = lerp(osc, .6, state.hero); }
          else if (c.mode === 'anat') { x = easeOut(clamp((state.anat - .1) / .5)); tilt = lerp(62, 50, state.anat); }
          else if (c.mode === 'mini') { x = .26 + .08 * Math.sin(sec / 2.5); }
          if (Math.abs(x - c.x) > .001) { c.el.style.setProperty('--x', x.toFixed(3)); c.x = x; }
          if (Math.abs(tilt - c.t) > .01) { c.el.style.setProperty('--tilt', tilt.toFixed(2) + 'deg'); c.t = tilt; }
          if (c.tilt && (c.mode === 'hero' || c.mode === 'anat')) {
            c.tilt.style.setProperty('--rx', (mouse.x * 8).toFixed(2) + 'deg');
            c.tilt.style.setProperty('--ry', (-mouse.y * 8).toFixed(2) + 'deg');
          }
        });
        if (impAnim) impAnim.playbackRate = 1 + Math.min(vel * .06, 9);
        if (flowFrame) flowFrame(now);
      }

      if (tl) { const r = tl.getBoundingClientRect(); tl.style.setProperty('--tp', clamp((vh * .65 - r.top) / r.height).toFixed(3)); }
      if (footWord) {
        const r = footWord.getBoundingClientRect();
        footWord.style.setProperty('--fp', RM ? 1 : clamp((vh - r.top) / (r.height * 1.1)).toFixed(3));
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    /* --- selector de caudal --- */
    const range = $('#flow-range');
    if (range) {
      const items = $$('.caps__list li');
      const list = $('.caps__list');
      const pickV = $('#pickV'), pickOut = $('#pickOut'), pickCta = $('#pickCta');
      let touched = false;
      const upd = () => {
        const t = range.value / 1000;
        const v = Math.round(1800 * Math.pow(225000 / 1800, t) / 100) * 100;
        const names = [];
        items.forEach((li) => {
          const m = v >= +li.dataset.min && v <= +li.dataset.max;
          li.classList.toggle('match', m && touched);
          if (m) names.push($('.caps__m', li).textContent);
        });
        list.classList.toggle('filtering', touched);
        pickV.textContent = fmt(v) + ' l/h';
        pickOut.textContent = names.length ? 'Modelos que cubren ' + fmt(v) + ' l/h: ' + names.join(', ') : 'Cuéntanos tu caso y lo vemos';
        if (pickCta) {
          pickCta.textContent = names.length ? 'Quiero mi bomba para ' + fmt(v) + ' l/h' : 'Cuéntanos tu caso';
          setWa(pickCta, 'Hola, quiero cotizar una bomba sanitaria para ' + fmt(v) + ' l/h.' + (names.length ? ' Modelos que cubren ese caudal: ' + names.join(', ') + '.' : ''));
        }
      };
      range.addEventListener('input', () => { touched = true; upd(); });
      upd();
    }

    /* --- pestañas de conexiones --- */
    const tabs = $$('[role="tab"]');
    let tabName = 'Clamp', gasketName = 'Silicón';
    const connCta = $('#connCta');
    const updConn = () => setWa(connCta, 'Hola, quiero cotizar conexiones sanitarias (' + tabName + '), con empaque de ' + gasketName + '.');
    function selectTab(tab, focus) {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
        if (on && panel) {
          $$('.chip', panel).forEach((c, i) => c.animate && !RM && c.animate(
            [{ opacity: 0, transform: 'translateY(16px) scale(.96)' }, { opacity: 1, transform: 'none' }],
            { duration: 520, delay: i * 40, easing: 'cubic-bezier(.2,.7,.1,1)', fill: 'backwards' }));
        }
      });
      tabName = tab.dataset.tab;
      updConn();
      if (focus) tab.focus();
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => selectTab(t));
      t.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') selectTab(tabs[(i + 1) % tabs.length], true);
        else if (e.key === 'ArrowLeft') selectTab(tabs[(i - 1 + tabs.length) % tabs.length], true);
      });
    });
    tabs.forEach((t) => { const p = document.getElementById(t.getAttribute('aria-controls')); if (p) p.hidden = t.getAttribute('aria-selected') !== 'true'; });
    updConn();

    /* --- empaques --- */
    const mini = $('.clamp3d--mini');
    $$('.sw').forEach((sw) => sw.addEventListener('click', () => {
      $$('.sw').forEach((s) => { s.classList.toggle('on', s === sw); s.setAttribute('aria-checked', String(s === sw)); });
      mini.style.setProperty('--gasket', sw.dataset.gasket);
      gasketName = sw.dataset.name;
      $('#gasketName').textContent = gasketName;
      const tl2 = $('.tilt', mini);
      if (tl2 && tl2.animate && !RM) tl2.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(360deg)' }], { duration: 800, easing: 'cubic-bezier(.4,0,.2,1)' });
      updConn();
    }));

    /* --- spotlight y tilt de tarjetas --- */
    if (FINE) {
      document.addEventListener('pointermove', (e) => {
        const sp = e.target.closest && e.target.closest('.spot');
        if (sp) {
          const r = sp.getBoundingClientRect();
          sp.style.setProperty('--mx', (e.clientX - r.left) + 'px');
          sp.style.setProperty('--my', (e.clientY - r.top) + 'px');
        }
        const face = e.target.closest && e.target.closest('.chip__face');
        if (face) {
          const r = face.getBoundingClientRect();
          face.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 12).toFixed(1) + 'deg');
          face.style.setProperty('--rx', (-((e.clientY - r.top) / r.height - .5) * 12).toFixed(1) + 'deg');
        }
      }, { passive: true });
      document.addEventListener('pointerout', (e) => {
        const face = e.target.closest && e.target.closest('.chip__face');
        if (face && !face.contains(e.relatedTarget)) { face.style.setProperty('--rx', '0deg'); face.style.setProperty('--ry', '0deg'); }
      });
      const b3 = $('#brand3d');
      if (b3) {
        b3.addEventListener('pointermove', (e) => {
          const r = b3.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
          b3.style.setProperty('--rx', ((nx - .5) * 14).toFixed(1) + 'deg');
          b3.style.setProperty('--ry', (-(ny - .5) * 14).toFixed(1) + 'deg');
          b3.style.setProperty('--sx', (nx * 100).toFixed(0) + '%'); b3.style.setProperty('--sy', (ny * 100).toFixed(0) + '%');
        });
        b3.addEventListener('pointerleave', () => { b3.style.setProperty('--rx', '0deg'); b3.style.setProperty('--ry', '0deg'); });
      }
    }

    /* --- FAQ con altura animada --- */
    $$('.faq details').forEach((d) => {
      const s = $('summary', d);
      s.addEventListener('click', (e) => {
        if (RM) return;
        e.preventDefault();
        if (d.classList.contains('open')) {
          d.classList.remove('open');
          setTimeout(() => { if (!d.classList.contains('open')) d.removeAttribute('open'); }, 480);
        } else {
          d.setAttribute('open', '');
          requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('open')));
        }
      });
    });
    if (RM) $$('.faq details').forEach((d) => d.classList.add('open'));

    /* --- formulario → WhatsApp --- */
    const form = $('#form');
    if (form) {
      const okEl = $('#formOk');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = (n) => (form.elements[n].value || '').trim();
        const nombre = v('nombre');
        const field = $('#f-nombre').closest('.field');
        if (!nombre) {
          field.classList.add('bad');
          $('#e-nombre').textContent = 'Escribe tu nombre para poder atenderte.';
          $('#f-nombre').focus();
          return;
        }
        field.classList.remove('bad'); $('#e-nombre').textContent = '';
        const msg = ('Hola, soy ' + nombre + (v('empresa') ? ' de ' + v('empresa') : '') + '. Me interesa cotizar: ' + (v('producto') || 'productos de acero inoxidable') + '. Giro: ' + (v('giro') || 'no especificado') + '. ' + v('mensaje')).trim();
        okEl.textContent = 'Abriendo WhatsApp…';
        const w = window.open(waLink(msg), '_blank', 'noopener');
        if (!w) window.location.href = waLink(msg);
      });
      $('#f-nombre').addEventListener('input', () => { $('#f-nombre').closest('.field').classList.remove('bad'); $('#e-nombre').textContent = ''; });
    }

    /* --- botón flotante de WhatsApp --- */
    const wa = $('#wa'), bubble = $('#waBubble'), waBtn = $('#waBtn');
    if (wa && WA_OK) {
      setTimeout(() => { bubble.classList.add('show'); setTimeout(() => bubble.classList.remove('show'), 5500); }, 6000);
      if (FINE && !RM) {
        window.addEventListener('pointermove', (e) => {
          const r = waBtn.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy);
          waBtn.style.transform = d < 110 ? 'translate(' + (dx * .18).toFixed(1) + 'px,' + (dy * .18).toFixed(1) + 'px)' : '';
        }, { passive: true });
      }
      if ('IntersectionObserver' in window) {
        const hidden = new Set();
        const io = new IntersectionObserver((es) => {
          es.forEach((en) => { if (en.isIntersecting) hidden.add(en.target); else hidden.delete(en.target); });
          wa.classList.toggle('hide', window.innerWidth < 768 && hidden.size > 0);
        });
        [$('#form'), $('#foot')].forEach((n) => n && io.observe(n));
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
