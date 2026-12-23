import worker from "./worker.js";
import assert from "node:assert/strict";
const valid = {
  name: "Example",
  message: "Hello",
  email: "sender@example.org",
};
async function check(data, status, env = {}, origin = "https://example.org") {
  const res = await worker.fetch(
    new Request("https://example.org/api/contact", {
      method: "POST",
      headers: { origin, "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
    env,
  );
  assert.equal(res.status, status);
  assert.equal((await res.json()).sent, status === 200);
}
await check(valid, 403, {}, "https://invalid.example.org");
await check({ ...valid, email: "bad" }, 400);
await check({ ...valid, website: "spam" }, 400);
await check(valid, 503);
const config = {
  RESEND_API_KEY: "test",
  CONTACT_FROM: "test",
  CONTACT_TO: "test",
};
globalThis.fetch = async () => Response.json({}, { status: 500 });
await check(valid, 502, config);
globalThis.fetch = async () => Response.json({ id: "mock" });
await check(valid, 200, config);
await check(valid, 429);
console.log(
  "Contact validation, origin, spam, unavailable, mocked rejection and acceptance, rate limit passed.",
);
