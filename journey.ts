export const labels = [
  "The Viral Theory",
  "Social Media Marketing",
  "Design & Print Media",
  "Tech Development",
  "Branding & Strategy",
  "Performance Marketing",
  "SEO",
  "Customised Solutions",
  "About & Process",
  "Contact",
];
export const compact = matchMedia(
  "(max-width: 959px), (orientation: portrait)",
);
export const journey = { index: 3, overview: false };
export function controls(nodes: HTMLAnchorElement[], refresh: () => void) {
  const body = document.body;
  body.insertAdjacentHTML(
    "beforeend",
    `<div id="intro"><strong>THE VIRAL THEORY</strong><div>Data finds your people. <em>Emotion wins them.</em></div><p>Explore our universe of branding, marketing, design and technology. Each world represents a different way to grow your brand.</p></div>
<nav id="journey" aria-label="Worlds"><button aria-label="Previous world" id="prev">‹</button><a id="featured" aria-live="polite"></a><button aria-label="Next world" id="next">›</button></nav>`,
  );
  const el = (s: string) => document.getElementById(s)!;
  const current = el("featured") as HTMLAnchorElement;
  const explore = el("explore"),
    original = explore.innerHTML;
  function sync() {
    const small = compact.matches;
    const grid = small && journey.overview;
    body.classList.toggle("grid", grid);
    body.classList.toggle("single", small && !grid);
    current.href = nodes[journey.index].href;
    current.innerHTML =
      "<small>" +
      nodes[journey.index].hash.slice(1) +
      "</small>" +
      labels[journey.index];
    explore.innerHTML = small
      ? grid
        ? "Return to journey"
        : "Solar system overview"
      : original;
    nodes.forEach((a, i) => {
      a.classList.toggle("active", journey.index === i);
      a.tabIndex = small && !grid ? -1 : 0;
    });
    refresh();
  }
  function step(d: number) {
    if (!compact.matches || journey.overview || location.hash) return;
    journey.index = (journey.index + d + 10) % 10;
    sync();
    if (!body.classList.contains("still"))
      current.animate(
        [
          { opacity: 0.3, transform: "translateY(6px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 360 },
      );
  }
  el("prev").onclick = () => step(-1);
  el("next").onclick = () => step(1);
  explore.onclick = () => {
    if (compact.matches) {
      journey.overview = !journey.overview;
      sync();
    } else location.hash = "directory";
  };
  nodes.forEach((a, i) =>
    a.addEventListener("click", () => {
      journey.index = i;
      sync();
    }),
  );
  compact.addEventListener("change", sync);
  let last = 0,
    dx = 0,
    dy = 0;
  addEventListener(
    "wheel",
    (e) => {
      if (
        !e.ctrlKey &&
        Math.abs(e.deltaY) > 5 &&
        performance.now() - last > 520
      ) {
        step(Math.sign(e.deltaY));
        last = performance.now();
      }
    },
    { passive: true },
  );
  addEventListener("keydown", (e) => {
    if (e.key.startsWith("Arrow"))
      step(["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 1);
  });
  addEventListener(
    "touchstart",
    (e) => {
      dx = e.touches[0].clientX;
      dy = e.touches[0].clientY;
    },
    { passive: true },
  );
  addEventListener(
    "touchend",
    (e) => {
      const x = dx - e.changedTouches[0].clientX,
        y = dy - e.changedTouches[0].clientY,
        d = Math.abs(x) > Math.abs(y) ? x : y;
      // Some touch browsers suppress the first synthetic click after a swipe.
      const control = (e.target as Element).closest<HTMLElement>(
        "#prev,#next,#featured,#explore",
      );
      if (
        control &&
        compact.matches &&
        !location.hash &&
        Math.abs(d) < 12 &&
        e.cancelable &&
        e.touches.length === 0
      ) {
        e.preventDefault();
        control.click();
        return;
      }
      if (
        Math.abs(d) > 38 &&
        compact.matches &&
        !journey.overview &&
        !location.hash
      ) {
        if (e.cancelable) e.preventDefault();
        step(Math.sign(d));
      }
    },
    { passive: false },
  );
  sync();
}
