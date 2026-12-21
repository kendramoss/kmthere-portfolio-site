// Scroll reveals: add .in once an element is on screen
const revealer = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); revealer.unobserve(e.target); } });
}, { threshold: 0.2 }) : null;
function reveal(els) { els.forEach((el) => (revealer ? revealer.observe(el) : el.classList.add("in"))); }
reveal(document.querySelectorAll("[data-reveal]"));

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Live local clock
const tick = () => {
  const t = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Singapore" });
  document.querySelectorAll(".clock").forEach((el) => (el.textContent = t));
};
tick();
setInterval(tick, 10000);

// Side panel: mark the link for the section in view
const links = [...document.querySelectorAll(".side-nav a")];
const spy = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
    }
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
links.forEach((a) => {
  const target = document.querySelector(a.getAttribute("href"));
  if (target) spy.observe(target);
});

// Phone menu button
const side = document.querySelector(".side");
const toggle = document.querySelector(".side-toggle");
const setMenu = (open) => {
  side.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
};
toggle.addEventListener("click", () => setMenu(!side.classList.contains("open")));
links.forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && side.classList.contains("open")) { setMenu(false); toggle.focus(); }
});

// Now section: reads now.json
(async () => {
  const box = document.querySelector("[data-now]");
  const stamp = document.querySelector("[data-now-updated]");
  if (!box) return;
  const ago = (d) => {
    const n = Math.round((Date.now() - new Date(d)) / 864e5);
    if (n <= 0) return "today";
    if (n === 1) return "yesterday";
    if (n < 14) return n + " days ago";
    if (n < 60) return Math.round(n / 7) + " weeks ago";
    return Math.round(n / 30) + " months ago";
  };
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  try {
    const res = await fetch("now.json", { cache: "no-store" });
    const data = await res.json();
    stamp.textContent = "Updated " + ago(data.updated);
    data.items.forEach((it, i) => {
      const row = el("article", "now-item");
      row.dataset.reveal = "";
      row.style.setProperty("--d", i * 0.12 + "s");
      const main = el("div");
      const top = el("div", "now-top");
      top.append(el("h3", null, it.project), el("span", "now-status s-" + it.status.toLowerCase(), it.status));
      main.append(top, el("p", "now-why", it.why), el("p", "now-next", "Next: " + it.next));
      row.append(main, el("span", "now-when", ago(it.updated)));
      box.append(row);
    });
    reveal(box.querySelectorAll("[data-reveal]"));
  } catch {
    stamp.textContent = "";
    box.append(el("p", null, "Updates could not load."));
  }
})();

// Loader: first visit per tab session only. Picks a random dance, then ta-da, then squares carry the page in.
(function () {
  const root = document.documentElement;
  const loader = document.querySelector('.loader');
  if (!loader || !root.classList.contains('is-loading')) return;
  const dances = ['tap', 'step', 'wiggle', 'hop', 'moon', 'cancan', 'peck', 'groove', 'shimmy'];
  loader.classList.add('d-' + dances[Math.floor(Math.random() * dances.length)]);
  const timers = [];
  let leaving = false;
  const done = () => {
    timers.forEach(clearTimeout);
    root.classList.remove('is-loading');
    loader.remove();
    try { sessionStorage.setItem('danced', '1'); } catch (e) {}
  };
  // Squares: each cell waits by its distance from the bird, with a little ordered dither so the edge is not a perfect circle
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const COLORS = Array(14).fill('#1f4fff').concat(Array(5).fill('#19c37d'), ['#0b1220']);
  const SPREAD = .35, CELL = .35; // seconds: how long the wave takes to cross the screen, and how long one cell takes
  const leave = () => {
    if (leaving) return;
    leaving = true;
    timers.forEach(clearTimeout);
    const cell = innerWidth < 600 ? 32 : 40, W = innerWidth, H = innerHeight;
    const cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);
    const b = loader.querySelector('.loader-bird').getBoundingClientRect();
    const ox = b.left + b.width / 2, oy = b.top + b.height / 2;
    const maxd = Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => Math.hypot(x - ox, y - oy)));
    const grid = document.createElement('div');
    grid.className = 'loader-squares';
    grid.style.gridTemplateColumns = `repeat(${cols}, ${cell}px)`;
    grid.style.gridAutoRows = cell + 'px';
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const d = Math.hypot((c + .5) * cell - ox, (r + .5) * cell - oy) / maxd * SPREAD * .88 + BAYER[(r & 3) * 4 + (c & 3)] / 16 * SPREAD * .12;
      const i = document.createElement('i');
      i.style.setProperty('--d', d.toFixed(3) + 's');
      i.style.background = COLORS[Math.floor(Math.random() * COLORS.length)];
      grid.append(i);
    }
    loader.append(grid);
    void grid.offsetWidth;
    grid.classList.add('in');
    const full = (SPREAD + CELL) * 1000;
    // Every cell is full: swap the page in behind them, then shrink them away in the same order
    setTimeout(() => loader.classList.add('swapped'), full);
    setTimeout(() => { grid.classList.replace('in', 'out'); document.dispatchEvent(new Event('intro')); }, full + 100);
    setTimeout(done, full * 2 + 150);
  };
  timers.push(setTimeout(() => loader.classList.add('tada'), 1600));
  timers.push(setTimeout(leave, 2250));
  // Click or any key skips straight to the squares
  loader.addEventListener('click', leave);
  addEventListener('keydown', function skip() { removeEventListener('keydown', skip); if (loader.isConnected) leave(); });
})();

// First screen: heading rises, "complicated" settles, the scribble under "easy to use" uncoils
(function () {
  const hero = document.querySelector('.hero');
  const path = document.querySelector('.squig path');
  if (!hero || !path) return;
  hero.querySelectorAll('.cx .ch').forEach((c, i) => c.style.setProperty('--k', i));
  hero.querySelectorAll('.hero-services li').forEach((c, i) => c.style.setProperty('--k', i));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = 60;
  // A curly scribble (loops) and a straight line with the same number of points
  const curl = (t, a) => [t * 100 + a * 7 * Math.sin(t * 38), 6 + a * 5 * Math.cos(t * 38)];
  const draw = (a) => {
    let d = '';
    for (let i = 0; i <= N; i++) { const [x, y] = curl(i / N, a); d += (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2); }
    path.setAttribute('d', d);
  };
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  let raf;
  const tween = (from, to, ms, delay) => {
    cancelAnimationFrame(raf);
    const start = performance.now() + (delay || 0);
    const step = () => {
      const t = Math.min(1, Math.max(0, (performance.now() - start) / ms));
      draw(from + (to - from) * ease(t));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  const play = () => {
    hero.classList.add('intro');
    if (still) return draw(0);
    draw(1);
    tween(1, 0, 1100, 1000);
  };
  if (still) { draw(0); hero.classList.add('intro'); return; }
  draw(1);
  let played = false;
  const once = () => { if (!played) { played = true; play(); } };
  if (document.documentElement.classList.contains('is-loading')) {
    document.addEventListener('intro', once, { once: true });
    setTimeout(once, 6100); // the loader's own safety timeout is 6 s
  }
  else requestAnimationFrame(once);
  // Hover: curl up and straighten again
  const em = hero.querySelector('h1 em');
  em.addEventListener('mouseenter', () => { tween(0, 1, 350); setTimeout(() => tween(1, 0, 900), 380); });
})();

// Off screen: stats hexagon; hovering or tapping an activity shows what it builds in green
(function () {
  const box = document.querySelector('[data-hex]');
  if (!box) return;
  // Order: top, then clockwise. Keep in step with the table in index.html
  const STATS = [['Ambition', 4], ['Cognition', 4], ['Discipline', 5], ['Curiosity', 4], ['Resilience', 5], ['Creativity', 2]];
  // What each activity builds (same as the blue line under each node)
  const BUILDS = {
    hack: ['Ambition', 'Curiosity', 'Creativity', 'Cognition'],
    chess: ['Cognition', 'Resilience', 'Curiosity'],
    ff: ['Ambition', 'Discipline', 'Resilience', 'Cognition'],
    golf: ['Discipline', 'Curiosity'],
    climb: ['Cognition', 'Resilience', 'Curiosity'],
    tkd: ['Discipline'],
  };
  const NS = 'http://www.w3.org/2000/svg';
  const R = 130, CX = 210, CY = 190;
  const pt = (i, v) => { const a = -Math.PI / 2 + i * Math.PI / 3, r = R * v / 5; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };
  const poly = (vals) => vals.map((v, i) => pt(i, v).map((n) => n.toFixed(1)).join(',')).join(' ');
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const svg = el('svg', { class: 'hex', viewBox: '0 0 420 390', role: 'img', 'aria-label': 'Stats hexagon. The same numbers are in the table under the What backs each stat button.' });
  for (let l = 1; l <= 5; l++) svg.append(el('polygon', { points: poly(Array(6).fill(l)), fill: 'none', stroke: l === 5 ? 'rgb(11 18 32 / .16)' : 'rgb(11 18 32 / .08)' }));
  STATS.forEach((_, i) => { const [x, y] = pt(i, 5); svg.append(el('line', { x1: CX, y1: CY, x2: x, y2: y, stroke: 'rgb(11 18 32 / .08)' })); });
  svg.append(el('polygon', { points: poly(STATS.map((s) => s[1])), fill: 'rgb(31 79 255 / .14)', stroke: '#1f4fff', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  const share = el('polygon', { class: 'share', points: poly(Array(6).fill(0)), fill: 'rgb(25 195 125 / .22)', stroke: '#19c37d', 'stroke-width': 2, 'stroke-linejoin': 'round', opacity: 0 });
  svg.append(share);
  STATS.forEach((s, i) => {
    const [x, y] = pt(i, s[1]);
    svg.append(el('circle', { cx: x, cy: y, r: 5, fill: '#1f4fff', stroke: '#fff', 'stroke-width': 2 }));
    const [lx, ly] = pt(i, 6.1);
    const anchor = Math.abs(lx - CX) < 2 ? 'middle' : lx > CX ? 'start' : 'end';
    const t = el('text', { x: lx.toFixed(1), y: (ly + (i === 0 ? -10 : i === 3 ? 12 : 0)).toFixed(1), 'text-anchor': anchor, 'font-size': 14, fill: '#0b1220' });
    const n = el('tspan', { 'font-weight': 600 }); n.textContent = s[0];
    const v = el('tspan', { x: lx.toFixed(1), dy: 17, fill: '#5d6679', 'font-size': 13 }); v.textContent = s[1] + '/5';
    t.append(n, v); svg.append(t);
  });
  box.append(svg);

  const key = document.querySelector('.share-key'), hint = document.querySelector('.share-hint'), name = document.querySelector('[data-share-name]');
  const graph = document.querySelector('[data-graph]');
  const nodes = [...graph.querySelectorAll('button.node')];
  const lines = [...graph.querySelectorAll('.edges line')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  graph.addEventListener('transitionend', () => graph.classList.add('settled'), { once: true });
  setTimeout(() => graph.classList.add('settled'), 3000);
  // The green shape grows out of the centre and slides from one activity's shape to the next
  let cur = Array(6).fill(0), raf;
  const morph = (to, done) => {
    cancelAnimationFrame(raf);
    if (still) { cur = to; share.setAttribute('points', poly(cur)); return done && done(); }
    const from = cur.slice(), t0 = performance.now(), ms = 520;
    const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms), e = ease(t);
      cur = from.map((f, i) => f + (to[i] - f) * e);
      share.setAttribute('points', poly(cur));
      if (t < 1) raf = requestAnimationFrame(step); else if (done) done();
    };
    raf = requestAnimationFrame(step);
  };
  let pinned = null;
  const show = (btn) => {
    nodes.forEach((b) => { b.setAttribute('aria-pressed', String(b === btn && b === pinned)); b.classList.toggle('on', b === btn); });
    lines.forEach((l) => l.classList.toggle('on', !!btn && l.dataset.to === btn.dataset.act));
    graph.classList.toggle('is-on', !!btn);
    if (!btn) { key.hidden = true; hint.hidden = false; morph(Array(6).fill(0), () => { if (!graph.classList.contains('is-on')) share.setAttribute('opacity', 0); }); return; }
    const builds = BUILDS[btn.dataset.act] || [];
    // An activity's share: up to 4 (capped at my overall score) where it builds a stat, 1 where it doesn't
    share.setAttribute('opacity', 1);
    morph(STATS.map(([s, v]) => (builds.includes(s) ? Math.min(v, 4) : 1)));
    name.textContent = btn.querySelector('strong').textContent;
    key.hidden = false; hint.hidden = true;
  };
  nodes.forEach((b) => {
    b.addEventListener('mouseenter', () => show(b));
    b.addEventListener('focus', () => show(b));
    b.addEventListener('mouseleave', () => show(pinned));
    b.addEventListener('blur', () => show(pinned));
    b.addEventListener('click', () => { pinned = pinned === b ? null : b; show(pinned || b); b.setAttribute('aria-pressed', String(pinned === b)); });
  });
  // Blue shape grows in when the stats come into view
  const me = svg.querySelector('polygon[stroke="#1f4fff"]');
  if (!still && 'IntersectionObserver' in window) {
    const target = STATS.map((s) => s[1]);
    me.setAttribute('points', poly(Array(6).fill(0)));
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - t0) / 900), e = 1 - Math.pow(1 - t, 3);
        me.setAttribute('points', poly(target.map((v) => v * e)));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: .4 });
    io.observe(svg);
  }
})();

// Work: the main project changes every 6 s (soft crossfade). Pick a card to show it now.
// Hovering or focusing the main project pauses it; reduced motion never changes it on its own.
(function () {
  const feat = document.querySelector('[data-feature]');
  if (!feat) return;
  const slides = [...feat.querySelectorAll('.slide')];
  const picks = [...feat.querySelectorAll('.pick')];
  const strip = feat.querySelector('[data-strip]');
  const stage = feat.querySelector('.stage');
  const pauseBtn = feat.querySelector('[data-pause]');
  const prev = feat.querySelector('[data-prev]'), next = feat.querySelector('[data-next]');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MS = 6000;
  let cur = 0, timer = null, left = MS, started = 0, inView = false, hovering = false, stopped = false, announce = false;

  const keepInStrip = (el) => {
    const a = el.offsetLeft - strip.offsetLeft, b = a + el.offsetWidth;
    if (a < strip.scrollLeft || b > strip.scrollLeft + strip.clientWidth) strip.scrollTo({ left: a, behavior: still ? 'auto' : 'smooth' });
  };
  const show = (i, fromUser) => {
    cur = (i + slides.length) % slides.length;
    slides.forEach((s, k) => { const on = k === cur; s.classList.toggle('is-on', on); s.toggleAttribute('inert', !on); on ? s.removeAttribute('aria-hidden') : s.setAttribute('aria-hidden', 'true'); });
    picks.forEach((p, k) => { p.classList.toggle('is-on', k === cur); p.setAttribute('aria-current', String(k === cur)); });
    // restart the progress bar
    const bar = picks[cur].querySelector('.bar span'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
    if (!fromUser || !hovering) keepInStrip(picks[cur]);
    left = MS; schedule();
  };
  const running = () => !still && !stopped && inView && !hovering;
  const schedule = () => {
    clearTimeout(timer);
    feat.classList.toggle('playing', !still && !stopped);
    feat.classList.toggle('paused', !running());
    // Screen readers hear the change only when someone chose it, never while it rotates on its own
    stage.setAttribute('aria-live', announce || still || stopped ? 'polite' : 'off');
    if (!running()) return;
    started = performance.now();
    timer = setTimeout(() => { announce = false; show(cur + 1); }, left);
  };
  const hold = () => { if (timer && running()) left -= performance.now() - started; clearTimeout(timer); timer = null; };

  picks.forEach((p, k) => p.addEventListener('click', () => { announce = true; show(k, true); }));
  stage.addEventListener('mouseenter', () => { hold(); hovering = true; schedule(); });
  stage.addEventListener('mouseleave', () => { hovering = false; schedule(); });
  stage.addEventListener('focusin', () => { hold(); hovering = true; schedule(); });
  stage.addEventListener('focusout', () => { hovering = false; schedule(); });
  pauseBtn.addEventListener('click', () => {
    hold(); stopped = !stopped;
    pauseBtn.setAttribute('aria-label', stopped ? 'Play the slideshow' : 'Pause the slideshow');
    pauseBtn.firstElementChild.textContent = stopped ? '▶' : '❚❚';
    schedule();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => { const v = es[0].isIntersecting; if (v === inView) return; if (!v) hold(); inView = v; schedule(); }, { threshold: .35 }).observe(stage);
  } else { inView = true; }

  // Arrows scroll the row by one card; they grey out at each end
  const step = () => picks[0].offsetWidth + 24;
  prev.addEventListener('click', () => strip.scrollBy({ left: -step(), behavior: still ? 'auto' : 'smooth' }));
  next.addEventListener('click', () => strip.scrollBy({ left: step(), behavior: still ? 'auto' : 'smooth' }));
  const ends = () => { prev.disabled = strip.scrollLeft < 4; next.disabled = strip.scrollLeft + strip.clientWidth > strip.scrollWidth - 4; };
  strip.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends); ends();

  // Drag the row sideways with a mouse (touch already scrolls)
  let down = null;
  strip.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) down = { x: e.clientX, s: strip.scrollLeft, moved: false }; });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    if (!down.moved && Math.abs(dx) > 6) { down.moved = true; strip.classList.add('dragging'); }
    if (down.moved) strip.scrollLeft = down.s - dx;
  });
  addEventListener('pointerup', () => { if (down && down.moved) setTimeout(() => strip.classList.remove('dragging'), 0); down = null; });
  schedule();
})();

// Off screen: a synaptic plexus. Activities that build the same attribute are linked (the more shared, the stronger),
// small points drift and join up when close, and signals travel along the links. Hover an activity to fire its links.
(function () {
  const graph = document.querySelector('[data-graph]');
  const cv = graph && graph.querySelector('.plexus');
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAD = 40, BLUE = '31,79,255', GREEN = '25,195,125', INK = '11,18,32';
  graph.classList.add('has-plexus');

  // Nodes from the page: position in % of the graph, and the attributes listed under each
  const els = [...graph.querySelectorAll('.node')];
  const N = els.map((el) => ({
    el, key: el.dataset.act || (el.classList.contains('me') ? 'me' : 'op'),
    px: parseFloat(el.style.getPropertyValue('--x')) / 100, py: parseFloat(el.style.getPropertyValue('--y')) / 100,
    attrs: (el.querySelector('.attrs') || { textContent: '' }).textContent.split('·').map((t) => t.trim()).filter(Boolean),
    r: 0,
  }));
  const by = Object.fromEntries(N.map((n) => [n.key, n]));
  // Links: me to every activity, chess to open-point, and every pair of activities that share an attribute
  const L = [];
  N.forEach((n) => { if (n.attrs.length) L.push({ a: by.me, b: n, shared: [], kind: 'me' }); });
  L.push({ a: by.chess, b: by.op, shared: [], kind: 'proj' });
  const acts = N.filter((n) => n.attrs.length);
  acts.forEach((a, i) => acts.slice(i + 1).forEach((b) => {
    const shared = a.attrs.filter((t) => b.attrs.includes(t));
    if (shared.length) L.push({ a, b, shared, kind: 'syn' });
  }));
  L.forEach((l, i) => (l.bend = (i % 2 ? 1 : -1) * (l.kind === 'syn' ? .16 : .05)));

  let W = 0, H = 0, dpr = 1;
  const size = () => {
    const r = graph.getBoundingClientRect();
    W = r.width + PAD * 2; H = r.height + PAD * 2; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    N.forEach((n) => { n.x = PAD + n.px * r.width; n.y = PAD + n.py * r.height; n.r = n.el.querySelector('.dot').offsetWidth / 2; });
  };
  // Drifting points
  const P = Array.from({ length: 64 }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - .5) * .00035, vy: (Math.random() - .5) * .00035, s: 1 + Math.random() * 1.6 }));
  const ctrl = (l) => { const mx = (l.a.x + l.b.x) / 2, my = (l.a.y + l.b.y) / 2, dx = l.b.x - l.a.x, dy = l.b.y - l.a.y; return [mx - dy * l.bend, my + dx * l.bend]; };
  const at = (l, t, rev) => { const [cx, cy] = ctrl(l); if (rev) t = 1 - t; const u = 1 - t; return [u * u * l.a.x + 2 * u * t * cx + t * t * l.b.x, u * u * l.a.y + 2 * u * t * cy + t * t * l.b.y]; };
  const pulses = [];
  const fire = (l, from, col) => pulses.push({ l, rev: l.b === from, t: 0, col, sp: .012 + Math.random() * .006 });

  let active = null, lastFire = 0, lastIdle = 0, run = false, raf;
  const setActive = (n) => {
    if (n === active) return;
    active = n; lastFire = 0;
    N.forEach((m) => m.el.classList.remove('near'));
    if (n) L.forEach((l) => { if (l.a === n || l.b === n) (l.a === n ? l.b : l.a).el.classList.add('near'); });
  };
  graph.querySelectorAll('button.node').forEach((b) => {
    const n = N.find((m) => m.el === b);
    ['mouseenter', 'focus'].forEach((e) => b.addEventListener(e, () => setActive(n)));
    ['mouseleave', 'blur'].forEach((e) => b.addEventListener(e, () => setActive(N.find((m) => m.el.getAttribute('aria-pressed') === 'true') || null)));
  });

  const draw = (now) => {
    ctx.clearRect(0, 0, W, H);
    // plexus points and their links
    if (!still) P.forEach((p) => { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > 1) p.vx *= -1; if (p.y < 0 || p.y > 1) p.vy *= -1; });
    const pts = P.map((p) => [p.x * W, p.y * H, p.s]);
    const D = Math.min(110, W / 7);
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
        if (d < D) { ctx.strokeStyle = `rgba(${INK},${(1 - d / D) * .1})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke(); }
      }
      N.forEach((n) => {
        const d = Math.hypot(pts[i][0] - n.x, pts[i][1] - n.y);
        if (d < D * 1.3 && d > n.r) { ctx.strokeStyle = `rgba(${BLUE},${(1 - d / (D * 1.3)) * .22})`; ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(n.x, n.y); ctx.stroke(); }
      });
      ctx.fillStyle = `rgba(${BLUE},.35)`; ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], pts[i][2], 0, 7); ctx.fill();
    }
    // links between nodes
    L.forEach((l) => {
      const lit = active && (l.a === active || l.b === active);
      const [cx, cy] = ctrl(l);
      const base = l.kind === 'me' ? .3 : l.kind === 'proj' ? .8 : .18 + l.shared.length * .12;
      ctx.strokeStyle = lit ? `rgba(${GREEN},.95)` : `rgba(${l.kind === 'syn' ? BLUE : INK},${active ? base * .35 : base})`;
      ctx.lineWidth = lit ? 2.5 : l.kind === 'syn' ? .75 + l.shared.length * .5 : 1.5;
      ctx.beginPath(); ctx.moveTo(l.a.x, l.a.y); ctx.quadraticCurveTo(cx, cy, l.b.x, l.b.y); ctx.stroke();
    });
    // shared attribute names on the hovered activity's links
    if (active) {
      ctx.font = '600 11px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      L.forEach((l) => {
        if (!l.shared.length || (l.a !== active && l.b !== active)) return;
        const [x, y] = at(l, .5), t = l.shared.join(' · '), w = ctx.measureText(t).width + 12;
        ctx.fillStyle = '#fff'; ctx.strokeStyle = `rgba(${GREEN},.95)`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y - 10, w, 20, 10) : ctx.rect(x - w / 2, y - 10, w, 20); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0c6b43'; ctx.fillText(t, x, y + .5);
      });
    }
    // signals
    if (!still) {
      if (active && now - lastFire > 650) { lastFire = now; L.forEach((l) => { if (l.a === active || l.b === active) fire(l, active, GREEN); }); }
      if (!active && now - lastIdle > 900) { lastIdle = now; const l = L[Math.floor(Math.random() * L.length)]; fire(l, Math.random() < .5 ? l.a : l.b, BLUE); }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i]; p.t += p.sp;
        if (p.t >= 1) { pulses.splice(i, 1); continue; }
        const [x, y] = at(p.l, p.t, p.rev), a = Math.sin(Math.PI * p.t);
        ctx.fillStyle = `rgba(${p.col},${a})`; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fill();
        const [x2, y2] = at(p.l, Math.max(0, p.t - .05), p.rev);
        ctx.strokeStyle = `rgba(${p.col},${a * .5})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x, y); ctx.stroke();
      }
    }
    if (run && !still) raf = requestAnimationFrame(draw);
  };
  const start = () => { if (run) return; run = true; raf = requestAnimationFrame(draw); };
  const stop = () => { run = false; cancelAnimationFrame(raf); };
  size(); draw(0);
  if ('ResizeObserver' in window) new ResizeObserver(() => { size(); if (!run) draw(performance.now()); }).observe(graph);
  if (still) { graph.addEventListener('mouseover', () => draw(0)); graph.addEventListener('focusin', () => requestAnimationFrame(() => draw(0))); graph.addEventListener('mouseout', () => requestAnimationFrame(() => draw(0))); return; }
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => (es[0].isIntersecting ? start() : stop())).observe(graph);
  else start();
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
})();

// Off screen: the activity note follows the cursor and sits on the side facing away from the centre (me),
// so it covers the outer edge, not the links. Keyboard focus puts it just outside the node, also facing out.
(function () {
  const graph = document.querySelector('[data-graph]');
  if (!graph || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const me = graph.querySelector('.node.me');
  const box = document.createElement('div');
  box.className = 'float-note'; box.setAttribute('aria-hidden', 'true');
  graph.append(box); graph.classList.add('has-float');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = null, tx = 0, ty = 0, x = 0, y = 0, raf = null;
  const centre = () => { const g = graph.getBoundingClientRect(), m = me.getBoundingClientRect(); return [m.left + m.width / 2 - g.left, m.top + m.height / 2 - g.top]; };
  // Put the box's nearest corner 18px from the point, on the side away from the centre
  const aim = (px, py) => {
    const [cx, cy] = centre(), w = box.offsetWidth, h = box.offsetHeight, gap = 18;
    tx = px >= cx ? px + gap : px - gap - w;
    ty = py >= cy ? py + gap : py - gap - h;
    tx = Math.max(-24, tx); // stay clear of the side panel
    if (!raf) raf = requestAnimationFrame(move);
  };
  const move = () => {
    const k = still ? 1 : .25;
    x += (tx - x) * k; y += (ty - y) * k;
    box.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(move) : null;
  };
  const open = (btn, px, py) => {
    const note = btn.querySelector('.node-note');
    if (!note) return;
    if (cur !== btn) {
      box.innerHTML = '';
      const t = document.createElement('strong'); t.textContent = btn.querySelector('strong').textContent;
      box.append(t, note.textContent);
      const first = !cur; cur = btn;
      aim(px, py);
      if (first) { x = tx; y = ty; box.style.transform = `translate(${x}px, ${y}px)`; }
    }
    box.classList.add('show');
  };
  const close = () => { cur = null; box.classList.remove('show'); };
  const rel = (e) => { const g = graph.getBoundingClientRect(); return [e.clientX - g.left, e.clientY - g.top]; };
  graph.querySelectorAll('button.node').forEach((b) => {
    b.addEventListener('mouseenter', (e) => { cur = null; open(b, ...rel(e)); });
    b.addEventListener('mousemove', (e) => aim(...rel(e)));
    b.addEventListener('mouseleave', close);
    b.addEventListener('focus', () => {
      if (b.matches(':hover')) return;
      const g = graph.getBoundingClientRect(), d = b.querySelector('.dot').getBoundingClientRect(), [cx, cy] = centre();
      const nx = d.left + d.width / 2 - g.left, ny = d.top + d.height / 2 - g.top;
      cur = null; open(b, nx + Math.sign(nx - cx || 1) * d.width / 2, ny + Math.sign(ny - cy || 1) * d.height / 2);
    });
    b.addEventListener('blur', close);
  });
})();

// Stats: swap between the hexagon and the table of what backs each stat
(function () {
  const btn = document.querySelector('.stats-toggle');
  if (!btn) return;
  const notes = document.getElementById('stats-notes'), hex = document.querySelector('[data-hex]'), key = document.querySelector('.stats-key');
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Back to the hexagon' : 'What backs each stat';
    notes.hidden = !open; hex.hidden = open; key.hidden = open;
  });
})();
