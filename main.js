// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Live local clock
const tick = () => {
  const t = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  document.querySelectorAll(".clock").forEach((el) => (el.textContent = t));
};
tick();
setInterval(tick, 10000);

// Menu
const btn = document.querySelector(".menu-btn");
const menu = document.getElementById("menu");
const setMenu = (open) => {
  btn.setAttribute("aria-expanded", String(open));
  btn.textContent = open ? "Close" : "Menu";
  menu.hidden = !open;
};
btn.addEventListener("click", () => setMenu(menu.hidden));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { setMenu(false); btn.focus(); } });
document.addEventListener("click", (e) => { if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) setMenu(false); });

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
