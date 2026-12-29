// dist を、公開先と同じ /bonacci/ の下で返す。GitHub Pages と同じく、/ の無いフォルダーは / を付けた道へ送り、無い道は 404.html を 404 で返す
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';

const dist = path.resolve(import.meta.dirname, '../dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml' };

export async function serve(port = 0) {
  const server = createServer(async (req, res) => {
    try {
      const { pathname } = new URL(req.url, 'http://x');
      const to = path.join(dist, decodeURI(pathname).replace(/^\/bonacci\//, ''));
      if (!to.startsWith(dist)) throw new Error('外の道');
      const folder = (await stat(to)).isDirectory();
      if (folder && !pathname.endsWith('/')) return res.writeHead(301, { Location: `${pathname}/` }).end();
      const file = folder ? path.join(to, 'index.html') : to;
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' }).end(body);
    } catch {
      res.writeHead(404, { 'Content-Type': TYPES['.html'] }).end(await readFile(path.join(dist, '404.html')));
    }
  });
  await new Promise((done) => server.listen(port, '127.0.0.1', done));
  return { base: `http://127.0.0.1:${server.address().port}/bonacci/`, close: () => server.close() };
}

if (process.argv[1] === import.meta.filename) console.log((await serve(4173)).base);
