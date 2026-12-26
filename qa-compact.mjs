import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("evidence", { recursive: true });
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const p = await b.newPage({
  hasTouch: true,
  reducedMotion: "reduce",
  viewport: { width: 390, height: 844 },
});
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.url());
});
await p.goto(process.env.URL || "http://localhost:5317");
await p.waitForSelector("#targets .active[style]");
async function shot(id) {
  await p.waitForTimeout(500);
  await p.screenshot({ path: "evidence/" + id + ".jpg", quality: 88 });
  console.log(id);
}
for (const [width, height] of [
  [390, 844],
  [768, 1024],
  [1024, 768],
  [844, 390],
  [360, 740],
  [430, 932],
  [1440, 900],
]) {
  await p.setViewportSize({ width, height });
  await shot(width);
  if (width === 390) {
    await p.tap("#prev");
    await shot("venus");
    await p.tap("#featured");
    await p.waitForSelector("#why:visible");
    await p.keyboard.press("Escape");
    await p.tap("#next");
  }
}
await p.setViewportSize({ width: 390, height: 844 });
await p.tap("#explore");
await p.waitForSelector("body.grid");
await p.tap("#explore");
await p.waitForSelector("#world-title:visible");
await p.tap("#menu");
await p.waitForSelector("#directory:visible");
await b.close();
assert.deepEqual(errors, []);
