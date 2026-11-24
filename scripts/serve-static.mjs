import { createServer } from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const requestedPage = process.argv[2];

if (!requestedPage) {
  console.error('Usage: node scripts/serve-static.mjs <page-path>');
  process.exit(1);
}

const entryPath = resolve(projectRoot, requestedPage);
if (!entryPath.startsWith(`${projectRoot}${sep}`)) {
  console.error('The page path must be inside the project.');
  process.exit(1);
}

const mimeTypes = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.jpeg', 'image/jpeg'],
  ['.jpg', 'image/jpeg'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.webp', 'image/webp'],
]);

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' });
    response.end('Method not allowed');
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    response.writeHead(400);
    response.end('Bad request');
    return;
  }

  const requestedPath = pathname === '/'
    ? entryPath
    : resolve(projectRoot, `.${pathname}`);
  if (!requestedPath.startsWith(`${projectRoot}${sep}`)) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }

  try {
    const [rootRealPath, fileRealPath] = await Promise.all([
      realpath(projectRoot),
      realpath(requestedPath),
    ]);
    if (!fileRealPath.startsWith(`${rootRealPath}${sep}`)) {
      response.writeHead(403);
      response.end('Forbidden');
      return;
    }

    const content = await readFile(fileRealPath);
    response.writeHead(200, {
      'Content-Type': mimeTypes.get(extname(fileRealPath).toLowerCase()) ?? 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
    });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch (error) {
    const notFound = error?.code === 'ENOENT' || error?.code === 'ENOTDIR';
    response.writeHead(notFound ? 404 : 500);
    response.end(notFound ? 'Not found' : 'Unable to read requested file');
  }
});

const port = Number(process.env.PORT ?? 4173);
server.listen(port, '127.0.0.1', () => {
  console.log(`Serving ${requestedPage} at http://127.0.0.1:${port}`);
  console.log('Press Ctrl+C to stop.');
});
