import { createServer } from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { dirname, resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = dirname(fileURLToPath(import.meta.url));
const root = resolve(project, process.argv.includes('--dist') ? 'dist' : '.');
const port = Number(process.env.PORT || 8768);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const publicFiles = new Set(['index.html', 'resume.html', 'styles.css', 'resume.css', 'main.js', 'scene.js', 'scene-config.js', 'upgrade.js', 'upgrade.css']);
const server = createServer(async (request, response) => {
  try {
    if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405, { Allow: 'GET, HEAD' }); response.end(); return; }
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname).replace(/^\/+/, '') || 'index.html';
    const file = resolve(root, path);
    if (!file.startsWith(root + sep) || (!publicFiles.has(path) && !path.startsWith('assets/')) || !types[extname(path)] || path.split(/[\\/]/).some(part => part.startsWith('.'))) {
      response.writeHead(404); response.end('Not found'); return;
    }
    // Symlinks cannot expose files outside this static project.
    const actual = await realpath(file);
    if (!actual.startsWith(root + sep)) { response.writeHead(404); response.end('Not found'); return; }
    const content = await readFile(actual);
    response.writeHead(200, { 'Content-Type': types[extname(path)], 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch {
    response.writeHead(404); response.end('Not found');
  }
});
server.on('error', error => { console.error(`Server gagal: ${error.message}`); process.exitCode = 1; });
server.listen(port, '127.0.0.1', () => console.log(`Rico Portfolio â†’ http://127.0.0.1:${port}`));

