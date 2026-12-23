import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync("qa", { recursive: true });
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const errors = [];
const p = await b.newPage({ reducedMotion: "reduce", hasTouch: true });
p.setDefaultTimeout(45000);
p.on("pageerror", (e) => errors.push(String(e)));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
p.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.url());
});
const url = "http://localhost:5173";
await p.goto(url);
await p.waitForSelector("#targets a[style]");
for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [360, 800],
  [768, 1024],
  [1024, 768],
  [1920, 1080],
]) {
  await p.setViewportSize({ width, height });
  await p.waitForTimeout(650);
  await p.screenshot({ path: "qa/" + width + ".png" });
  const missed = await p.locator("#targets a").evaluateAll((nodes) =>
    nodes
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return !el.contains(
          document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
        );
      })
      .map((el) => el.href),
  );
  console.log(width, "missed", missed);
  errors.push(...missed);
  for (const i of width === 1440 ? [5, 1, 2, 3, 4, 6, 7, 8, 9, 0] : [5]) {
    const link = p.locator("#targets a").nth(i);
    if (width < 800) await link.tap();
    else await link.click();
    await p.waitForSelector("main.ready article:not([hidden])");
    assert.equal(
      await p.locator("article:visible").getAttribute("id"),
      await link.textContent(),
    );
    if (i === 5 && [1440, 390].includes(width))
      await p.screenshot({ path: "qa/detail" + width + ".png" });
    if (i === 9)
      assert.equal(
        await p.locator("form").evaluate((f) => f.checkValidity()),
        false,
      );
    await p.keyboard.press("Escape");
    await link.waitFor({ state: "visible" });
  }
  console.log("passed", width);
}
await p.locator("#explore").focus();
await p.keyboard.press("Enter");
await p.waitForSelector("#directory:visible");
await p.goBack();
await p.waitForSelector("#explore");
await p.setViewportSize({ width: 900, height: 600 });
await p.locator("#pause").click();
await p.waitForTimeout(800);
await p.locator("#targets a").nth(3).click();
console.log("selected", p.url());
await p.waitForSelector("#earth:visible");
await p.locator("#back").click();
await p.waitForSelector("#explore");
await p.addInitScript(() => {
  HTMLCanvasElement.prototype.getContext = () => null;
});
await p.goto(url + "/?fallback");
await p.waitForSelector(".fallback", { state: "attached" });
await p.locator("#targets a").nth(9).click();
await p.waitForSelector("form");
console.log("keyboard, history, motion, fallback passed", errors);
await b.close();
assert.deepEqual(
  errors.filter((e) => !e.includes("Error creating WebGL context")),
  [],
);
