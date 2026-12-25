import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("evidence", { recursive: true });
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
p.setDefaultTimeout(60000);
const url = process.env.URL || "http://localhost:5190";
await p.addInitScript(() => {
  window.trail = [];
  for (const event of ["playing", "ended", "error"])
    document.addEventListener(
      event,
      (e) => {
        if (e.target.tagName === "VIDEO") window.trail.push(event);
      },
      true,
    );
});
await p.goto(url);
await p.waitForSelector("#cinema.playing", { state: "attached" });
console.log("video started");
await p.waitForSelector("#cinema.reveal", { state: "attached" });
await p.waitForTimeout(720);
assert.ok(
  await p
    .locator("#cinema img")
    .evaluate(
      (i) => i.naturalWidth > 0 && Number(getComputedStyle(i).opacity) > 0.9,
    ),
);
await p.screenshot({ path: "evidence/logo.png" });
await p.waitForSelector("#cinema", { state: "detached" });
const trail = await p.evaluate(() => window.trail);
console.log(trail);
assert.ok(trail.includes("ended"));
assert.equal(await p.locator("button:visible").count(), 3);
await p.locator("#pause").click();
await p.screenshot({ path: "evidence/home.png" });
await p.setViewportSize({ width: 390, height: 844 });
await p.goto(url);
await p.waitForSelector("#cinema.playing", { state: "attached" });
assert.match(await p.locator("video").getAttribute("src"), /tall/);
await p.locator("#cinema button").click();
await p.waitForSelector("#cinema", { state: "detached" });
await p.goto(url + "/?direct#digital");
await p.waitForSelector("#digital:visible");
assert.equal(await p.locator("#cinema").count(), 0);
console.log("three controls, mobile playback, skip, deep link passed", errors);
await b.close();
assert.deepEqual(errors, []);
