// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Live local clock
const tick = () => {
  const t = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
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
      row.append(el("span", "now-n", `(${i + 1}/${data.items.length})`));
      const main = el("div");
      const top = el("div", "now-top");
      top.append(el("h3", null, it.project), el("span", "now-status s-" + it.status.toLowerCase(), it.status));
      main.append(top, el("p", "now-why", it.why), el("p", "now-next", "Next: " + it.next));
      row.append(main, el("span", "now-when", ago(it.updated)));
      box.append(row);
    });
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
  const dances = ['tap', 'step', 'wiggle', 'hop', 'moon', 'robot', 'cancan', 'peck', 'groove', 'shimmy'];
  loader.classList.add('d-' + dances[Math.floor(Math.random() * dances.length)]);
  const timers = [];
  const done = () => {
    timers.forEach(clearTimeout);
    root.classList.remove('is-loading');
    loader.remove();
    try { sessionStorage.setItem('danced', '1'); } catch (e) {}
  };
  const leave = () => {
    loader.classList.add('cover', 'leave');
    timers.push(setTimeout(done, 650));
  };
  timers.push(setTimeout(() => loader.classList.add('tada'), 2000));
  timers.push(setTimeout(() => loader.classList.add('cover'), 2700));
  timers.push(setTimeout(() => loader.classList.add('leave'), 3200));
  timers.push(setTimeout(done, 3850));
  // Click or any key skips it
  loader.addEventListener('click', () => { timers.forEach(clearTimeout); leave(); });
  addEventListener('keydown', function skip() { removeEventListener('keydown', skip); if (loader.isConnected) { timers.forEach(clearTimeout); leave(); } });
})();
