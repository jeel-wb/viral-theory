import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("evidence", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const context = await browser.newContext({
  reducedMotion: "reduce",
  hasTouch: true,
  viewport: { width: 1440, height: 900 },
});
const url = process.env.URL || "http://localhost:5190";
const errors = [];
context.on("page", (p) => {
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
});
const p = await context.newPage();
async function shot(page, id) {
  await page.waitForSelector("main.ready article:visible");
  await page.waitForTimeout(550);
  await page.screenshot({ path: "evidence/" + id + ".jpg", quality: 88 });
  assert(
    await page.evaluate(
      () =>
        document.querySelector("main").scrollWidth <=
        document.querySelector("main").clientWidth + 1,
    ),
  );
  console.log(id);
}
async function popup(sel, id) {
  const [tab] = await Promise.all([
    context.waitForEvent("page"),
    p.locator(sel).click(),
  ]);
  await tab.setViewportSize(p.viewportSize());
  await tab.waitForSelector(".reading main.ready");
  await shot(tab, id);
  assert.equal(await tab.locator(".expand:visible").count(), 0);
  if (id === "story")
    assert.equal(await tab.locator("#about img:visible").count(), 2);
  else assert.equal(await tab.locator(".offer[open]:visible").count(), 5);
  await tab.close();
}
await p.goto(url + "/#sun");
await p.waitForFunction(() => document.querySelector("canvas").width > 300);
await shot(p, "about");
await popup("#about .feature-art .expand", "story");
for (const [width, height] of [
  [390, 844],
  [768, 1024],
  [360, 800],
]) {
  await p.setViewportSize({ width, height });
  await shot(p, "about" + width);
}
await p.locator("#about .cta").tap();
await p.waitForSelector("#why:visible");
await shot(p, "why");
await p.tap('#why [href="#digital"]');
await p.waitForSelector("#digital:visible");
await p.locator("#digital summary").first().tap();
await shot(p, "digital");
await popup("#digital .offer[open] .expand", "social");
await p.setViewportSize({ width: 1024, height: 768 });
await p.goto(url + "/#offline");
await shot(p, "offline");
await p.locator("#offline .offer summary").last().click();
console.log(errors);
await browser.close();
assert.deepEqual(errors, []);
