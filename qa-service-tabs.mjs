import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox", "--disable-webgl"],
});
const c = await b.newContext({
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
  hasTouch: true,
});
const p = await c.newPage();
const base = process.env.URL || "http://localhost:5190/";
const bad = [];
c.on("page", (page) => {
  page.on("pageerror", (e) => bad.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) bad.push(r.url());
  });
});
for (const [category, n] of [
  ["offline", 2],
  ["digital", 5],
]) {
  await p.goto(base + "#" + category);
  let rows = p.locator("#" + category + " .offer");
  await rows.first().waitFor();
  assert.equal(await rows.count(), n);
  for (let i = 0; i < n; i++) {
    let d = rows.nth(i);
    await d.locator("summary").tap();
    let part = await d.getAttribute("data-part");
    const [tab] = await Promise.all([
      c.waitForEvent("page"),
      d.locator(".expand").tap(),
    ]);
    await tab.waitForSelector(".reading .offer[open]");
    assert.equal(await tab.locator(".offer[open]:visible").count(), n);
    assert.equal(await tab.locator(".offer:visible li").count(), n*4);
    await tab.locator('[data-part="'+part+'"] img').evaluate(el=>el.decode());
    await tab.close();
    console.log(part);
  }
}
await p.goto(base + "#contact");
await p.locator("#contact form button").click();
assert.equal(
  await p.locator("input[name=name]").evaluate((e) => e.validity.valueMissing),
  true,
);
await b.close();
assert.deepEqual(bad, []);
console.log("7 tabs, assets, contact validation passed");
