import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT = process.argv[2] || __dirname;
const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  const filePath = path.join(
    ROOT,
    req.url === "/" ? "index.html" : req.url
  );

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end("404 Not Found");
      return;
    }

    res.writeHead(200);
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Node server running`);
  console.log(`📁 Serving : ${ROOT}`);
  console.log(`🌐 URL     : http://localhost:${PORT}`);
});