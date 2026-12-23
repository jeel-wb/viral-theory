const rates = new Map();
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname != "/api/contact") return env.ASSETS.fetch(request);
    const reply = (status) =>
      Response.json(
        { sent: status === 200 },
        { status, headers: { "Cache-Control": "no-store" } },
      );
    if (request.method !== "POST") return reply(405);
    if (
      request.headers.get("Origin") !== url.origin ||
      !request.headers.get("Content-Type")?.startsWith("application/json")
    )
      return reply(403);
    if (+request.headers.get("content-length") > 20000) return reply(413);
    const ip = request.headers.get("CF-Connecting-IP") || "local",
      now = Date.now();
    for (const [key, row] of rates) if (row.until < now) rates.delete(key);
    const row = rates.get(ip) || { n: 0, until: now + 60000 };
    rates.set(ip, row);
    if (++row.n > 5) return reply(429);
    let data;
    try {
      data = await request.json();
    } catch {
      return reply(400);
    }
    if (
      !data ||
      data.website ||
      ["name", "email", "message"].some(
        (k, i) =>
          typeof data[k] !== "string" ||
          !data[k].trim() ||
          data[k].length > [100, 254, 3000][i],
      ) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
    )
      return reply(400);
    if (!env.RESEND_API_KEY || !env.CONTACT_FROM || !env.CONTACT_TO)
      return reply(503);
    try {
      const sent = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + env.RESEND_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: env.CONTACT_FROM,
          to: env.CONTACT_TO,
          reply_to: data.email,
          subject: "The Viral Theory — Contact",
          text: [data.name, data.email, data.message].join("\n\n"),
        }),
        signal: AbortSignal.timeout(10000),
      });
      return reply(sent.ok && (await sent.json()).id ? 200 : 502);
    } catch {
      return reply(502);
    }
  },
};
