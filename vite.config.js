import worker from "./worker.js";
import { loadEnv } from "vite";
export default ({ mode }) => ({
  plugins: [
    {
      name: "contact",
      configureServer(server) {
        const env = loadEnv(mode, process.cwd(), "");
        server.middlewares.use(async (req, res, next) => {
          if (req.url != "/api/contact") return next();
          const body = [];
          let length = 0;
          for await (const chunk of req) {
            length += chunk.length;
            if (length > 20000) {
              res.writeHead(413).end();
              return;
            }
            body.push(chunk);
          }
          const request = new Request("http://" + req.headers.host + req.url, {
            method: req.method,
            headers: req.headers,
            body: body.length ? Buffer.concat(body) : undefined,
          });
          const response = await worker.fetch(request, env);
          res.writeHead(response.status, Object.fromEntries(response.headers));
          res.end(await response.text());
        });
      },
    },
  ],
});
