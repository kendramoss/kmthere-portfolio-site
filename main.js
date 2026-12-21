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

// Loader: first visit per tab session only. Picks a random dance, then ta-da, then the page.
(function () {
  const root = document.documentElement;
  const loader = document.querySelector('.loader');
  if (!loader || !root.classList.contains('is-loading')) return;
  const dances = ['tap', 'step', 'wiggle', 'hop', 'moon', 'cancan', 'peck', 'groove', 'shimmy'];
  loader.classList.add('d-' + dances[Math.floor(Math.random() * dances.length)]);
  const timers = [];
  const done = () => {
    timers.forEach(clearTimeout);
    root.classList.remove('is-loading');
    loader.remove();
    document.dispatchEvent(new Event('intro'));
    try { sessionStorage.setItem('danced', '1'); } catch (e) {}
  };
  const leave = () => {
    loader.classList.add('cover', 'leave');
    timers.push(setTimeout(done, 650));
  };
  timers.push(setTimeout(() => loader.classList.add('tada'), 1600));
  timers.push(setTimeout(() => loader.classList.add('cover'), 2250));
  timers.push(setTimeout(() => loader.classList.add('leave'), 2750));
  timers.push(setTimeout(done, 3400));
  // Click or any key skips it
  loader.addEventListener('click', () => { timers.forEach(clearTimeout); leave(); });
  addEventListener('keydown', function skip() { removeEventListener('keydown', skip); if (loader.isConnected) { timers.forEach(clearTimeout); leave(); } });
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
  const svg = el('svg', { class: 'hex', viewBox: '0 0 420 390', role: 'img', 'aria-label': 'Stats hexagon. The same numbers are in the table below.' });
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
  let cur = 0, timer = null, left = MS, started = 0, inView = false, hovering = false, stopped = false;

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
    if (!running()) return;
    started = performance.now();
    timer = setTimeout(() => show(cur + 1), left);
  };
  const hold = () => { if (timer && running()) left -= performance.now() - started; clearTimeout(timer); timer = null; };

  picks.forEach((p, k) => p.addEventListener('click', () => show(k, true)));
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
