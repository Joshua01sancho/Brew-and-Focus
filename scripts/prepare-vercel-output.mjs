import { cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDirectory = path.resolve(projectRoot, 'public');

if (path.dirname(outputDirectory) !== projectRoot || path.basename(outputDirectory) !== 'public') {
  throw new Error('Refusing to build outside the project public directory.');
}

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });

for (const file of ['index.html', 'services.html', 'menu.html', 'login.html']) {
  await cp(path.join(projectRoot, file), path.join(outputDirectory, file));
}

for (const directory of ['frontend', 'images', 'bootstrap-demo', 'tailwind-demo']) {
  await cp(path.join(projectRoot, directory), path.join(outputDirectory, directory), { recursive: true });
}

process.stdout.write('Prepared Vercel static output in public/.\n');
