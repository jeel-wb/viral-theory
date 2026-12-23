import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync("qa", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const errors = [];
const url = process.env.URL || "http://localhost:5190/";
const p = await browser.newPage({
  hasTouch: true,
  reducedMotion: "reduce",
  viewport: { width: 390, height: 844 },
});
p.setDefaultTimeout(55000);
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error" && !m.text().includes("503")) errors.push(m.text());
});
p.on("response", (r) => {
  if (r.status() >= 400 && !r.url().includes("api/contact"))
    errors.push(r.url());
});
const shot = async (n) => {
  await p.waitForTimeout(450);
  await p.screenshot({ path: "qa/" + n + ".png" });
};
const worlds =
  "sun mercury venus earth mars jupiter saturn uranus neptune pluto".split(" ");
await p.goto(url);
await p.waitForSelector(".single #featured");
await p.waitForTimeout(3000);
assert.equal(await p.locator("body.fallback").count(), 0);
const cdp = await p.context().newCDPSession(p);
for (const [type, y] of [
  ["touchStart", 500],
  ["touchMove", 300],
  ["touchEnd", 0],
])
  await cdp.send("Input.dispatchTouchEvent", {
    type,
    touchPoints: y ? [{ x: 177, y }] : [],
  });
await p.waitForSelector('#featured[href$="#mars"]');
await p.waitForTimeout(500);
await p.locator("#prev").tap();
await p.waitForSelector('#featured[href$="#earth"]');
await p.waitForTimeout(500);
await p.locator("#featured").tap();
await p.waitForSelector("#earth:visible");
await shot("detail390");
await p.goBack();
await p.waitForSelector("#featured");
await p.locator("#explore").tap();
await shot("overview");
assert.ok(
  await p
    .locator("#targets")
    .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
);
assert.equal(await p.locator("#targets a:visible").count(), 10);
await p.locator("#targets a").nth(8).tap();
await p.waitForSelector("#neptune:visible");
await p.locator("#back").tap();
await p.locator("#explore").tap();
for (let i = 0; i < 10; i++) {
  assert.ok(
    (await p.locator("#featured").getAttribute("href")).endsWith(
      "#" + worlds[(8 + i) % 10],
    ),
  );
  await p.locator("#next").tap();
  await p.waitForTimeout(180);
}
console.log(
  "Touch swipe, previous, next cycle, overview, mobile card and history passed",
);
await p.setViewportSize({ width: 1440, height: 900 });
await p.waitForSelector("#targets a[style]");
for (const [i, name] of worlds.entries()) {
  await p.locator("#targets span").nth(i).click();
  await p.waitForSelector("#" + name + ":visible");
  if (i === 3) await shot("detail1440");
  if (i === 9) {
    assert.equal(
      await p.locator("form").evaluate((f) => f.checkValidity()),
      false,
    );
    await p.locator("[name=name]").fill("Local Test");
    await p.locator("[name=email]").fill("invalid");
    assert.equal(
      await p.locator("form").evaluate((f) => f.checkValidity()),
      false,
    );
    if (url.includes("localhost")) {
      await p.locator("[name=email]").fill("local@example.org");
      await p.locator("textarea").fill("Local test only");
      await p.locator("form button").click();
      await p.waitForSelector("output:visible");
      assert.match(await p.locator("output").textContent(), /not sent/);
    }
  }
  await p.keyboard.press("Escape");
  await p.waitForSelector("#dock");
  console.log(name, "passed");
}
await p.setViewportSize({ width: 1024, height: 768 });
await p.locator("#pause").click();
await p.locator("#targets a").nth(5).focus();
await p.keyboard.press("Enter");
await p.waitForSelector("#jupiter:visible");
await p.waitForTimeout(900);
await shot("motion");
await p.locator("#back").click();
await p.waitForSelector("#dock");
await p.waitForTimeout(1800);
console.log("Animated forward/reverse and keyboard passed");
await p.addInitScript(
  () => (HTMLCanvasElement.prototype.getContext = () => null),
);
await p.goto(url + "?fallback");
await p.waitForSelector(".fallback #targets img");
await shot("fallback");
assert.equal(
  await p
    .locator("#targets img")
    .evaluateAll((a) => a.filter((i) => i.naturalWidth > 0).length),
  10,
);
await p.locator("#targets a").nth(4).click();
await p.waitForSelector("#mars:visible");
console.log("Fallback passed", errors);
await browser.close();
assert.deepEqual(errors, []);
