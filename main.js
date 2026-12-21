// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Header border once the page scrolls
const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// Highlight the nav link for the section in view
const links = [...document.querySelectorAll("nav a")];
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      links.forEach((a) =>
        a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id)
      );
    }
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
links.forEach((a) => {
  const target = document.querySelector(a.getAttribute("href"));
  if (target) observer.observe(target);
});
