import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const base = fs.realpathSync("dist");
const mime = {
  html: "text/html; charset=utf-8",
  js: "text/javascript",
  css: "text/css",
  webp: "image/webp",
  woff2: "font/woff2",
  json: "application/json",
  xml: "application/xml",
};
const port = Number(process.env.PORT || 4173);
http
  .createServer((req, res) => {
    try {
      let f = path.resolve(
        base,
        "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname),
      );
      if (fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
      if (!fs.realpathSync(f).startsWith(base + "/")) throw Error();
      res.setHeader(
        "Content-Type",
        mime[f.split(".").pop()] || "application/octet-stream",
      );
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("X-Content-Type-Options", "nosniff");
      fs.createReadStream(f)
        .on("error", () => res.end())
        .pipe(res);
    } catch {
      res.writeHead(404, { "Content-Type": "text/html;charset=utf-8" });
      res.end(
        fs.existsSync("dist/404.html")
          ? fs.readFileSync("dist/404.html")
          : "404",
      );
    }
  })
  .listen(port, "127.0.0.1", () => console.log("http://127.0.0.1:" + port));
