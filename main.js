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
