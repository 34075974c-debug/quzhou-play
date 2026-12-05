import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../out/", import.meta.url));
const requestedPort = Number(process.env.PORT || 3189);
const openBrowser = process.argv.includes("--open");
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".glb": "model/gltf-binary",
  ".ico": "image/x-icon",
  ".wasm": "application/wasm"
};

if (!Number.isInteger(requestedPort) || requestedPort < 1 || requestedPort > 65535) {
  throw new Error("PORT 需要设置为 1 到 65535 的整数。");
}
await stat(path.join(root, "index.html")).catch(() => {
  throw new Error("缺少预编译的 out 目录。请解压完整离线包，或在源码目录运行 npm run build:preview。");
});

const server = createServer(async (req, res) => {
  try {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    const url = new URL(req.url, "http://localhost");
    const relative = decodeURIComponent(url.pathname).replace(/^\/+/, "");
    const base = path.resolve(root, relative);
    const rel = path.relative(root, base);
    if (rel.startsWith("..") || path.isAbsolute(rel) || rel.includes(":")) {
      res.writeHead(400).end();
      return;
    }
    // Try Next's exported segment payloads and assets verbatim before HTML routes.
    const choices = [base, base + ".html", path.join(base, "index.html")];
    for (const file of choices) {
      const info = await stat(file).catch(() => null);
      if (!info?.isFile()) continue;
      res.writeHead(200, {
        "Content-Type": types[path.extname(file)] || "application/octet-stream",
        "Content-Length": info.size,
        "X-Content-Type-Options": "nosniff"
      });
      if (req.method === "HEAD") res.end();
      else createReadStream(file).on("error", () => res.destroy()).pipe(res);
      return;
    }
    res.writeHead(404).end("Not found");
  } catch {
    if (!res.headersSent) res.writeHead(400);
    res.end();
  }
});

let port = requestedPort;
server.on("error", (err) => {
  // Double-clicking the launcher still succeeds when another program uses 3189.
  if (openBrowser && err.code === "EADDRINUSE" && port < Math.min(65535, requestedPort + 20)) {
    port += 1;
    server.listen(port, "127.0.0.1");
    return;
  }
  console.error(err.message);
  process.exitCode = 1;
});
server.on("listening", () => {
  const url = "http://127.0.0.1:" + port + "/play/demo";
  console.log("QU QUEST   " + url + "\n按 Ctrl+C 结束本地预览。");
  if (openBrowser && process.platform === "win32") {
    const child = spawn("explorer.exe", [url], { detached: true, stdio: "ignore", windowsHide: true });
    child.on("error", () => console.log("请在浏览器打开上方地址。"));
    child.unref();
  }
});
server.listen(port, "127.0.0.1");
