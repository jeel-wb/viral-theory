import { chromium } from "playwright";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox", "--disable-webgl"],
});
const p = await b.newPage({
  hasTouch: true,
  reducedMotion: "reduce",
  viewport: { width: 360, height: 740 },
});
await p.goto(process.env.URL || "http://localhost:5317");
await p.waitForSelector("#world-title", { state: "attached" });
await p.evaluate(async () => {
  document.body.classList.remove("fallback");
  document.body.classList.add("single");
  await document.fonts.ready;
});
for (const [width, height] of [
  [320, 568],
  [360, 640],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [568, 320],
  [740, 360],
  [844, 390],
  [960, 560],
  [1280, 800],
]) {
  await p.setViewportSize({ width, height });
  const stats = await p.evaluate(async () => {
    document.body.classList.add("single");
    const r = (id) => document.querySelector(id).getBoundingClientRect();
    let top = 1000,
      edge = 1000,
      gap = 1000;
    for (let i = 0; i < 10; i++) {
      document.querySelector("#next").click();
      top = Math.min(top, r("#featured").top - r("#world-text").bottom);
      edge = Math.min(
        edge,
        innerWidth - document.querySelector("#world-title").scrollWidth,
      );
      gap = Math.min(
        gap,
        Math.max(
          r("#featured").left - r("#prev span").right,
          r("#prev span").top - r("#featured").bottom,
        ),
      );
    }
    return [top, edge, gap].map(Math.round);
  });
  console.log(width, stats);
}
await b.close();
