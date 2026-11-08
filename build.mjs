import { mkdir, copyFile, cp, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = dirname(fileURLToPath(import.meta.url));
const destination = resolve(root, 'dist');
const files = ['index.html', 'resume.html', 'styles.css', 'resume.css', 'main.js', 'scene.js', 'scene-config.js', 'upgrade.js', 'upgrade.css'];
await Promise.all(files.map(file => stat(resolve(root, file))));
await mkdir(destination, { recursive: true });
for (const file of files) await copyFile(resolve(root, file), resolve(destination, file));
await cp(resolve(root, 'assets'), resolve(destination, 'assets'), { recursive: true });
console.log(`Build selesai: ${files.length} file + assets â†’ dist/ (tanpa dependensi build)`);

